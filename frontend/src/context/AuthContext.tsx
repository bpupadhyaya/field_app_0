import { createContext, useContext, useMemo, useState } from 'react'

type AuthState = {
  token: string | null
  username: string | null
}

type AuthContextValue = {
  auth: AuthState
  setAuth: (auth: AuthState) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuthState] = useState<AuthState>(() => {
    const token = localStorage.getItem('token')
    const username = localStorage.getItem('username')
    return { token, username }
  })

  const setAuth = (next: AuthState) => {
    setAuthState(next)
    if (next.token) localStorage.setItem('token', next.token)
    else localStorage.removeItem('token')

    if (next.username) localStorage.setItem('username', next.username)
    else localStorage.removeItem('username')
  }

  const logout = () => setAuth({ token: null, username: null })

  const value = useMemo(() => ({ auth, setAuth, logout }), [auth])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
