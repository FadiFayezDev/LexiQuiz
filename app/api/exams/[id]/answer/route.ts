import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized, notFound } from "@/lib/auth-helpers"
import { getMondayOfWeek } from "@/lib/exam"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const exam = await prisma.exam.findFirst({
    where: { id, userId, completedAt: null },
  })
  if (!exam) return notFound()

  const { wordId, isCorrect: isCorrectBody, isRetry } = await req.json()
  const isCorrect = Boolean(isCorrectBody)

  const examWord = await prisma.examWord.findFirst({
    where: { examId: id, wordId },
  })
  if (!examWord) return notFound()

  await prisma.examWord.update({
    where: { id: examWord.id },
    data: {
      isCorrect,
      answeredAt: new Date(),
    },
  })

  const existingProgress = await prisma.wordProgress.findUnique({
    where: { userId_wordId: { userId, wordId } },
  })

  if (!isCorrect) {
    await prisma.wordProgress.upsert({
      where: { userId_wordId: { userId, wordId } },
      update: {
        correctStreak: 0,
        totalAttempts: { increment: 1 },
        lastSeenAt: new Date(),
      },
      create: {
        userId,
        wordId,
        correctStreak: 0,
        totalAttempts: 1,
        lastSeenAt: new Date(),
      },
    })
  } else {
    const newStreak = (existingProgress?.correctStreak ?? 0) + 1
    const mastered = newStreak >= 3

    await prisma.wordProgress.upsert({
      where: { userId_wordId: { userId, wordId } },
      update: {
        correctStreak: newStreak,
        totalCorrect: { increment: 1 },
        totalAttempts: { increment: 1 },
        mastered,
        masteredAt: mastered ? new Date() : undefined,
        lastSeenAt: new Date(),
      },
      create: {
        userId,
        wordId,
        correctStreak: 1,
        totalCorrect: 1,
        totalAttempts: 1,
        lastSeenAt: new Date(),
      },
    })

    if (!isRetry) {
      const weekStart = getMondayOfWeek()
      await prisma.weeklyPoints.upsert({
        where: { userId_weekStart: { userId, weekStart } },
        update: { points: { increment: 1 } },
        create: { userId, weekStart, points: 1 },
      })
    }
  }

  return NextResponse.json({ success: true })
}
