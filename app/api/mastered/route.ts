import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized } from "@/lib/auth-helpers"

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const { searchParams } = new URL(req.url)
  const level = searchParams.get("level")

  const where: Record<string, unknown> = { userId, mastered: true }
  if (level) {
    where.word = { level }
  }

  const masteredWords = await prisma.wordProgress.findMany({
    where,
    include: { word: true },
    orderBy: { masteredAt: "desc" },
  })

  return NextResponse.json(masteredWords)
}
