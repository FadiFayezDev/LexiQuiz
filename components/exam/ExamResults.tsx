"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog"
import { Check, X, Trash2 } from "lucide-react"
import { useState } from "react"
import type { ExamWordWithWord } from "@/types"

interface ExamResultsProps {
  examId: string
  score: number
  correct: number
  total: number
  examWords: ExamWordWithWord[]
  completedAt: string
}

export function ExamResults({
  examId,
  score,
  correct,
  total,
  examWords,
  completedAt,
}: ExamResultsProps) {
  const router = useRouter()
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function handleDelete() {
    await fetch(`/api/exams/${examId}`, { method: "DELETE" })
    router.push("/exams")
    router.refresh()
  }

  async function handleRetake() {
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        level: examWords[0]?.word.level || "A2",
        wordCount: total,
        timerEnabled: false,
      }),
    })
    if (res.ok) {
      const exam = await res.json()
      router.push(`/exams/${exam.id}`)
    }
  }

  const firstAttempt = examWords.filter((ew) => ew.isCorrect !== null)
  const wrongWords = examWords.filter((ew) => ew.isCorrect === false)

  return (
    <div className="space-y-6 text-center">
      <div className="space-y-2">
        <div className="text-6xl font-bold">{score}%</div>
        <p className="text-lg text-muted-foreground">
          {correct} correct · {total - correct} incorrect
        </p>
        <p className="text-sm text-muted-foreground">
          Completed {new Date(completedAt).toLocaleDateString()} at{" "}
          {new Date(completedAt).toLocaleTimeString()}
        </p>
      </div>

      <div className="flex justify-center gap-3 flex-wrap">
        <Button onClick={handleRetake}>Retake Exam</Button>
        <Button variant="outline" onClick={() => router.push("/exams/new")}>
          New Exam
        </Button>
        <Button
          variant="destructive"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </Button>
      </div>

      <div className="text-left">
        <h3 className="font-semibold mb-3">Word Results</h3>
        <div className="space-y-2">
          {examWords.map((ew) => (
            <Card key={ew.id}>
              <CardContent className="flex items-center justify-between p-3">
                <div>
                  <span className="font-medium">{ew.word.english}</span>
                  <span className="text-muted-foreground ml-2">→ {ew.word.arabic}</span>
                </div>
                {ew.isCorrect === true && (
                  <Badge variant="default" className="bg-green-600">
                    <Check className="h-3 w-3 mr-1" /> Correct
                  </Badge>
                )}
                {ew.isCorrect === false && (
                  <Badge variant="destructive">
                    <X className="h-3 w-3 mr-1" /> Incorrect
                  </Badge>
                )}
                {ew.isCorrect === null && (
                  <Badge variant="secondary">Unanswered</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="Delete Exam?"
        description="This will permanently delete this exam and all its data."
      />
    </div>
  )
}
