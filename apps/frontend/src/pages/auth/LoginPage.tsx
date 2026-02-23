import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'

const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(1, 'A senha é obrigatória'),
})

type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    })

    const handleGoogleResponse = async (response: any) => {
        try {
            setLoading(true)
            const res = await AuthService.request('/auth/google', {
                method: 'POST',
                body: JSON.stringify({ token: response.credential }),
            })
            login(res.accessToken, res.user)
            toast.success('Login com Google realizado!')
            navigate('/dashboard', { replace: true })
        } catch (err: any) {
            toast.error(err.message || 'Falha no login com Google')
        } finally {
            setLoading(false)
        }
    }

    React.useEffect(() => {
        const initializeGoogle = () => {
            // @ts-ignore
            if (window.google) {
                // @ts-ignore
                window.google.accounts.id.initialize({
                    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
                    callback: handleGoogleResponse
                })
                // @ts-ignore
                window.google.accounts.id.renderButton(
                    document.getElementById("googleSignInDiv"),
                    { theme: "filled_black", size: "large", width: 380, shape: "pill", text: "continue_with" }
                )
            }
        }
        setTimeout(initializeGoogle, 300)
    }, [])

    const onSubmit = async (data: LoginForm) => {
        try {
            setLoading(true)
            const res = await AuthService.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify(data),
            })
            login(res.accessToken, res.user)
            toast.success('Login realizado com sucesso!')
            navigate('/dashboard', { replace: true })
        } catch (err: any) {
            toast.error(err.message || 'Falha ao realizar login')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full">
            {/* Logo mobile */}
            <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
                <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                    </svg>
                </div>
                <span className="text-xl font-bold text-white">Declara<span className="text-gradient">AI</span></span>
            </div>

            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-white">Bem-vindo de volta</h1>
                <p className="text-slate-400 text-sm mt-1">Entre na sua conta para continuar</p>
            </div>

            {/* Google Login */}
            <div className="mb-6">
                <div id="googleSignInDiv" className="flex justify-center"></div>
            </div>

            {/* Separator */}
            <div className="flex items-center gap-4 mb-6">
                <div className="flex-1 h-px bg-white/10"></div>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">ou</span>
                <div className="flex-1 h-px bg-white/10"></div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="email">E-mail</label>
                    <input
                        {...register('email')}
                        type="email"
                        id="email"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 focus:outline-none transition-all"
                        placeholder="seu@email.com"
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>}
                </div>

                <div>
                    <div className="flex justify-between mb-1.5">
                        <label className="block text-sm font-medium text-slate-300" htmlFor="password">Senha</label>
                    </div>
                    <input
                        {...register('password')}
                        type="password"
                        id="password"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 focus:outline-none transition-all"
                        placeholder="••••••••"
                    />
                    {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full gradient-primary text-white font-semibold rounded-xl py-3 mt-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 active:scale-[0.98]"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                            Entrando...
                        </span>
                    ) : 'Entrar'}
                </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-400">
                Não tem conta?{' '}
                <Link to="/register" className="text-emerald-400 font-medium hover:text-emerald-300 transition-colors">
                    Crie gratuitamente
                </Link>
            </div>
        </div>
    )
}
