"use client"

import { Progress } from "@/components/ui/progress"

interface ExamProgressProps {
  answered: number
  total: number
  currentQuestion: number
}

export function ExamProgress({ answered, total, currentQuestion }: ExamProgressProps) {
  const percentage = total > 0 ? Math.round((answered / total) * 100) : 0

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Question {currentQuestion} of {total}</span>
        <span>{percentage}%</span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  )
}
