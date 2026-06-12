import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized } from "@/lib/auth-helpers"
import type { Level } from "@prisma/client"

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const { wordId, correctArabic, level } = await req.json()

  const distractors = await prisma.word.findMany({
    where: {
      level: level as Level,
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

  const options = [
    { id: wordId, arabic: correctArabic, isCorrect: true },
    ...selectedDistractors,
  ].sort(() => Math.random() - 0.5)

  return NextResponse.json({ options })
}
