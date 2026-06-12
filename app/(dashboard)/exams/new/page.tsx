"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { InfoIcon } from "lucide-react"

export default function NewExamPage() {
  const router = useRouter()
  const [level, setLevel] = useState<"A2" | "B1">("A2")
  const [wordCount, setWordCount] = useState(10)
  const [timerEnabled, setTimerEnabled] = useState(false)
  const [progress, setProgress] = useState<{
    levels: Record<string, { total: number; mastered: number }>
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => r.json())
      .then(setProgress)
      .catch(() => {})
  }, [])

  const levelData = progress?.levels[level]
  const availableWords = levelData
    ? levelData.total - levelData.mastered
    : 0
  const showWarning = availableWords > 0 && availableWords < wordCount

  async function handleStart() {
    setLoading(true)
    setError("")

    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ level, wordCount, timerEnabled }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Failed to create exam")
      setLoading(false)
      return
    }

    const exam = await res.json()
    router.push(`/exams/${exam.id}`)
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Exam</h1>
        <p className="text-muted-foreground">Configure your vocabulary quiz</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Settings</CardTitle>
          <CardDescription>Choose level, word count, and timer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label>Level</Label>
            <RadioGroup
              value={level}
              onValueChange={(v) => setLevel(v as "A2" | "B1")}
              className="flex gap-4"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="A2" id="a2" />
                <Label htmlFor="a2">A2 (Elementary)</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="B1" id="b1" />
                <Label htmlFor="b1">B1 (Intermediate)</Label>
              </div>
            </RadioGroup>
            {progress && (
              <p className="text-sm text-muted-foreground">
                {availableWords} non-mastered words available
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label>Number of Questions</Label>
            <RadioGroup
              value={String(wordCount)}
              onValueChange={(v) => setWordCount(Number(v))}
              className="flex flex-wrap gap-4"
            >
              {[10, 20, 30, 40, 50].map((n) => (
                <div key={n} className="flex items-center gap-2">
                  <RadioGroupItem value={String(n)} id={`wc-${n}`} />
                  <Label htmlFor={`wc-${n}`}>{n}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {showWarning && (
            <Alert variant="default">
              <InfoIcon className="h-4 w-4" />
              <AlertDescription>
                Only {availableWords} non-mastered words available. The exam will use all of them.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="timer">Timer</Label>
              <p className="text-sm text-muted-foreground">
                30 seconds per question
              </p>
            </div>
            <Switch
              id="timer"
              checked={timerEnabled}
              onCheckedChange={setTimerEnabled}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            className="w-full"
            size="lg"
            onClick={handleStart}
            disabled={loading || availableWords === 0}
          >
            {loading ? "Creating..." : "Start Exam"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
