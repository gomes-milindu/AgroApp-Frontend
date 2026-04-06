"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Scan, Clock, User, LayoutDashboard } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function BottomNav() {
  const pathname = usePathname()
  const { isAuthenticated } = useAuth()

  // Hide nav on auth pages
  if (pathname === "/login" || pathname === "/register") return null

  const navItems = [
    {
      name: "Scan",
      href: "/",
      icon: Scan,
    },
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "History",
      href: "/dashboard/history",
      icon: Clock,
    },
    {
      name: "Profile",
      href: "/dashboard/profile",
      icon: User,
    },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pb-safe md:pb-6 md:flex md:justify-center md:pointer-events-none">
      <nav className="flex items-center justify-around h-16 px-4 bg-background/80 backdrop-blur-xl border-t border-white/10 md:border md:rounded-full md:bg-zinc-900/80 md:shadow-2xl md:w-fit md:px-6 md:gap-8 md:pointer-events-auto">
        {navItems.map((item) => {
          // Dashboard exact match so it doesn't trigger on /dashboard/history
          const isActive = item.href === "/" || item.href === "/dashboard" 
            ? pathname === item.href 
            : pathname.startsWith(item.href)
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col md:flex-row items-center justify-center w-full md:w-auto h-full space-y-1 md:space-y-0 md:space-x-2 transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className={`w-6 h-6 md:w-5 md:h-5 ${isActive ? "drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" : ""}`} />
              <span className="text-[10px] md:text-sm font-medium">{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
