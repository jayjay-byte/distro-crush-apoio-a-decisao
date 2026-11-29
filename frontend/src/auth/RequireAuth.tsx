import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './authContext'
import type { LoginState } from './redirect'

/**
 * Rotas protegidas: sem sessão, vai para /login. Se a sessão expirou ou nunca existiu,
 * guarda a rota pedida (com parâmetros) para voltar depois do login; depois do Sair, não guarda.
 */
export function RequireAuth() {
  const { usuario, loggedOut } = useAuth()
  const location = useLocation()

  if (!usuario) {
    const state: LoginState | undefined = loggedOut
      ? undefined
      : { from: `${location.pathname}${location.search}${location.hash}` }
    return <Navigate to="/login" replace state={state} />
  }
  return <Outlet />
}
