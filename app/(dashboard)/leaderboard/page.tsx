"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Medal, Crown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LeaderboardEntry } from "@/types"

interface LeaderboardData {
  weekStart: string
  leaderboard: LeaderboardEntry[]
}

export default function LeaderboardPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<LeaderboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function getWeekRange(weekStart: string) {
    const start = new Date(weekStart)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    const fmt = (d: Date) =>
      d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    return `${fmt(start)} – ${fmt(end)}`
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  const userEntry = data?.leaderboard.find(
    (e) => e.userId === session?.user?.id
  )
  const userRank = userEntry?.rank ?? null
  const userOutsideTop = userEntry && !data?.leaderboard.slice(0, 50).find(
    (e) => e.userId === session?.user?.id
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground">
          {data?.weekStart ? getWeekRange(data.weekStart) : "This week"}
        </p>
      </div>

      {!data || data.leaderboard.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No points earned yet this week. Start an exam to earn points!
          </CardContent>
        </Card>
      ) : (
        <>
          {userRank && userRank <= 3 && (
            <Card className={cn(
              "border-yellow-400 bg-yellow-50 dark:bg-yellow-950",
              userRank === 1 && "border-2"
            )}>
              <CardContent className="py-4 text-center">
                <Crown className="h-8 w-8 mx-auto text-yellow-500 mb-1" />
                <p className="text-lg font-bold">
                  You're #{userRank} this week!
                </p>
                <p className="text-sm text-muted-foreground">
                  {userEntry?.points} points
                </p>
              </CardContent>
            </Card>
          )}

          <div className="space-y-2">
            {data.leaderboard.slice(0, 50).map((entry) => {
              const isCurrentUser = entry.userId === session?.user?.id
              return (
                <div
                  key={entry.userId}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border transition-colors",
                    isCurrentUser
                      ? "bg-primary/5 border-primary"
                      : "hover:bg-accent"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 text-center font-bold text-lg">
                      {entry.rank === 1 ? (
                        <Medal className="h-5 w-5 inline text-yellow-500" />
                      ) : entry.rank === 2 ? (
                        <Medal className="h-5 w-5 inline text-gray-400" />
                      ) : entry.rank === 3 ? (
                        <Medal className="h-5 w-5 inline text-amber-600" />
                      ) : (
                        entry.rank
                      )}
                    </span>
                    <div>
                      <span className="font-medium">
                        {entry.userName}
                        {isCurrentUser && (
                          <span className="text-xs text-muted-foreground ml-1">
                            (You)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <span className="font-semibold text-lg">
                    {entry.points}
                    <span className="text-sm text-muted-foreground ml-1">pts</span>
                  </span>
                </div>
              )
            })}
          </div>

          {userEntry && !userOutsideTop && (
            <Card className="bg-muted/50">
              <CardContent className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-8 text-center font-bold">{userRank}</span>
                  <span className="font-medium">{userEntry.userName} (You)</span>
                </div>
                <span className="font-semibold">{userEntry.points} pts</span>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
