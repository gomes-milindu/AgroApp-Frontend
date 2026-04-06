"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, X, Send, Leaf, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const quickQuestions = [
  "How to identify rice blast?",
  "Best fungicides for leaf blight?",
  "Organic treatment options?",
  "Prevention tips for diseases?",
]

export function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm your AgroVision AI assistant. I can help you with plant disease identification, treatment recommendations, and farming best practices. How can I assist you today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const generateResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase()
    
    if (lowerMessage.includes("rice blast") || lowerMessage.includes("blast")) {
      return "Rice Blast is caused by the fungus Magnaporthe oryzae. Key symptoms include diamond-shaped lesions with gray centers and brown borders on leaves. For treatment, I recommend applying Tricyclazole or Isoprothiolane fungicides. Ensure proper water management and avoid excessive nitrogen fertilization."
    }
    if (lowerMessage.includes("leaf blight") || lowerMessage.includes("blight")) {
      return "Bacterial Leaf Blight is caused by Xanthomonas oryzae. Look for water-soaked lesions that turn yellow to white. Treatment includes copper-based bactericides and ensuring good drainage. Remove infected plant debris and use resistant varieties when possible."
    }
    if (lowerMessage.includes("brown spot")) {
      return "Brown Spot disease is caused by Bipolaris oryzae fungus. Symptoms include oval brown spots on leaves and grains. Apply Mancozeb or Propiconazole fungicides. Ensure balanced nutrition, especially potassium and silicon, to improve plant resistance."
    }
    if (lowerMessage.includes("fungicide") || lowerMessage.includes("treatment")) {
      return "For fungal diseases, I recommend: 1) Tricyclazole for Rice Blast, 2) Mancozeb for Brown Spot, 3) Propiconazole for multiple diseases. Always follow the recommended dosage and application timing. Apply during early morning or late evening for best results."
    }
    if (lowerMessage.includes("organic") || lowerMessage.includes("natural")) {
      return "Organic treatment options include: 1) Neem oil spray for fungal control, 2) Trichoderma-based biofungicides, 3) Pseudomonas fluorescens for bacterial diseases, 4) Proper crop rotation and resistant varieties. These methods are eco-friendly and sustainable."
    }
    if (lowerMessage.includes("prevention") || lowerMessage.includes("prevent")) {
      return "Prevention tips: 1) Use certified disease-free seeds, 2) Practice crop rotation, 3) Maintain proper plant spacing for airflow, 4) Avoid excessive nitrogen, 5) Ensure proper drainage, 6) Remove and destroy infected plants, 7) Apply preventive fungicides during high-risk periods."
    }
    if (lowerMessage.includes("weather") || lowerMessage.includes("climate")) {
      return "Weather significantly impacts disease development. High humidity (>85%) and temperatures between 25-30°C favor most fungal diseases. Monitor weather forecasts and apply preventive treatments before rainy periods. Good drainage reduces waterlogging-related diseases."
    }
    
    return "Thank you for your question! Based on my analysis, I recommend uploading an image of the affected plant for accurate disease identification. You can also check our scan history for similar cases or browse the marketplace for recommended treatments. Is there anything specific about plant diseases I can help you with?"
  }

  const handleSend = () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    setTimeout(() => {
      const response = generateResponse(userMessage.content)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000)
  }

  const handleQuickQuestion = (question: string) => {
    setInput(question)
    setTimeout(() => handleSend(), 100)
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all duration-300 hover:scale-110",
          isOpen
            ? "bg-muted text-muted-foreground rotate-0"
            : "bg-primary text-primary-foreground"
        )}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageSquare className="h-6 w-6" />
        )}
      </button>

      {/* Chat Window */}
      <div
        className={cn(
          "fixed bottom-24 right-6 z-50 w-[380px] transition-all duration-300",
          isOpen
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-4 opacity-0 pointer-events-none"
        )}
      >
        <Card className="flex h-[500px] flex-col overflow-hidden border shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 border-b bg-primary p-4 text-primary-foreground">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/20">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">AgroVision AI Assistant</h3>
              <p className="text-xs text-primary-foreground/70">Always here to help</p>
            </div>
            <div className="flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-primary-foreground/70" />
              <span className="text-xs text-primary-foreground/70">AI Powered</span>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea ref={scrollRef} className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted text-foreground rounded-bl-md"
                    )}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Quick Questions */}
          {messages.length <= 2 && (
            <div className="border-t px-4 py-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Quick questions:</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => handleQuickQuestion(q)}
                    className="rounded-full bg-muted px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted/80"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
              className="flex gap-2"
            >
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={!input.trim() || isTyping}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </>
  )
}
