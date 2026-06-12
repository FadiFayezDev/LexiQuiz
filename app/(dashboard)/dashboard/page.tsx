"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LevelProgress } from "@/components/dashboard/LevelProgress"
import { RecentExams } from "@/components/dashboard/RecentExams"
import { LeaderboardWidget } from "@/components/dashboard/LeaderboardWidget"
import type { ExamWithWords, LeaderboardEntry } from "@/types"

interface ProgressData {
  levels: {
    A2: { total: number; mastered: number }
    B1: { total: number; mastered: number }
  }
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [progress, setProgress] = useState<ProgressData | null>(null)
  const [exams, setExams] = useState<ExamWithWords[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    async function load() {
      const [progressRes, examsRes, leaderRes] = await Promise.all([
        fetch("/api/progress"),
        fetch("/api/exams"),
        fetch("/api/leaderboard"),
      ])
      if (progressRes.ok) setProgress(await progressRes.json())
      if (examsRes.ok) setExams(await examsRes.json())
      if (leaderRes.ok) {
        const data = await leaderRes.json()
        setLeaderboard(data.leaderboard)
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">
          Welcome, {session?.user?.name}
        </h1>
        <p className="text-muted-foreground">Continue your vocabulary journey</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={() => router.push("/exams/new")}>
          Start New Exam
        </Button>
        <Button variant="outline" size="lg" onClick={() => router.push("/mastered")}>
          View Mastered Words
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Progress</h2>
          {progress ? (
            <div className="space-y-4">
              <LevelProgress
                level="A2"
                total={progress.levels.A2.total}
                mastered={progress.levels.A2.mastered}
              />
              <LevelProgress
                level="B1"
                total={progress.levels.B1.total}
                mastered={progress.levels.B1.mastered}
              />
            </div>
          ) : (
            <p className="text-muted-foreground">Loading progress...</p>
          )}
        </div>

        <div className="space-y-4">
          <RecentExams exams={exams} />
          <LeaderboardWidget
            entries={leaderboard}
            currentUserId={session?.user?.id}
          />
        </div>
      </div>
    </div>
  )
}
