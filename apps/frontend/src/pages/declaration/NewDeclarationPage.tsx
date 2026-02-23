import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'

export function NewDeclarationPage() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const currentYear = new Date().getFullYear()
    const [selectedYear, setSelectedYear] = useState(currentYear)

    const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

    const createDeclaration = async () => {
        try {
            setLoading(true)
            const res = await AuthService.request('/declarations', {
                method: 'POST',
                body: JSON.stringify({ taxYear: selectedYear })
            })
            toast.success(`Declaração IRPF ${selectedYear} criada!`)
            if (res.declaration?.id) {
                navigate(`/declarations/${res.declaration.id}`)
            } else {
                navigate('/dashboard')
            }
        } catch (err: any) {
            toast.error(err.message || 'Erro ao criar declaração')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white">Nova Declaração</h1>
                <p className="text-slate-500 text-sm mt-1">Inicie uma nova declaração de Imposto de Renda</p>
            </div>

            <div className="glass-strong rounded-2xl p-8 space-y-6">
                {/* Year selection */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">Ano-Calendário</label>
                    <div className="grid grid-cols-5 gap-3">
                        {years.map(year => (
                            <button
                                key={year}
                                onClick={() => setSelectedYear(year)}
                                className={`py-3 rounded-xl font-semibold text-sm transition-all ${selectedYear === year
                                        ? 'gradient-primary text-white shadow-lg shadow-emerald-500/25'
                                        : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/5'
                                    }`}
                            >
                                {year}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info */}
                <div className="glass rounded-xl p-5 space-y-3">
                    <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
                        Declaração IRPF {selectedYear}
                    </h3>
                    <ul className="text-slate-400 text-sm space-y-2">
                        <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Exercício {selectedYear + 1}
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Prazo de entrega: até 31/05/{selectedYear + 1}
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Tabelas atualizadas automaticamente
                        </li>
                    </ul>
                </div>

                {/* Included Features */}
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { icon: '📊', label: 'Cálculo automático' },
                        { icon: '🔄', label: 'Completa vs Simplificada' },
                        { icon: '🛡️', label: '12 regras de risco' },
                        { icon: '📄', label: 'Geração de PDF' },
                    ].map(f => (
                        <div key={f.label} className="bg-white/5 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-slate-300">
                            <span className="text-lg">{f.icon}</span>
                            {f.label}
                        </div>
                    ))}
                </div>

                {/* Submit */}
                <button
                    onClick={createDeclaration}
                    disabled={loading}
                    className="w-full gradient-primary text-white font-semibold rounded-xl py-3.5 hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                            Criando...
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><line x1="9" y1="15" x2="15" y2="15" /></svg>
                            Criar Declaração {selectedYear}
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}
