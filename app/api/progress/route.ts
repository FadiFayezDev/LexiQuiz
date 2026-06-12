import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized } from "@/lib/auth-helpers"

export async function GET() {
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const a2Words = await prisma.word.count({ where: { level: "A2" } })
  const b1Words = await prisma.word.count({ where: { level: "B1" } })

  const mastered = await prisma.wordProgress.findMany({
    where: { userId, mastered: true },
    include: { word: true },
  })

  const a2Mastered = mastered.filter((m) => m.word.level === "A2").length
  const b1Mastered = mastered.filter((m) => m.word.level === "B1").length

  return NextResponse.json({
    levels: {
      A2: { total: a2Words, mastered: a2Mastered },
      B1: { total: b1Words, mastered: b1Mastered },
    },
  })
}
