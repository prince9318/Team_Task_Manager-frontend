/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { getErrorMessage } from '../api/client'

const AuthContext = createContext(null)
const TOKEN_KEY = 'team_task_manager_token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(null)
  const [bootstrapping, setBootstrapping] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setUser(null)
        setBootstrapping(false)
        return
      }

      try {
        const response = await api.get('/auth/me')
        setUser(response.data.user)
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
        setUser(null)
      } finally {
        setBootstrapping(false)
      }
    }

    loadUser()
  }, [token])

  const saveSession = useCallback((session) => {
    localStorage.setItem(TOKEN_KEY, session.token)
    setToken(session.token)
    setUser(session.user)
  }, [])

  const signup = useCallback(async (payload) => {
    try {
      const response = await api.post('/auth/signup', payload)
      saveSession(response.data)
      return { ok: true }
    } catch (error) {
      return { ok: false, message: getErrorMessage(error) }
    }
  }, [saveSession])

  const login = useCallback(async (payload) => {
    try {
      const response = await api.post('/auth/login', payload)
      saveSession(response.data)
      return { ok: true }
    } catch (error) {
      return { ok: false, message: getErrorMessage(error) }
    }
  }, [saveSession])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      bootstrapping,
      isAuthenticated: Boolean(user && token),
      login,
      signup,
      logout,
    }),
    [bootstrapping, login, logout, signup, token, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
