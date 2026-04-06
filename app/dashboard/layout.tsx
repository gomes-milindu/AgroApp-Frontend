"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Header } from "@/components/dashboard/header"
import { useEffect, useState } from "react"

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  // Auto-login a demo user if not authenticated for showcase
  const demoUser = user || {
    name: "Demo User",
    email: "demo@agrovision.ai",
    avatar: undefined,
  }

  if (!mounted) {
    return (
      <div className="flex h-[100dvh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-background">
      <Header user={demoUser} onLogout={handleLogout} />
      <main className="flex-1 overflow-y-auto pb-20">{children}</main>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardContent>{children}</DashboardContent>
}
