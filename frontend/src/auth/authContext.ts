import { createContext, useContext } from 'react'
import type { Usuario } from '../api/types'

export type AuthContextValue = {
  usuario: Usuario | null
  /**
   * true quando a sessão foi encerrada pelo botão Sair; false quando expirou
   * (401 da API ou fim das 8 h) ou nunca existiu. Decide se o login volta à rota pedida.
   */
  loggedOut: boolean
  login: (login: string, senha: string) => Promise<void>
  /** Botão Sair: encerra a sessão e faz o próximo login ir para o Dashboard. */
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return value
}
