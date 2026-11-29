export const DEFAULT_AFTER_LOGIN = '/dashboard'

/** Estado que o RequireAuth passa ao /login: a rota pedida, com parâmetros e âncora. */
export type LoginState = { from?: string }

/**
 * Destino depois do login. Só aceita caminho interno: começa com "/", não com "//"
 * (endereço de outro site) e não é o próprio /login. Senão, vai para o Dashboard.
 */
export function redirectAfterLogin(state: unknown): string {
  const from = (state as LoginState | null)?.from
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) return DEFAULT_AFTER_LOGIN
  const path = from.split(/[?#]/, 1)[0]
  if (path === '/login' || path.startsWith('/login/')) return DEFAULT_AFTER_LOGIN
  return from
}
