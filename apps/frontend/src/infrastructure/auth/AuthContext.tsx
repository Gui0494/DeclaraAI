import React, { createContext, useContext, useState, useEffect } from 'react'
import { TokenManager } from './tokenManager'

export type User = {
    id: string
    name: string
    email: string
    role?: string
}

type AuthContextType = {
    user: User | null
    isLoading: boolean
    isAuthenticated: boolean
    login: (token: string, userData: User) => void
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const initAuth = async () => {
            try {
                const token = TokenManager.getToken()
                if (!token) {
                    setIsLoading(false)
                    return
                }

                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

                const response = await fetch(`${API_URL}/auth/me`, {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                })

                if (response.ok) {
                    const data = await response.json()
                    setUser(data.user)
                } else {
                    // Token invalid or expired, clear it
                    TokenManager.clearToken()
                    setUser(null)
                }
            } catch (err) {
                // Network error or backend not running — just clear token
                console.warn('Auth init failed (backend may be offline):', err)
                TokenManager.clearToken()
                setUser(null)
            } finally {
                setIsLoading(false)
            }
        }

        initAuth()

        const handleSessionExpired = () => {
            TokenManager.clearToken()
            setUser(null)
        }

        window.addEventListener('session-expired', handleSessionExpired)
        return () => window.removeEventListener('session-expired', handleSessionExpired)
    }, [])

    const login = (token: string, userData: User) => {
        TokenManager.setToken(token)
        setUser(userData)
    }

    const logout = async () => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'
            await fetch(`${API_URL}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${TokenManager.getToken()}`
                }
            })
        } catch {
            // ignore
        } finally {
            TokenManager.clearToken()
            setUser(null)
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
