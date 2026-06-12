import { prisma } from "@/lib/db"
import type { Level } from "@prisma/client"
import type { ExamQuestion, MCQOption } from "@/types"

export async function selectWordsForExam(
  userId: string,
  level: Level,
  count: number
) {
  const allWords = await prisma.word.findMany({
    where: { level },
    include: {
      wordProgress: {
        where: { userId, mastered: true },
      },
    },
  })

  const nonMastered = allWords.filter((w) => w.wordProgress.length === 0)

  const nonMasteredIds = nonMastered.map((w) => w.id)

  const progressMap = new Map<
    string,
    { correctStreak: number }
  >()
  const progresses = await prisma.wordProgress.findMany({
    where: { userId, wordId: { in: nonMasteredIds }, mastered: false },
    select: { wordId: true, correctStreak: true },
  })
  for (const p of progresses) {
    progressMap.set(p.wordId, { correctStreak: p.correctStreak })
  }

  const struggling: typeof nonMastered = []
  const rest: typeof nonMastered = []

  for (const word of nonMastered) {
    const prog = progressMap.get(word.id)
    if (!prog || prog.correctStreak <= 1) {
      struggling.push(word)
    } else {
      rest.push(word)
    }
  }

  const shuffled = [...struggling, ...rest]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  const selected = shuffled.slice(0, Math.min(count, shuffled.length))
  return selected.map((w) => ({ id: w.id, english: w.english, arabic: w.arabic }))
}

export async function generateMCQOptions(
  wordId: string,
  correctArabic: string,
  level: Level
): Promise<MCQOption[]> {
  const distractors = await prisma.word.findMany({
    where: {
      level,
      id: { not: wordId },
      arabic: { not: correctArabic },
    },
    select: { id: true, arabic: true },
    take: 50,
  })

  const shuffled = distractors.sort(() => Math.random() - 0.5)
  const selectedDistractors = shuffled.slice(0, 3).map((d) => ({
    id: d.id,
    arabic: d.arabic,
    isCorrect: false,
  }))

  const options: MCQOption[] = [
    { id: wordId, arabic: correctArabic, isCorrect: true },
    ...selectedDistractors,
  ]

  return options.sort(() => Math.random() - 0.5)
}

export function buildExamQuestions(
  words: { id: string; english: string; arabic: string; level: Level }[]
): ExamQuestion[] {
  return words.map((w) => ({
    wordId: w.id,
    english: w.english,
    options: [], // populated at runtime when needed
  }))
}

export function getMondayOfWeek(date: Date = new Date()): Date {
  const d = new Date(date)
  d.setUTCHours(0, 0, 0, 0)
  const day = d.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setUTCDate(d.getUTCDate() + diff)
  return d
}
