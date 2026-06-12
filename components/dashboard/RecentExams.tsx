"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import type { ExamWithWords } from "@/types"

interface RecentExamsProps {
  exams: ExamWithWords[]
}

export function RecentExams({ exams }: RecentExamsProps) {
  const router = useRouter()
  const recent = exams.slice(0, 5)

  if (recent.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Exams</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No exams yet. Start your first exam!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Exams</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recent.map((exam) => (
          <div
            key={exam.id}
            className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-accent transition-colors"
            onClick={() => router.push(`/exams/${exam.id}`)}
          >
            <div className="flex items-center gap-3">
              <Badge variant="outline">{exam.level}</Badge>
              <div>
                <p className="text-sm font-medium">
                  {exam.completedAt
                    ? `${exam.score}%`
                    : "In Progress"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(exam.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Badge variant={exam.completedAt ? "default" : "secondary"}>
              {exam.completedAt ? "Completed" : "In Progress"}
            </Badge>
          </div>
        ))}
        <Button
          variant="outline"
          className="w-full"
          onClick={() => router.push("/exams")}
        >
          View All Exams
        </Button>
      </CardContent>
    </Card>
  )
}
