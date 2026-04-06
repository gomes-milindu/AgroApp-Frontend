"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, Leaf, Loader2, History } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [recentScans, setRecentScans] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/")
      return
    }
    loadData()
  }, [isAuthenticated])

  const loadData = async () => {
    try {
      const token = localStorage.getItem("agrovision_token")
      const headers = { "Authorization": `Bearer ${token}` }

      const [historyRes, statsRes] = await Promise.all([
        fetch("http://localhost:8080/api/dashboard/history?limit=5", { headers }),
        fetch("http://localhost:8080/api/dashboard/statistics", { headers }),
      ])

      if (historyRes.ok) setRecentScans(await historyRes.json())
      if (statsRes.ok) setStats(await statsRes.json())
    } catch (e) {
      console.error("Dashboard load error", e)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) return null
  
  return (
    <div className="space-y-6 pb-20 md:pb-6 px-4 pt-4 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-zinc-400 text-sm">Welcome back, {user?.name}!</p>
      </div>

      {/* Stats Row */}
      {stats && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total Scans", value: stats.totalScans ?? 0 },
            { label: "Healthy", value: `${stats.healthyPercentage?.toFixed(0) ?? 0}%`, green: true },
            { label: "Diseased", value: stats.diseasedScans ?? 0, warn: true },
          ].map((s) => (
            <Card key={s.label} className="bg-white/5 border-white/10">
              <CardContent className="p-3 text-center">
                <p className={`text-xl font-bold ${s.green ? 'text-primary' : s.warn ? 'text-orange-400' : 'text-white'}`}>{s.value}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* CTA to scan */}
      <Link href="/">
        <div className="w-full p-5 rounded-2xl border border-primary/40 bg-primary/10 flex items-center gap-4 hover:bg-primary/20 transition-all cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Leaf className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-white">Scan a New Leaf</p>
            <p className="text-zinc-400 text-sm">Open the camera to analyze a rice leaf</p>
          </div>
        </div>
      </Link>

      {/* Recent History */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-white">Recent Scans</h2>
          <Link href="/dashboard/history" className="text-sm text-primary hover:underline flex items-center gap-1">
            <History className="w-3.5 h-3.5" /> View All
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
        ) : recentScans.length === 0 ? (
          <Card className="bg-white/5 border-white/10">
            <CardContent className="p-6 text-center text-zinc-500">
              No scans yet. Start by scanning a rice leaf!
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentScans.slice(0, 5).map((scan: any) => (
              <Card key={scan.id} className="bg-white/5 border-white/10">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {scan.status === "healthy"
                      ? <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                      : <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                    }
                    <div>
                      <p className="font-medium text-white text-sm">{scan.disease}</p>
                      <p className="text-xs text-zinc-500">{new Date(scan.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-xs ${scan.status === "healthy" ? "border-primary/50 text-primary" : "border-orange-400/50 text-orange-400"}`}>
                    {scan.confidence?.toFixed(1)}%
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
