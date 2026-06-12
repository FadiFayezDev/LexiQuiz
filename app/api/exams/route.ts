import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized } from "@/lib/auth-helpers"
import { selectWordsForExam, getMondayOfWeek } from "@/lib/exam"
import type { Level } from "@prisma/client"

export async function GET() {
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const exams = await prisma.exam.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      examWords: {
        include: { word: true },
      },
    },
  })

  return NextResponse.json(exams)
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const { level, wordCount, timerEnabled } = await req.json()

  if (!level || !wordCount) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  const words = await selectWordsForExam(userId, level as Level, wordCount)

  if (words.length === 0) {
    return NextResponse.json(
      { error: "No available words for this level" },
      { status: 400 }
    )
  }

  const exam = await prisma.exam.create({
    data: {
      userId,
      level: level as Level,
      wordCount: words.length,
      timerEnabled: timerEnabled ?? false,
      totalWords: words.length,
      examWords: {
        create: words.map((w) => ({
          wordId: w.id,
        })),
      },
    },
    include: {
      examWords: {
        include: { word: true },
      },
    },
  })

  await prisma.weeklyPoints.upsert({
    where: {
      userId_weekStart: { userId, weekStart: getMondayOfWeek() },
    },
    update: {},
    create: {
      userId,
      weekStart: getMondayOfWeek(),
    },
  })

  return NextResponse.json(exam, { status: 201 })
}
