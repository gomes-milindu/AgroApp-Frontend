"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, LogOut, Settings, Bell, HelpCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
    }
  }, [user])

  const handleSave = () => {
    // Implement API call to update profile in Java Backend
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 2000)
  }
  
  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <div className="space-y-6 pb-6 w-full max-w-md mx-auto">
      <div className="pt-2 px-4">
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
      </div>

      {user ? (
        <Card className="border-border/50 bg-white/5 backdrop-blur-md mx-4 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary/20 text-primary text-xl font-bold">
                  {name ? name.substring(0, 2).toUpperCase() : "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold text-lg">{name}</h2>
                <p className="text-sm text-muted-foreground">{email}</p>
              </div>
            </div>

            <Separator className="bg-white/10 mb-6" />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-zinc-400">Full Name</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="bg-black/20 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-zinc-400">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email} 
                  disabled 
                  className="bg-black/20 border-white/10 opacity-70"
                />
              </div>
              <Button className="w-full mt-4" onClick={handleSave}>
                {isSaved ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" /> Saved!
                  </>
                ) : (
                  "Update Profile"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/50 bg-white/5 backdrop-blur-md mx-4">
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground mb-4">You are currently using the app as a guest.</p>
            <Button className="w-full bg-primary text-black font-semibold" onClick={() => router.push("/login")}>
              Log In or Sign Up
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Settings Menu Options */}
      <div className="px-4 space-y-2">
        <Button variant="ghost" className="w-full justify-start h-14 bg-white/5 hover:bg-white/10 rounded-xl px-4">
          <Settings className="mr-3 h-5 w-5 text-zinc-400" />
          <span className="flex-1 text-left">App Settings</span>
        </Button>
        <Button variant="ghost" className="w-full justify-start h-14 bg-white/5 hover:bg-white/10 rounded-xl px-4">
          <Bell className="mr-3 h-5 w-5 text-zinc-400" />
          <span className="flex-1 text-left">Notifications</span>
        </Button>
        <Button variant="ghost" className="w-full justify-start h-14 bg-white/5 hover:bg-white/10 rounded-xl px-4">
          <HelpCircle className="mr-3 h-5 w-5 text-zinc-400" />
          <span className="flex-1 text-left">Help & Support</span>
        </Button>
        
        {user && (
          <Button variant="ghost" className="w-full justify-start h-14 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl px-4 mt-6" onClick={handleLogout}>
            <LogOut className="mr-3 h-5 w-5" />
            <span className="flex-1 text-left font-medium">Log Out</span>
          </Button>
        )}
      </div>
    </div>
  )
}
