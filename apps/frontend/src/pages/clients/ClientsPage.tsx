import React, { useEffect, useState } from 'react'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'

export function ClientsPage() {
    const [clients, setClients] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showAdd, setShowAdd] = useState(false)
    const [form, setForm] = useState({ name: '', email: '', cpf: '' })

    useEffect(() => {
        loadClients()
    }, [])

    const loadClients = async () => {
        try {
            const res = await AuthService.request('/accountant/clients')
            setClients(res.clients || [])
        } catch {
            setClients([])
        } finally {
            setLoading(false)
        }
    }

    const addClient = async () => {
        if (!form.email) return toast.error('E-mail é obrigatório')
        try {
            await AuthService.request('/accountant/clients', {
                method: 'POST',
                body: JSON.stringify(form)
            })
            toast.success('Convite enviado ao cliente!')
            setShowAdd(false)
            setForm({ name: '', email: '', cpf: '' })
            loadClients()
        } catch (err: any) {
            toast.error(err.message || 'Erro ao adicionar cliente')
        }
    }

    const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 focus:outline-none transition-all text-sm"

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Clientes</h1>
                    <p className="text-slate-500 text-sm mt-1">Gerencie seus clientes como contador</p>
                </div>
                <button onClick={() => setShowAdd(!showAdd)} className="gradient-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-emerald-500/20 hover:opacity-90 transition-all active:scale-[0.98] flex items-center gap-2 text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>
                    Adicionar Cliente
                </button>
            </div>

            {/* Add Client Form */}
            {showAdd && (
                <div className="glass-strong rounded-2xl p-6 space-y-4" style={{ animation: 'slideUp 0.2s ease-out' }}>
                    <h3 className="text-white font-semibold">Novo Cliente</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">Nome</label>
                            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Nome completo" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">E-mail</label>
                            <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} type="email" className={inputClass} placeholder="email@exemplo.com" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1.5">CPF</label>
                            <input value={form.cpf} onChange={e => setForm({ ...form, cpf: e.target.value })} className={inputClass} placeholder="000.000.000-00" maxLength={14} />
                        </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                        <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-colors">Cancelar</button>
                        <button onClick={addClient} className="gradient-primary text-white px-5 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-all">Enviar Convite</button>
                    </div>
                </div>
            )}

            {/* Clients List */}
            <div className="glass-strong rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">
                        <svg className="animate-spin h-6 w-6 mx-auto mb-2 text-emerald-500" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                        Carregando...
                    </div>
                ) : clients.length === 0 ? (
                    <div className="p-16 text-center flex flex-col items-center">
                        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
                        </div>
                        <p className="text-slate-500 font-medium">Nenhum cliente cadastrado</p>
                        <p className="text-slate-600 text-sm mt-1">Adicione clientes para gerenciar suas declarações</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="p-4 font-semibold text-xs text-slate-500 uppercase tracking-wider">Cliente</th>
                                <th className="p-4 font-semibold text-xs text-slate-500 uppercase tracking-wider">E-mail</th>
                                <th className="p-4 font-semibold text-xs text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="p-4 font-semibold text-xs text-slate-500 uppercase tracking-wider text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((client: any) => (
                                <tr key={client.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-400 text-sm font-bold">
                                                {client.name?.charAt(0)?.toUpperCase() || 'C'}
                                            </div>
                                            <span className="font-medium text-white">{client.name || 'Sem nome'}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-400">{client.email}</td>
                                    <td className="p-4">
                                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${client.status === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                                            {client.status === 'ACTIVE' ? 'Ativo' : 'Pendente'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button className="text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors">Ver Declarações</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
