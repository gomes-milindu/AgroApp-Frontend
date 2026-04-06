"use client"

import CameraScanner from "@/components/scanner/camera-view"
import { motion } from "framer-motion"
import { Sparkles, Leaf, ArrowRight, UploadCloud } from "lucide-react"

export default function ScannerOverlayPage() {
  return (
    <div className="relative min-h-[100dvh] w-full bg-black overflow-hidden flex flex-col items-center justify-center">
      {/* Top Bar for Mobile */}
      <div className="absolute top-0 left-0 right-0 z-40 p-4 pt-safe backdrop-blur-md bg-black/40 border-b border-white/10 flex justify-center items-center md:hidden">
        <h1 className="text-lg font-semibold tracking-tight text-white/90">AgroVision AI</h1>
      </div>

      {/* Main Container - Responsive */}
      <main className="w-full h-full relative z-10 pt-safe-offset-16 pb-20 md:pb-0 flex flex-col md:flex-row items-center justify-center max-w-7xl mx-auto px-4 gap-12 lg:gap-24">
        
        {/* DESKTOP ONLY: Eye-Catching Hero Section */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="hidden md:flex flex-col flex-1 max-w-xl text-left"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 w-fit mb-8 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-white/80">Next-Gen Crop Protection</span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
            Instant Plant <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-green-300">
              Disease Detection
            </span>
          </h1>

          <p className="text-lg text-zinc-400 mb-10 max-w-lg leading-relaxed">
            Harness the power of VGG19 artificial intelligence. Hold your camera up to a diseased leaf, and instantly receive targeted treatment recommendations.
          </p>

          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-white">99.8%</span>
              <span className="text-sm text-zinc-500 font-medium tracking-wide uppercase">Accuracy Rate</span>
            </div>
            <div className="h-12 w-px bg-white/10" />
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-white">&lt;2s</span>
              <span className="text-sm text-zinc-500 font-medium tracking-wide uppercase">Analysis Time</span>
            </div>
          </div>
        </motion.div>

        {/* SCANNER COMPONENT (Full screen mobile, Card on desktop) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
          className="w-full max-w-md w-full z-10 flex-shrink-0"
        >
          {/* Desktop Glow behind scanner */}
          <div className="absolute inset-0 -z-10 hidden md:block">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/20 rounded-full blur-[100px] opacity-60" />
          </div>
          
          <div className="md:p-2 md:bg-white/5 md:border md:border-white/10 md:rounded-[2.5rem] md:shadow-2xl md:backdrop-blur-xl">
            <CameraScanner />
          </div>
        </motion.div>
      </main>
      
      {/* Background ambient pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('https://transparenttextures.com/patterns/cubes.png')]" />
    </div>
  )
}
