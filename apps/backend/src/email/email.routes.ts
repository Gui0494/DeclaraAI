import { FastifyInstance } from 'fastify'
import { Resend } from 'resend'

export async function emailRoutes(app: FastifyInstance) {
    const apiKey = process.env.RESEND_API_KEY

    app.post('/email/welcome', { preValidation: [app.authenticate] }, async (request, reply) => {
        if (!apiKey) {
            return reply.status(503).send({ error: 'Email service not configured. Set RESEND_API_KEY in .env' })
        }

        const { to, name } = request.body as { to: string; name: string }

        try {
            const resend = new Resend(apiKey)

            const { data, error } = await resend.emails.send({
                from: 'DeclaraAI <onboarding@resend.dev>',
                to: [to],
                subject: '🎉 Bem-vindo ao DeclaraAI!',
                html: `
                    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0e1a; color: #e2e8f0; padding: 40px; border-radius: 16px;">
                        <div style="text-align: center; margin-bottom: 32px;">
                            <h1 style="color: #10b981; font-size: 28px; margin: 0;">Declara<span style="color: #06b6d4;">AI</span></h1>
                            <p style="color: #64748b; margin-top: 8px;">Declaração Inteligente</p>
                        </div>
                        
                        <h2 style="color: #f1f5f9; font-size: 22px;">Olá, ${name}! 👋</h2>
                        
                        <p style="color: #94a3b8; line-height: 1.6;">
                            Sua conta no <strong style="color: #10b981;">DeclaraAI</strong> foi criada com sucesso! 
                            Agora você pode declarar seu Imposto de Renda com inteligência artificial.
                        </p>

                        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 12px; padding: 20px; margin: 24px 0;">
                            <h3 style="color: #10b981; margin-top: 0;">O que você pode fazer:</h3>
                            <ul style="color: #94a3b8; line-height: 1.8; padding-left: 20px;">
                                <li>📊 Cálculo automático do IR com tabelas 2024</li>
                                <li>🤖 Assistente fiscal com IA</li>
                                <li>🔒 Dados protegidos com criptografia AES-256</li>
                                <li>📄 Geração de PDF da declaração</li>
                            </ul>
                        </div>

                        <div style="text-align: center; margin-top: 32px;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" 
                               style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; display: inline-block;">
                                Acessar DeclaraAI →
                            </a>
                        </div>

                        <hr style="border: none; border-top: 1px solid #1e293b; margin: 32px 0;" />
                        <p style="color: #475569; font-size: 12px; text-align: center;">
                            DeclaraAI © ${new Date().getFullYear()} — Declaração de IR com Inteligência Artificial
                        </p>
                    </div>
                `
            })

            if (error) {
                return reply.status(500).send({ error: error.message })
            }

            return reply.send({ success: true, emailId: data?.id })
        } catch (err: any) {
            app.log.error(err)
            return reply.status(500).send({ error: 'Failed to send email' })
        }
    })

    // Reminder email for tax deadline
    app.post('/email/deadline-reminder', { preValidation: [app.authenticate, app.requireRole(['ADMIN'])] }, async (request, reply) => {
        if (!apiKey) {
            return reply.status(503).send({ error: 'Email service not configured' })
        }

        const { to, name, daysLeft } = request.body as { to: string; name: string; daysLeft: number }

        try {
            const resend = new Resend(apiKey)

            await resend.emails.send({
                from: 'DeclaraAI <onboarding@resend.dev>',
                to: [to],
                subject: `⏰ Faltam ${daysLeft} dias para o prazo do IRPF!`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0e1a; color: #e2e8f0; padding: 40px; border-radius: 16px;">
                        <h1 style="color: #10b981;">DeclaraAI</h1>
                        <h2 style="color: #f59e0b;">⏰ Atenção, ${name}!</h2>
                        <p style="color: #94a3b8;">Faltam apenas <strong style="color: #f59e0b;">${daysLeft} dias</strong> para o fim do prazo de entrega da declaração do IRPF 2025.</p>
                        <p style="color: #94a3b8;">Não deixe para a última hora! Acesse o DeclaraAI e finalize sua declaração.</p>
                        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" style="background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin-top: 16px;">Declarar Agora</a>
                    </div>
                `
            })

            return reply.send({ success: true })
        } catch (err: any) {
            return reply.status(500).send({ error: 'Failed to send email' })
        }
    })
}
