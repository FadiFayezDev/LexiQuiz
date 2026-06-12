"use client"

import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface LevelProgressProps {
  level: string
  total: number
  mastered: number
}

export function LevelProgress({ level, total, mastered }: LevelProgressProps) {
  const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Level {level}</span>
          <Badge variant={percentage >= 80 ? "default" : "secondary"}>
            {mastered}/{total}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Progress value={percentage} className="h-3" />
        <p className="text-sm text-muted-foreground mt-2">
          {percentage}% complete ({total - mastered} words remaining)
        </p>
      </CardContent>
    </Card>
  )
}
