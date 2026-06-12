"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface TimerProps {
  seconds: number
  onTimeout: () => void
  running: boolean
}

export function Timer({ seconds, onTimeout, running }: TimerProps) {
  const [remaining, setRemaining] = useState(seconds)

  useEffect(() => {
    setRemaining(seconds)
  }, [seconds])

  useEffect(() => {
    if (!running) return
    if (remaining <= 0) {
      onTimeout()
      return
    }
    const timer = setInterval(() => {
      setRemaining((r) => r - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [remaining, running, onTimeout])

  const percentage = (remaining / seconds) * 100
  const isUrgent = remaining <= 5
  const isWarning = remaining <= 10 && !isUrgent

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-1000",
            isUrgent ? "bg-destructive" : isWarning ? "bg-orange-500" : "bg-primary"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span
        className={cn(
          "text-sm font-mono font-bold min-w-[3ch] text-right",
          isUrgent && "text-destructive animate-pulse"
        )}
      >
        {remaining}s
      </span>
    </div>
  )
}
