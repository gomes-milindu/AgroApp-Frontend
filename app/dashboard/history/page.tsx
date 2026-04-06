"use client"

import { useState, useEffect, Suspense } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Eye, Trash2, CheckCircle, AlertTriangle, Calendar, MapPin, Loader2 } from "lucide-react"

const Loading = () => <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>

export default function ScanHistoryPage() {
  const { user } = useAuth()
  const [scans, setScans] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedScan, setSelectedScan] = useState<any | null>(null)

  useEffect(() => {
    fetchHistory()
    // Re-fetch when user navigates back to this tab
    window.addEventListener("focus", fetchHistory)
    return () => window.removeEventListener("focus", fetchHistory)
  }, [])

  const fetchHistory = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("agrovision_token")
      const res = await fetch("http://localhost:8080/api/dashboard/history", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) {
        setScans(await res.json())
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteScan = async (id: number) => {
    try {
      const token = localStorage.getItem("agrovision_token")
      await fetch(`http://localhost:8080/api/dashboard/history/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      fetchHistory()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight">History</h1>
        <p className="text-muted-foreground text-sm">Your past disease detections</p>
      </div>

      {isLoading ? (
        <Loading />
      ) : scans.length === 0 ? (
        <div className="text-center p-8 text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
          No scans found. Go to the scanner to analyze a leaf.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scans.map((scan) => (
            <Card key={scan.id} className="border-border/50 bg-white/5 backdrop-blur-md overflow-hidden flex flex-row items-center cursor-pointer hover:bg-white/10 transition-colors" onClick={() => setSelectedScan(scan)}>
              <div className="h-24 w-24 shrink-0">
                <img src={scan.imageUrl ? `http://localhost:8080${scan.imageUrl}` : "/placeholder.svg"} alt={scan.disease} className="h-full w-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-center">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold truncate">{scan.disease}</span>
                  <Badge variant="outline" className={`text-xs ${scan.confidence > 90 ? 'text-green-400 border-green-400/30' : 'text-yellow-400 border-yellow-400/30'}`}>
                    {scan.confidence.toFixed(1)}%
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                  <Calendar className="w-3 h-3" /> {new Date(scan.date).toLocaleDateString()}
                </div>
                <div className="flex justify-end mt-auto gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); deleteScan(scan.id) }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Suspense fallback={<Loading />}>
        <Dialog open={!!selectedScan} onOpenChange={() => setSelectedScan(null)}>
          <DialogContent className="max-w-md w-[95vw] rounded-3xl p-0 overflow-hidden bg-zinc-900 border-white/10">
            {selectedScan && (
              <div className="flex flex-col">
                <img src={`http://localhost:8080${selectedScan.imageUrl}`} alt={selectedScan.disease} className="w-full h-48 object-cover" />
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-2xl font-bold flex items-center gap-2">
                        {selectedScan.disease}
                        {selectedScan.status === "healthy" ? <CheckCircle className="text-green-500 w-5 h-5" /> : <AlertTriangle className="text-yellow-500 w-5 h-5" />}
                      </h2>
                      <p className="text-sm text-zinc-400 flex items-center gap-1 mt-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(selectedScan.date).toLocaleDateString("en-US", { dateStyle: "medium" })}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-xl font-bold ${selectedScan.confidence > 90 ? 'text-green-400' : 'text-yellow-400'}`}>
                        {selectedScan.confidence.toFixed(1)}%
                      </div>
                      <div className="text-xs text-zinc-500 uppercase tracking-wider">Confidence</div>
                    </div>
                  </div>
                  
                  {selectedScan.status !== "healthy" && (
                     <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                       <h4 className="text-sm font-semibold text-red-400 mb-2">Action Needed</h4>
                       <p className="text-sm text-red-200/80">Treat the affected plants immediately to prevent spreading. Consult an expert for specific fungicidal treatments if unsure.</p>
                     </div>
                  )}
                  
                  <Button variant="outline" className="w-full rounded-xl bg-white/5 border-white/10" onClick={() => setSelectedScan(null)}>Close Details</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </Suspense>
    </div>
  )
}
