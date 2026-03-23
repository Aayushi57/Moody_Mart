import { createContext, useContext, useEffect, useState } from 'react'
import { adminLogin, getCurrentUser, login, logout, signup } from '../services/authService'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [blockedAccount, setBlockedAccount] = useState(null)

  useEffect(() => {
    const handleBlockedAccount = (event) => {
      setUser(null)
      setBlockedAccount({
        message: event.detail?.message || 'This account is blocked. Please contact support.',
      })
      setLoading(false)
    }

    window.addEventListener('moodymart:account-blocked', handleBlockedAccount)
    return () => window.removeEventListener('moodymart:account-blocked', handleBlockedAccount)
  }, [])

  const refreshUser = async () => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      setBlockedAccount(null)
      return currentUser
    } catch (error) {
      if (error?.response?.data?.code === 'ACCOUNT_BLOCKED') {
        setUser(null)
        setBlockedAccount({
          message: error.response.data.message,
        })
        return null
      }

      throw error
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshUser().catch(() => {
      setUser(null)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!user) return undefined

    const timer = window.setInterval(() => {
      refreshUser().catch(() => {})
    }, 60000)

    return () => window.clearInterval(timer)
  }, [user])

  const handleLogin = async (payload) => {
    try {
      const response = await login(payload)
      setBlockedAccount(null)
      setUser(response.user)
      return response.user
    } catch (error) {
      if (error?.response?.data?.code === 'ACCOUNT_BLOCKED') {
        setBlockedAccount({
          message: error.response.data.message,
        })
      }
      throw error
    }
  }

  const handleSignup = async (payload) => {
    const response = await signup(payload)
    setBlockedAccount(null)
    setUser(response.user)
    return response.user
  }

  const handleAdminLogin = async (payload) => {
    try {
      const response = await adminLogin(payload)
      setBlockedAccount(null)
      setUser(response.user)
      return response.user
    } catch (error) {
      if (error?.response?.data?.code === 'ACCOUNT_BLOCKED') {
        setBlockedAccount({
          message: error.response.data.message,
        })
      }
      throw error
    }
  }

  const handleLogout = async () => {
    await logout()
    setUser(null)
    setBlockedAccount(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        blockedAccount,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login: handleLogin,
        signup: handleSignup,
        adminLogin: handleAdminLogin,
        logout: handleLogout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
