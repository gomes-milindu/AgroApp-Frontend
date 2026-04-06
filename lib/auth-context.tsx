"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)
const TOKEN_KEY = "agrovision_token"
const USER_KEY = "agrovision_user"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Restore session from localStorage instantly
    const savedUser = localStorage.getItem(USER_KEY)
    const savedToken = localStorage.getItem(TOKEN_KEY)
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
      
      // Silently verify if token is still valid on backend
      fetch("http://localhost:8080/api/user/profile", {
        headers: { "Authorization": `Bearer ${savedToken}` }
      }).then(res => {
        if (res.status === 401 || res.status === 403) {
          // Token is dead (e.g. database reset), purge it
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
          setUser(null)
        }
      }).catch(() => {
        // Ignore network errors - keep session if offline
      })
    }
    
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const res = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    })

    if (!res.ok) {
      const errData = await res.json().catch(() => null)
      throw new Error(errData?.error || errData?.message || "Invalid email or password")
    }

    const data = await res.json()
    // data = { token: "...", user: { id, name, email, avatar } }
    const u: User = {
      id: String(data.user?.id ?? ""),
      name: data.user?.name ?? email.split("@")[0],
      email: data.user?.email ?? email,
      avatar: data.user?.avatar,
    }
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setUser(u)
  }

  const register = async (name: string, email: string, password: string) => {
    const res = await fetch("http://localhost:8080/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    })

    if (!res.ok) {
      const errData = await res.json().catch(() => null)
      throw new Error(errData?.error || errData?.message || "Registration failed. Email may already be in use.")
    }

    const data = await res.json()
    const u: User = {
      id: String(data.user?.id ?? ""),
      name: data.user?.name ?? name,
      email: data.user?.email ?? email,
      avatar: data.user?.avatar,
    }
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
