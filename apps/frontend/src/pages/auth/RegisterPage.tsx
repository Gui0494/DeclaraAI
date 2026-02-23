import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'
import { validateCPF, formatCPF } from 'fiscal-core'

const registerSchema = z.object({
    name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
    email: z.string().email('Email inválido'),
    cpf: z.string().refine(val => validateCPF(val), { message: 'CPF inválido' }),
    password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres'),
    confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword']
})

type RegisterForm = z.infer<typeof registerSchema>

export function RegisterPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors }, setValue } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
    })

    const onSubmit = async (data: RegisterForm) => {
        try {
            setLoading(true)
            const res = await AuthService.request('/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: data.name,
                    email: data.email,
                    cpf: data.cpf,
                    password: data.password
                }),
            })
            login(res.accessToken, res.user)
            toast.success('Conta criada com sucesso!')
            navigate('/dashboard', { replace: true })
        } catch (err: any) {
            toast.error(err.message || 'Falha ao criar conta')
        } finally {
            setLoading(false)
        }
    }

    const inputClass = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 focus:outline-none transition-all"

    return (
        <div className="w-full">
            {/* Logo mobile */}
            <div className="flex items-center justify-center gap-2 mb-6 lg:hidden">
                <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                    </svg>
                </div>
                <span className="text-xl font-bold text-white">Declara<span className="text-gradient">AI</span></span>
            </div>

            <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-white">Criar sua conta</h1>
                <p className="text-slate-400 text-sm mt-1">Comece a declarar com inteligência</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Nome Completo</label>
                    <input
                        {...register('name')}
                        className={inputClass}
                        placeholder="João da Silva"
                    />
                    {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">E-mail</label>
                    <input
                        {...register('email')}
                        type="email"
                        className={inputClass}
                        placeholder="seu@email.com"
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">CPF</label>
                    <input
                        {...register('cpf', {
                            onChange: e => setValue('cpf', formatCPF(e.target.value))
                        })}
                        className={inputClass}
                        placeholder="000.000.000-00"
                        maxLength={14}
                    />
                    {errors.cpf && <p className="text-red-400 text-xs mt-1.5">{errors.cpf.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Senha</label>
                        <input
                            {...register('password')}
                            type="password"
                            className={inputClass}
                            placeholder="••••••••"
                        />
                        {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirmar</label>
                        <input
                            {...register('confirmPassword')}
                            type="password"
                            className={inputClass}
                            placeholder="••••••••"
                        />
                        {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full gradient-primary text-white font-semibold rounded-xl py-3 mt-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 active:scale-[0.98]"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                            Criando conta...
                        </span>
                    ) : 'Criar Conta'}
                </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-400">
                Já tem conta?{' '}
                <Link to="/login" className="text-emerald-400 font-medium hover:text-emerald-300 transition-colors">
                    Fazer login
                </Link>
            </div>
        </div>
    )
}
