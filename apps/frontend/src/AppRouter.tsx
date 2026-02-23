import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './infrastructure/auth/AuthContext'
import { ThemeProvider } from './infrastructure/theme/ThemeContext'
import App from './App'

// Layouts
import { AuthLayout } from './components/layout/AuthLayout'
import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute } from './components/layout/ProtectedRoute'

// Pages
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { NewDeclarationPage } from './pages/declaration/NewDeclarationPage'
import { ClientsPage } from './pages/clients/ClientsPage'
import { DeclarationPage } from './pages/declaration/DeclarationPage'
import { Ficha01Identificacao } from './components/declaration/Ficha01Identificacao'
import { Ficha02Dependentes } from './components/declaration/Ficha02Dependentes'
import { Ficha03RendimentosPJ } from './components/declaration/Ficha03RendimentosPJ'
import { Ficha04RendimentosPF } from './components/declaration/Ficha04RendimentosPF'
import { Ficha05RendimentosIsentos } from './components/declaration/Ficha05RendimentosIsentos'
import { Ficha06FonteExclusiva } from './components/declaration/Ficha06FonteExclusiva'
import { Ficha07RendaVariavel } from './components/declaration/Ficha07RendaVariavel'
import { Ficha08AtividadeRural } from './components/declaration/Ficha08AtividadeRural'
import { Ficha09Deducoes } from './components/declaration/Ficha09Deducoes'
import { Ficha10BensDireitos } from './components/declaration/Ficha10BensDireitos'
import { Ficha11DividasOnus } from './components/declaration/Ficha11DividasOnus'
import { Ficha12DoacoesPartidos } from './components/declaration/Ficha12DoacoesPartidos'
import { Ficha13Exterior } from './components/declaration/Ficha13Exterior'

export function AppRouter() {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <AuthProvider>
                    <Routes>
                        <Route element={<App />}>
                            {/* Public Auth Routes */}
                            <Route element={<AuthLayout />}>
                                <Route path="/login" element={<LoginPage />} />
                                <Route path="/register" element={<RegisterPage />} />
                            </Route>

                            {/* Protected App Routes */}
                            <Route element={<ProtectedRoute />}>
                                <Route element={<AppLayout />}>
                                    <Route path="/dashboard" element={<DashboardPage />} />
                                    <Route path="/new-declaration" element={<NewDeclarationPage />} />
                                    <Route path="/clients" element={<ClientsPage />} />
                                    <Route path="/declarations/:id" element={<DeclarationPage />}>
                                        <Route index element={<Navigate to="identificacao" replace />} />
                                        <Route path="identificacao" element={<Ficha01Identificacao />} />
                                        <Route path="dependentes" element={<Ficha02Dependentes />} />
                                        <Route path="rendimentos-pj" element={<Ficha03RendimentosPJ />} />
                                        <Route path="rendimentos-pf" element={<Ficha04RendimentosPF />} />
                                        <Route path="isentos" element={<Ficha05RendimentosIsentos />} />
                                        <Route path="exclusiva" element={<Ficha06FonteExclusiva />} />
                                        <Route path="renda-variavel" element={<Ficha07RendaVariavel />} />
                                        <Route path="atividade-rural" element={<Ficha08AtividadeRural />} />
                                        <Route path="deducoes" element={<Ficha09Deducoes />} />
                                        <Route path="bens-direitos" element={<Ficha10BensDireitos />} />
                                        <Route path="dividas-onus" element={<Ficha11DividasOnus />} />
                                        <Route path="doacoes" element={<Ficha12DoacoesPartidos />} />
                                        <Route path="exterior" element={<Ficha13Exterior />} />
                                    </Route>
                                </Route>
                            </Route>

                            {/* Redirects */}
                            <Route path="/" element={<Navigate to="/login" replace />} />
                            <Route path="*" element={<div className="min-h-screen flex items-center justify-center bg-[#0a0e1a] text-white"><div className="text-center"><h1 className="text-4xl font-bold mb-2">404</h1><p className="text-slate-500">Página não encontrada</p></div></div>} />
                        </Route>
                    </Routes>
                </AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    )
}
