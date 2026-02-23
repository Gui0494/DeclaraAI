import React, { useEffect, useState, useRef } from 'react'
import { AuthService } from '../../infrastructure/auth/authService'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export function DashboardPage() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [declarations, setDeclarations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [openMenu, setOpenMenu] = useState<string | null>(null)
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

    useEffect(() => {
        loadDeclarations()
    }, [])

    // Close menu on outside click
    useEffect(() => {
        const handleClick = () => {
            if (openMenu) {
                setOpenMenu(null)
                setDeleteConfirm(null)
            }
        }
        document.addEventListener('click', handleClick)
        return () => document.removeEventListener('click', handleClick)
    }, [openMenu])

    const loadDeclarations = async () => {
        try {
            const res = await AuthService.request('/declarations?limit=20')
            setDeclarations(res.data || [])
        } catch {
            setDeclarations([])
        } finally {
            setLoading(false)
        }
    }

    const startNewDeclaration = async () => {
        try {
            const year = new Date().getFullYear()
            const res = await AuthService.request('/declarations', {
                method: 'POST',
                body: JSON.stringify({ taxYear: year })
            })
            toast.success('Nova declaração criada!')
            if (res.declaration?.id) {
                navigate(`/declarations/${res.declaration.id}`)
            } else {
                loadDeclarations()
            }
        } catch (err: any) {
            toast.error(err.message || 'Erro ao criar declaração')
        }
    }

    const deleteDeclaration = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation()
        try {
            await AuthService.request(`/declarations/${id}`, { method: 'DELETE' })
            toast.success('Declaração excluída!')
            setDeclarations(prev => prev.filter(d => d.id !== id))
            setDeleteConfirm(null)
            setOpenMenu(null)
        } catch (err: any) {
            toast.error(err.message || 'Erro ao excluir')
        }
    }

    const greeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Bom dia'
        if (hour < 18) return 'Boa tarde'
        return 'Boa noite'
    }

    const statusLabel = (status: string) => {
        const map: Record<string, { label: string; cls: string }> = {
            'DRAFT': { label: 'Rascunho', cls: 'bg-amber-500/15 text-amber-400' },
            'SUBMITTED': { label: 'Enviada', cls: 'bg-emerald-500/15 text-emerald-400' },
            'PROCESSING': { label: 'Processando', cls: 'bg-cyan-500/15 text-cyan-400' },
        }
        return map[status] || { label: status, cls: 'bg-slate-500/15 text-slate-400' }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Welcome */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                        {greeting()}, <span className="text-gradient">{user?.name?.split(' ')[0] || 'Usuário'}</span>
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Gerencie suas declarações de imposto de renda</p>
                </div>
                <button
                    onClick={startNewDeclaration}
                    className="gradient-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:opacity-90 transition-all active:scale-[0.98] flex items-center gap-2 text-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    Nova Declaração
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-strong rounded-2xl p-5 group hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                        </div>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Finalizadas</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{declarations.filter(d => d.status === 'SUBMITTED').length}</p>
                </div>

                <div className="glass-strong rounded-2xl p-5 group hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                        </div>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Em Rascunho</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{declarations.filter(d => d.status === 'DRAFT').length}</p>
                </div>

                <div className="glass-strong rounded-2xl p-5 group hover:bg-white/10 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
                        </div>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{declarations.length}</p>
                </div>
            </div>

            {/* Declarations */}
            <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Declarações Recentes</h2>
                <div className="glass-strong rounded-2xl">
                    {loading ? (
                        <div className="p-8 text-center text-slate-500">
                            <svg className="animate-spin h-6 w-6 mx-auto mb-2 text-emerald-500" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                            Carregando...
                        </div>
                    ) : declarations.length === 0 ? (
                        <div className="p-16 text-center flex flex-col items-center">
                            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            </div>
                            <p className="text-slate-500 font-medium">Nenhuma declaração encontrada</p>
                            <p className="text-slate-600 text-sm mt-1">Comece criando uma nova declaração</p>
                            <button onClick={startNewDeclaration} className="mt-4 gradient-primary text-white px-5 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-all">
                                Criar Primeira Declaração
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-200/10 dark:divide-white/5">
                            {declarations.map(decl => {
                                const st = statusLabel(decl.status)
                                return (
                                    <div key={decl.id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                        {/* Left: Icon + Info */}
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-white/5 flex items-center justify-center text-emerald-500 dark:text-emerald-400 flex-shrink-0">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-white">IRPF {decl.taxYear}</p>
                                                <p className="text-xs text-slate-500">Exercício {decl.taxYear + 1}</p>
                                            </div>
                                        </div>

                                        {/* Center: Status */}
                                        <div className="flex-1 flex justify-center">
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${st.cls}`}>
                                                {st.label}
                                            </span>
                                        </div>

                                        {/* Center: Date */}
                                        <div className="flex-1 text-center">
                                            <span className="text-sm text-slate-500">{new Date(decl.updatedAt).toLocaleDateString('pt-BR')}</span>
                                        </div>

                                        {/* Right: Actions */}
                                        <div className="relative">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === decl.id ? null : decl.id); setDeleteConfirm(null) }}
                                                className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-all"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></svg>
                                            </button>

                                            {openMenu === decl.id && (
                                                <div
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-[#1a1f35] rounded-xl shadow-2xl shadow-black/30 border border-slate-200 dark:border-white/10 py-1.5 z-[100]"
                                                    style={{ animation: 'slideUp 0.15s ease-out' }}
                                                >
                                                    <button
                                                        onClick={() => { navigate(`/declarations/${decl.id}`); setOpenMenu(null) }}
                                                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-3 transition-colors"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                                        Editar Declaração
                                                    </button>
                                                    <div className="mx-3 my-1 border-t border-slate-100 dark:border-white/5" />
                                                    {deleteConfirm === decl.id ? (
                                                        <div className="px-4 py-3">
                                                            <p className="text-xs text-red-500 dark:text-red-400 font-medium mb-2.5">Tem certeza que deseja excluir?</p>
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={(e) => deleteDeclaration(decl.id, e)}
                                                                    className="flex-1 bg-red-500 text-white text-xs font-semibold py-2 rounded-lg hover:bg-red-600 transition-colors"
                                                                >
                                                                    Sim, excluir
                                                                </button>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); setDeleteConfirm(null) }}
                                                                    className="flex-1 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400 text-xs font-semibold py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
                                                                >
                                                                    Cancelar
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(decl.id) }}
                                                            className="w-full text-left px-4 py-2.5 text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-3 transition-colors"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                                                            Excluir
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
