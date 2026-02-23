import React from 'react'
import { Outlet, Link } from 'react-router-dom'

export function AuthLayout() {
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 dark">
            {/* Left panel — branding */}
            <div className="hidden lg:flex flex-col justify-center items-center p-12 gradient-mesh relative overflow-hidden">
                {/* Decorative orbs */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />

                <div className="max-w-lg space-y-8 relative z-10">
                    <Link to="/" className="inline-block">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-emerald-500/25">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                    <polyline points="10 9 9 9 8 9" />
                                </svg>
                            </div>
                            <span className="text-3xl font-extrabold text-white tracking-tight">
                                Declara<span className="text-gradient">AI</span>
                            </span>
                        </div>
                    </Link>

                    <p className="text-slate-300 text-lg leading-relaxed">
                        Sua declaração de Imposto de Renda com inteligência artificial.
                        Cálculo automático, otimização fiscal e segurança de ponta.
                    </p>

                    <div className="grid grid-cols-1 gap-3 pt-4">
                        <div className="glass rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-white/10">
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                            </div>
                            <div>
                                <h4 className="text-white font-semibold text-sm">Cálculo Inteligente</h4>
                                <p className="text-slate-400 text-xs">Tabelas 2024 atualizadas automaticamente</p>
                            </div>
                        </div>
                        <div className="glass rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-white/10">
                            <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                            </div>
                            <div>
                                <h4 className="text-white font-semibold text-sm">Segurança Total</h4>
                                <p className="text-slate-400 text-xs">Criptografia AES-256 e dados protegidos</p>
                            </div>
                        </div>
                        <div className="glass rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-white/10">
                            <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                            </div>
                            <div>
                                <h4 className="text-white font-semibold text-sm">Otimização Fiscal</h4>
                                <p className="text-slate-400 text-xs">Completa vs Simplificada em tempo real</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right panel — form */}
            <div className="flex items-center justify-center p-6 sm:p-8 bg-[#0a0e1a] lg:bg-[#0d1117]">
                <div className="w-full max-w-md glass-strong rounded-2xl p-8 shadow-2xl shadow-black/20">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}
