"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog"
import { Trash2, Play } from "lucide-react"
import type { ExamWithWords } from "@/types"

export default function MyExamsPage() {
  const router = useRouter()
  const [exams, setExams] = useState<ExamWithWords[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function loadExams() {
    const res = await fetch("/api/exams")
    if (res.ok) setExams(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    loadExams()
  }, [])

  async function handleDelete() {
    if (!deleteId) return
    await fetch(`/api/exams/${deleteId}`, { method: "DELETE" })
    setExams((prev) => prev.filter((e) => e.id !== deleteId))
    setDeleteId(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Exams</h1>
          <p className="text-muted-foreground">All your vocabulary quizzes</p>
        </div>
        <Button onClick={() => router.push("/exams/new")}>New Exam</Button>
      </div>

      {exams.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No exams yet. Start your first exam!</p>
            <Button className="mt-4" onClick={() => router.push("/exams/new")}>
              Start an Exam
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {exams.map((exam) => {
            const answered = exam.examWords.filter((ew) => ew.isCorrect !== null).length
            const total = exam.totalWords || exam.examWords.length

            return (
              <Card key={exam.id} className="cursor-pointer hover:border-primary/50 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">{exam.level}</Badge>
                      <span className="text-sm font-normal text-muted-foreground">
                        {total} words
                      </span>
                    </CardTitle>
                    <Badge variant={exam.completedAt ? "default" : "secondary"}>
                      {exam.completedAt ? `${exam.score}%` : `${answered}/${total}`}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {new Date(exam.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/exams/${exam.id}`)
                        }}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteId(exam.id)
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Exam?"
        description="This will permanently delete this exam and all its data."
      />
    </div>
  )
}
