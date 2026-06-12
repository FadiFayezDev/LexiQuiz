import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized, notFound } from "@/lib/auth-helpers"

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const exam = await prisma.exam.findFirst({
    where: { id, userId, completedAt: null },
    include: {
      examWords: true,
    },
  })
  if (!exam) return notFound()

  const firstAttemptWords = exam.examWords.filter(
    (ew) => ew.isCorrect !== null
  )

  const totalAnswered = firstAttemptWords.length
  const correctFirstAttempt = firstAttemptWords.filter((ew) => ew.isCorrect).length
  const score = totalAnswered > 0
    ? Math.round((correctFirstAttempt / (exam.totalWords ?? totalAnswered)) * 100)
    : 0

  await prisma.exam.update({
    where: { id },
    data: {
      score,
      completedAt: new Date(),
    },
  })

  return NextResponse.json({ score, correct: correctFirstAttempt, total: exam.totalWords })
}
