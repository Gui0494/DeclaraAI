import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { AuthService } from './auth.service.js'
import { registerSchema, loginSchema } from './auth.schemas.js'
import { OAuth2Client } from 'google-auth-library'
import { Resend } from 'resend'

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export async function authController(app: FastifyInstance) {
    const authService = new AuthService(app)

    // Security config for cookies
    const cookieOptions = {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const,
    }

    app.post('/auth/register', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const data = registerSchema.parse(request.body)
            const user = await authService.registerUser(data)
            const { accessToken, refreshToken } = await authService.generateTokens(user)

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 }) // 7 days
                .status(201)
                .send({ user: { id: user.id, name: user.name, email: user.email }, accessToken })

            // Send welcome email (fire-and-forget)
            if (resend) {
                resend.emails.send({
                    from: 'DeclaraAI <onboarding@resend.dev>',
                    to: [user.email],
                    subject: '🎉 Bem-vindo ao DeclaraAI!',
                    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0e1a;color:#e2e8f0;padding:40px;border-radius:16px;"><h1 style="color:#10b981;">DeclaraAI</h1><h2 style="color:#f1f5f9;">Olá, ${user.name}! 👋</h2><p style="color:#94a3b8;">Sua conta foi criada com sucesso! Acesse o DeclaraAI para declarar seu IR com inteligência artificial.</p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" style="background:linear-gradient(135deg,#10b981,#059669);color:white;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:600;display:inline-block;margin-top:16px;">Acessar DeclaraAI →</a></div>`
                }).catch(err => app.log.error('Welcome email failed:', err))
            }
        } catch (err: any) {
            if (err.name === 'ZodError') {
                return reply.status(400).send({ error: 'Validation Error', details: err.errors })
            }
            return reply.status(400).send({ error: err.message })
        }
    })

    app.post('/auth/login', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const data = loginSchema.parse(request.body)
            const user = await authService.loginUser(data, request.ip, request.headers['user-agent'])
            const { accessToken, refreshToken } = await authService.generateTokens(user)

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 })
                .send({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, accessToken })
        } catch (err: any) {
            return reply.status(401).send({ error: err.message })
        }
    })

    // Google OAuth endpoint
    app.post('/auth/google', async (request: FastifyRequest<{ Body: { token: string } }>, reply: FastifyReply) => {
        try {
            const { token } = request.body as { token: string }
            if (!token) {
                return reply.status(400).send({ error: 'Token is required' })
            }

            // Verify the Google ID token
            const ticket = await googleClient.verifyIdToken({
                idToken: token,
                audience: process.env.GOOGLE_CLIENT_ID,
            })

            const payload = ticket.getPayload()
            if (!payload || !payload.email) {
                return reply.status(400).send({ error: 'Invalid Google token' })
            }

            const { email, name, sub: googleId } = payload

            // Find or create user
            let user = await app.prisma.user.findUnique({ where: { email } })

            if (!user) {
                // Create new user from Google login
                // Generate a random password hash since they'll use Google auth
                const randomPassword = await authService.hashPassword(
                    Math.random().toString(36) + Date.now().toString(36)
                )

                user = await app.prisma.user.create({
                    data: {
                        email,
                        name: name || email.split('@')[0],
                        passwordHash: randomPassword,
                        cpf: '',  // Will need to be filled later
                        googleId,
                    }
                })

                await app.prisma.auditLog.create({
                    data: {
                        userId: user.id,
                        action: 'LOGIN_SUCCESS',
                        details: JSON.stringify({ message: 'User registered via Google', provider: 'google' })
                    }
                })
            }

            const { accessToken, refreshToken } = await authService.generateTokens(user)

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 })
                .send({
                    user: { id: user.id, name: user.name, email: user.email, role: user.role },
                    accessToken
                })
        } catch (err: any) {
            app.log.error(err)
            return reply.status(401).send({ error: err.message || 'Google authentication failed' })
        }
    })

    app.post('/auth/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const oldRefreshToken = request.cookies.refreshToken
            if (!oldRefreshToken) throw new Error('No refresh token provided')

            const { accessToken, refreshToken } = await authService.verifyAndRefresh(
                oldRefreshToken, request.ip, request.headers['user-agent']
            )

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 })
                .send({ accessToken })
        } catch (err: any) {
            reply.clearCookie('refreshToken', cookieOptions)
            return reply.status(401).send({ error: err.message })
        }
    })

    app.post('/auth/logout', { preValidation: [app.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const userId = request.user.id
            await authService.clearRefreshToken(userId)

            reply
                .clearCookie('refreshToken', cookieOptions)
                .send({ message: 'Logged out successfully' })
        } catch (err: any) {
            return reply.status(500).send({ error: 'Failed to logout' })
        }
    })

    app.get('/auth/me', { preValidation: [app.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
        const user = await app.prisma.user.findUnique({
            where: { id: request.user.id },
            select: { id: true, name: true, email: true, role: true, cpf: true }
        })

        if (!user) return reply.status(404).send({ error: 'User not found' })
        return reply.send({ user })
    })

    // Example RBAC protected route for admins only
    app.get('/admin/stats', {
        preValidation: [app.authenticate, app.requireRole(['ADMIN'])]
    }, async (request: FastifyRequest, reply: FastifyReply) => {
        return reply.send({ stats: 'Admin statistics here' })
    })
}
