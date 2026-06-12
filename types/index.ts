import type { Level } from "@prisma/client"

export interface ExamWordWithWord {
  id: string
  examId: string
  wordId: string
  isCorrect: boolean | null
  answeredAt: Date | null
  word: {
    id: string
    english: string
    arabic: string
    level: Level
  }
}

export interface ExamWithWords {
  id: string
  userId: string
  level: Level
  wordCount: number
  timerEnabled: boolean
  timerSeconds: number
  score: number | null
  totalWords: number | null
  completedAt: Date | null
  createdAt: Date
  examWords: ExamWordWithWord[]
}

export interface MCQOption {
  id: string
  arabic: string
  isCorrect: boolean
}

export interface ExamQuestion {
  wordId: string
  english: string
  options: MCQOption[]
}

export interface LeaderboardEntry {
  userId: string
  userName: string
  points: number
  rank: number
}
