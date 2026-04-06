"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, Image as ImageIcon, X, Loader2, Maximize, RefreshCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function CameraScanner() {
  const [image, setImage] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [invalidImage, setInvalidImage] = useState<string | null>(null) // non-leaf rejection message
  
  // Camera state
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null)
  const [isFrontCamera, setIsFrontCamera] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Start camera stream
  const startCamera = useCallback(async () => {
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach(track => track.stop())
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: isFrontCamera ? "user" : "environment" }
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setHasCameraAccess(true)
    } catch (err) {
      console.error("Camera access denied or unavailable", err)
      setHasCameraAccess(false)
    }
  }, [isFrontCamera])

  // Stop camera when unmounting or passing to image view
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
  }

  useEffect(() => {
    if (!image) {
      startCamera()
    } else {
      stopCamera()
    }
    return () => stopCamera()
  }, [image, startCamera])

  // Capture photo from video feed
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL("image/jpeg")
        setImage(dataUrl)
        
        // Convert dataURL to File for upload
        canvas.toBlob((blob) => {
          if (blob) {
            const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" })
            setFile(capturedFile)
          }
        }, "image/jpeg")
      }
    }
  }

  // Fallback file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      const reader = new FileReader()
      reader.onload = (e) => setImage(e.target?.result as string)
      reader.readAsDataURL(selectedFile)
      setResult(null)
    }
  }

  const triggerUpload = () => fileInputRef.current?.click()

  const startScan = async () => {
    if (!file) return

    setIsScanning(true)
    setInvalidImage(null)
    
    try {
      const formData = new FormData()
      formData.append("image", file)

      // Use authenticated endpoint if logged in so scan saves to history
      const token = localStorage.getItem("agrovision_token")
      const url = token
        ? "http://localhost:8080/api/scan/predict"
        : "http://localhost:8080/api/scan/guest"

      const response = await fetch(url, {
        method: "POST",
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
        body: formData,
      })

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("agrovision_token")
        localStorage.removeItem("agrovision_user")
        window.location.href = "/login"
        return
      }

      if (response.status === 400) {
        const errData = await response.json().catch(() => null)
        const msg = errData?.error || "This does not appear to be a rice leaf. Please upload a clear image of a rice plant leaf."
        setInvalidImage(msg)
        return
      }

      if (!response.ok) throw new Error("Scan failed")
      
      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error("Scanning error:", error)
      alert("Could not connect to the backend. Is the Java server running?")
    } finally {
      setIsScanning(false)
    }
  }

  const resetScanner = () => {
    setImage(null)
    setFile(null)
    setResult(null)
    setInvalidImage(null)
  }

  return (
    <div className="w-full relative h-[75vh] max-h-[700px] flex flex-col bg-zinc-950 rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
      />
      <canvas ref={canvasRef} className="hidden" />

      {!image ? (
        <div className="relative flex-1 bg-black overflow-hidden flex flex-col">
          {hasCameraAccess === false && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center bg-zinc-900/90 backdrop-blur-sm">
              <Camera className="w-12 h-12 text-zinc-500 mb-4" />
              <p className="text-white font-medium mb-2">Camera Access Denied</p>
              <p className="text-zinc-400 text-sm mb-6">Please allow camera access in your browser or upload a photo instead.</p>
              <Button variant="secondary" onClick={triggerUpload} className="w-full max-w-[200px]">
                <ImageIcon className="mr-2 w-4 h-4" /> Upload Photo
              </Button>
            </div>
          )}

          {/* Live Video Feed */}
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Viewfinder Overlay */}
          <div className="absolute inset-0 z-10 pointer-events-none border-[40px] border-black/40" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] border-2 border-primary/50 rounded-2xl pointer-events-none z-10">
            {/* Viewfinder corners */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-xl" />
          </div>

          {/* Camera Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col items-center justify-end z-20 bg-gradient-to-t from-black via-black/80 to-transparent pt-20">
            <p className="text-white/80 font-medium tracking-wide mb-6 drop-shadow-md text-sm">Position the leaf in the frame</p>
            
            <div className="flex items-center justify-center gap-8 w-full">
              <Button variant="ghost" size="icon" className="rounded-full bg-white/10 hover:bg-white/20 text-white h-12 w-12 backdrop-blur-md" onClick={triggerUpload}>
                <ImageIcon className="w-5 h-5" />
              </Button>
              
              <button 
                onClick={capturePhoto}
                className="w-20 h-20 rounded-full border-4 border-white/80 flex items-center justify-center hover:scale-105 active:scale-95 transition-all bg-transparent"
              >
                <div className="w-16 h-16 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
              </button>
              
              <Button variant="ghost" size="icon" className="rounded-full bg-white/10 hover:bg-white/20 text-white h-12 w-12 backdrop-blur-md" onClick={() => setIsFrontCamera(!isFrontCamera)}>
                <RefreshCcw className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative flex-1 w-full bg-black">
          {/* Captured/Uploaded Image */}
          <img src={image} alt="Crop" className="w-full h-full object-cover opacity-90" />

          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 right-4 bg-black/40 backdrop-blur-md hover:bg-black/60 rounded-full text-white z-50 h-10 w-10"
            onClick={resetScanner}
          >
            <X className="w-5 h-5" />
          </Button>

          {/* Scanner Overlay Animation */}
          {isScanning && (
            <>
              <motion.div 
                initial={{ top: "0%" }}
                animate={{ top: ["0%", "98%", "0%"] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-primary/80 shadow-[0_0_20px_4px_rgba(34,197,94,0.6)] z-20"
              />
              <div className="absolute inset-0 bg-primary/20 mix-blend-overlay z-10" />
              <div className="absolute inset-0 flex items-center justify-center z-30 bg-black/60 backdrop-blur-md">
                <div className="flex flex-col items-center">
                  <div className="relative mb-6">
                    <Loader2 className="w-14 h-14 text-primary animate-spin" />
                    <div className="absolute inset-0 rounded-full border border-primary/30 animate-ping" />
                  </div>
                  <p className="text-white font-semibold tracking-wide text-lg">Analyzing Leaf...</p>
                  <p className="text-white/60 text-sm mt-1">Running prediction model</p>
                </div>
              </div>
            </>
          )}

          {/* Invalid Image Rejection Overlay */}
          {invalidImage && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 backdrop-blur-md p-6 text-center"
            >
              <div className="w-16 h-16 mb-4 rounded-full bg-orange-500/20 flex items-center justify-center">
                <span className="text-3xl">🌾</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Not a Rice Leaf</h3>
              <p className="text-white/70 text-sm mb-6 max-w-[260px]">{invalidImage}</p>
              <Button className="rounded-2xl px-8 bg-white text-black font-semibold hover:bg-white/90" onClick={resetScanner}>
                Try Again
              </Button>
            </motion.div>
          )}

          {/* Bottom Action Area / Result Area */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/80 to-transparent z-40">
            <AnimatePresence>
              {!isScanning && !result && (
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
                  <Button size="lg" className="w-full rounded-2xl h-14 bg-primary text-black font-bold text-lg shadow-[0_0_20px_rgba(34,197,94,0.4)]" onClick={startScan}>
                    <Maximize className="mr-2 w-5 h-5" /> Analyze Image
                  </Button>
                </motion.div>
              )}

              {result && (
                <motion.div 
                  initial={{ y: "100%", opacity: 0 }} 
                  animate={{ y: 0, opacity: 1 }} 
                  className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 p-5 rounded-3xl w-full shadow-2xl"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-sm text-zinc-400 font-medium uppercase tracking-wider mb-1">Diagnosis</h3>
                      <p className="text-2xl font-bold text-white flex items-center">
                        {result.disease}
                        {result.status === "healthy" ? " 🌿" : " ⚠️"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-xs text-zinc-400 mb-1">Confidence</span>
                      <span className={`text-xl font-bold ${result.confidence > 90 ? 'text-green-400' : 'text-yellow-400'}`}>
                        {result.confidence}%
                      </span>
                    </div>
                  </div>
                  
                  {result.status !== "healthy" && (
                     <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                       <p className="text-sm font-medium text-red-400 mb-1">Immediate Action Required</p>
                       <p className="text-xs text-red-200/80 line-clamp-2">{result.treatments?.[0] || 'Apply appropriate fungicide immediately.'}</p>
                     </div>
                  )}

                  <div className="mt-4 flex gap-3">
                    <Button variant="outline" className="flex-1 rounded-xl h-12 bg-white/5 hover:bg-white/10 border-white/10 font-medium text-white" onClick={resetScanner}>Scan Another</Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}
