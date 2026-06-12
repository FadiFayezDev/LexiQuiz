"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Medal } from "lucide-react"
import type { LeaderboardEntry } from "@/types"

interface LeaderboardWidgetProps {
  entries: LeaderboardEntry[]
  currentUserId?: string
}

export function LeaderboardWidget({ entries, currentUserId }: LeaderboardWidgetProps) {
  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Weekly Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No points earned yet this week.</p>
        </CardContent>
      </Card>
    )
  }

  const top10 = entries.slice(0, 10)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Weekly Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {top10.map((entry) => {
          const isCurrentUser = entry.userId === currentUserId
          return (
            <div
              key={entry.userId}
              className={`flex items-center justify-between p-2 rounded-lg ${
                isCurrentUser ? "bg-primary/10 border border-primary" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-bold text-sm">
                  {entry.rank <= 3 ? (
                    <Medal
                      className={`h-4 w-4 inline ${
                        entry.rank === 1
                          ? "text-yellow-500"
                          : entry.rank === 2
                            ? "text-gray-400"
                            : "text-amber-600"
                      }`}
                    />
                  ) : (
                    entry.rank
                  )}
                </span>
                <span className="text-sm font-medium">
                  {entry.userName}
                  {isCurrentUser && " (You)"}
                </span>
              </div>
              <span className="text-sm font-semibold">{entry.points} pts</span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
