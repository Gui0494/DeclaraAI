import React from 'react'
import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AIChatWidget } from './components/chat/AIChatWidget'
import { useAuth } from './infrastructure/auth/AuthContext'

export default function App() {
  const { isAuthenticated } = useAuth()

  return (
    <>
      <Outlet />
      <Toaster position="top-right" richColors theme="dark" />
      {isAuthenticated && <AIChatWidget />}
    </>
  )
}
