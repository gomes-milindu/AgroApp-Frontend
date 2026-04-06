"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Leaf } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export default function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const { login, register } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      if (tab === "login") {
        await login(email, password)
      } else {
        if (!name.trim()) {
          setError("Please enter your name.")
          return
        }
        await register(name.trim(), email, password)
      }
      router.push("/")
    } catch (err: any) {
      setError(err.message || (tab === "login" ? "Invalid email or password." : "Registration failed. Try a different email."))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-black p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-sm z-10">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <Leaf className="w-6 h-6 text-primary" />
          </div>
          <span className="text-xl font-bold text-white">AgroVision AI</span>
        </div>

        {/* Tab Pills */}
        <div className="flex rounded-2xl bg-white/5 border border-white/10 p-1 mb-6">
          <button
            type="button"
            onClick={() => { setTab("login"); setError("") }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === "login" ? "bg-primary text-black" : "text-zinc-400 hover:text-white"}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab("register"); setError("") }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === "register" ? "bg-primary text-black" : "text-zinc-400 hover:text-white"}`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {tab === "register" && (
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-zinc-400 text-sm">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white/5 border-white/10 h-12 rounded-xl"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-zinc-400 text-sm">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white/5 border-white/10 h-12 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-zinc-400 text-sm">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-white/5 border-white/10 h-12 rounded-xl"
            />
          </div>

          <Button type="submit" className="w-full h-12 rounded-xl bg-primary text-black font-semibold text-base mt-2" disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Leaf className="h-4 w-4 animate-spin" />
                {tab === "login" ? "Signing in..." : "Creating account..."}
              </span>
            ) : (
              tab === "login" ? "Sign In" : "Create Account"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          {tab === "login" ? "No account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => { setTab(tab === "login" ? "register" : "login"); setError("") }}
            className="text-primary font-medium hover:underline"
          >
            {tab === "login" ? "Sign up for free" : "Sign in"}
          </button>
        </p>

        <p className="mt-4 text-center text-sm text-zinc-600">
          <Link href="/" className="hover:text-zinc-400 transition-colors">Continue as Guest →</Link>
        </p>
      </div>
    </div>
  )
}
