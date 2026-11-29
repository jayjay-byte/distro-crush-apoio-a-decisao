import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { login as loginRequest } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { clearSession, getSession, saveSession, type Session } from '../api/token'
import { AuthContext } from './authContext'

/**
 * Guarda a sessão (token JWT no localStorage). Sem sessão, RequireAuth
 * redireciona para /login. Depois do "Sair" (`loggedOut`), o próximo login vai
 * para o Dashboard; depois de um 401 da API ou do fim da validade do token,
 * volta para a rota que o usuário tentava abrir.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(getSession)
  const [loggedOut, setLoggedOut] = useState(false)

  /** Sessão encerrada sem ação do usuário (401 ou token expirado). */
  const expire = useCallback(() => {
    clearSession()
    setLoggedOut(false)
    setSession(null)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setLoggedOut(true)
    setSession(null)
  }, [])

  const login = useCallback(async (login: string, senha: string) => {
    const next = saveSession(await loginRequest({ login, senha }))
    setLoggedOut(false)
    setSession(next)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setLoggedOut(false)
      setSession(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  // Encerra a sessão quando o token expira (8 h) com a página aberta.
  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(expire, Date.parse(session.expiraEm) - Date.now())
    return () => window.clearTimeout(timer)
  }, [session, expire])

  const value = useMemo(
    () => ({ usuario: session?.usuario ?? null, loggedOut, login, logout }),
    [session, loggedOut, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
