"use client"

import React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Logo,
  LayoutDashboard,
  History,
  Cloud,
  ShoppingCart,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  Users,
  FileText,
} from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const mainNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/history", label: "Scan History", icon: History },
  { href: "/dashboard/weather", label: "Weather", icon: Cloud },
  { href: "/dashboard/marketplace", label: "Marketplace", icon: ShoppingCart },
  { href: "/dashboard/statistics", label: "Statistics", icon: BarChart3 },
]

const extraNavItems = [
  { href: "/dashboard/risk", label: "Risk Prediction", icon: AlertTriangle },
  { href: "/dashboard/forum", label: "Community Forum", icon: Users },
  { href: "/dashboard/research", label: "Research Export", icon: FileText },
]

const bottomNavItems = [
  { href: "/dashboard/profile", label: "Profile & Settings", icon: Settings },
]

interface SidebarProps {
  onLogout: () => void
}

export function Sidebar({ onLogout }: SidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const NavLink = ({
    href,
    label,
    icon: Icon,
  }: {
    href: string
    label: string
    icon: React.ComponentType<{ className?: string }>
  }) => {
    const isActive = pathname === href
    return (
      <Link
        href={href}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        )}
        onClick={() => setIsOpen(false)}
      >
        <Icon className="h-4 w-4" />
        {label}
      </Link>
    )
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background lg:hidden"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar transition-transform lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-4">
          <Link href="/" className="flex items-center gap-2">
            <Logo className="h-8 w-8" />
            <span className="font-semibold">AgroVision AI</span>
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-4">
          <nav className="space-y-1">
            {mainNavItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>

          <div className="my-4 border-t border-sidebar-border" />

          <p className="mb-2 px-3 text-xs font-medium uppercase text-sidebar-foreground/50">
            Extra Features
          </p>
          <nav className="space-y-1">
            {extraNavItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
        </div>

        {/* Bottom section */}
        <div className="border-t border-sidebar-border p-4">
          <nav className="space-y-1">
            {bottomNavItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </nav>
        </div>
      </aside>
    </>
  )
}
