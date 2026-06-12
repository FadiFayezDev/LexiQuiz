"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import { ExamProgress } from "@/components/exam/ExamProgress"
import { MCQOptions } from "@/components/exam/MCQOptions"
import { Timer } from "@/components/exam/Timer"
import { ExamResults } from "@/components/exam/ExamResults"
import type { ExamWithWords, MCQOption } from "@/types"

interface QuestionData {
  wordId: string
  english: string
  options: MCQOption[]
}

export default function ExamPage() {
  const params = useParams()
  const examId = params.id as string

  const [exam, setExam] = useState<ExamWithWords | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [questionMap, setQuestionMap] = useState<Map<string, QuestionData>>(new Map())
  const [queue, setQueue] = useState<string[]>([])
  const [retryQueue, setRetryQueue] = useState<string[]>([])
  const [firstAttemptResults, setFirstAttemptResults] = useState<Record<string, boolean>>({})
  const [questionsAnswered, setQuestionsAnswered] = useState(0)
  const [questionsSinceRetry, setQuestionsSinceRetry] = useState(0)
  const [totalWords, setTotalWords] = useState(0)

  const [currentWordId, setCurrentWordId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)

  const [completedData, setCompletedData] = useState<{
    score: number
    correct: number
    total: number
  } | null>(null)

  const currentQuestion = currentWordId ? questionMap.get(currentWordId) : null

  useEffect(() => {
    async function loadExam() {
      try {
        const res = await fetch(`/api/exams/${examId}`)
        if (!res.ok) {
          setError("Exam not found")
          setLoading(false)
          return
        }
        const data: ExamWithWords = await res.json()
        setExam(data)
        setTotalWords(data.totalWords || data.examWords.length)

        if (data.completedAt && data.score !== null) {
          const total = data.totalWords || data.examWords.length
          setCompletedData({
            score: data.score,
            correct: Math.round((data.score / 100) * total),
            total,
          })
          setLoading(false)
          return
        }

        const wordMap = new Map<string, QuestionData>()
        const answered: Record<string, boolean> = {}
        const pending: string[] = []
        let answeredCount = 0

        const allOptionsPromises = data.examWords.map(async (ew) => {
          const opts = await fetchOptions(ew.word)
          const qd: QuestionData = {
            wordId: ew.wordId,
            english: ew.word.english,
            options: opts,
          }
          wordMap.set(ew.wordId, qd)

          if (ew.isCorrect !== null) {
            answered[ew.wordId] = ew.isCorrect
            answeredCount++
          } else {
            pending.push(ew.wordId)
          }
        })

        await Promise.all(allOptionsPromises)

        setQuestionMap(wordMap)
        setFirstAttemptResults(answered)
        setQuestionsAnswered(answeredCount)
        setQueue(pending)
        if (pending.length > 0) {
          setCurrentWordId(pending[0])
        }
      } catch {
        setError("Failed to load exam")
      }
      setLoading(false)
    }
    loadExam()
  }, [examId])

  async function fetchOptions(word: { id: string; english: string; arabic: string; level: string }) {
    try {
      const res = await fetch("/api/exams/generate-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wordId: word.id,
          correctArabic: word.arabic,
          level: word.level,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        return data.options as MCQOption[]
      }
    } catch {
      // fallback
    }
    return []
  }

  async function submitAnswer(wordId: string, isCorrect: boolean) {
    const isRetry = firstAttemptResults[wordId] !== undefined
    await fetch(`/api/exams/${examId}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wordId, isCorrect, isRetry }),
    })
  }

  function getNextWordId(): string | null {
    if (retryQueue.length > 0 && questionsSinceRetry >= 3) {
      const rw = retryQueue[0]
      setRetryQueue((prev) => prev.slice(1))
      setQuestionsSinceRetry(0)
      return rw
    }
    if (queue.length > 0) {
      const next = queue[0]
      setQueue((prev) => prev.slice(1))
      return next
    }
    return null
  }

  function handleAnswer(wordId: string, isCorrect: boolean) {
    const isFirstAttempt = firstAttemptResults[wordId] === undefined
    if (isFirstAttempt) {
      firstAttemptResults[wordId] = isCorrect
    }

    submitAnswer(wordId, isCorrect)

    if (!isCorrect) {
      setRetryQueue((prev) => [...prev, wordId])
      setQuestionsSinceRetry(0)
    } else {
      setQuestionsSinceRetry((prev) => prev + 1)
    }

    setQuestionsAnswered((prev) => prev + 1)
  }

  function advance() {
    setSelectedId(null)
    setShowResult(false)
    setIsLocked(false)

    const nextId = getNextWordId()
    if (nextId) {
      setCurrentWordId(nextId)
    } else {
      finishExam()
    }
  }

  async function finishExam() {
    if (isCompleting) return
    setIsCompleting(true)
    const res = await fetch(`/api/exams/${examId}/complete`, { method: "POST" })
    if (res.ok) {
      const data = await res.json()
      setCompletedData(data)
    }
  }

  const handleTimeout = useCallback(() => {
    if (isLocked || !currentWordId) return
    setIsLocked(true)
    setShowResult(true)
    handleAnswer(currentWordId, false)
  }, [isLocked, currentWordId])

  function handleSelect(optionId: string) {
    if (isLocked || !currentWordId) return
    setIsLocked(true)
    setSelectedId(optionId)
    setShowResult(true)

    const isCorrect =
      currentQuestion?.options.find((o) => o.id === optionId)?.isCorrect ?? false
    handleAnswer(currentWordId, isCorrect)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  if (completedData && exam) {
    const total = exam.totalWords || exam.examWords.length
    return (
      <div className="max-w-2xl mx-auto">
        <ExamResults
          examId={examId}
          score={completedData.score}
          correct={Math.round((completedData.score / 100) * total)}
          total={total}
          examWords={exam.examWords}
          completedAt={(exam.completedAt ?? new Date().toISOString()) as string}
        />
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Loading question...</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <ExamProgress
        answered={questionsAnswered}
        total={totalWords}
        currentQuestion={questionsAnswered + 1}
      />

      {exam?.timerEnabled && (
        <Timer
          seconds={exam.timerSeconds}
          onTimeout={handleTimeout}
          running={!isLocked}
        />
      )}

      <div className="text-center space-y-8 py-8">
        <h2 className="text-4xl md:text-5xl font-bold">
          {currentQuestion.english}
        </h2>

        <MCQOptions
          options={currentQuestion.options}
          selectedId={selectedId}
          showResult={showResult}
          onSelect={handleSelect}
          disabled={isLocked}
        />

        {showResult && (
          <button
            onClick={advance}
            className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-2"
          >
            Next Question →
          </button>
        )}
      </div>
    </div>
  )
}
