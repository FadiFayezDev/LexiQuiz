import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getMondayOfWeek } from "@/lib/exam"

export async function GET() {
  const weekStart = getMondayOfWeek()

  const entries = await prisma.weeklyPoints.findMany({
    where: { weekStart },
    include: {
      user: { select: { id: true, name: true } },
    },
    orderBy: { points: "desc" },
    take: 50,
  })

  const ranked = entries.map((entry, index) => ({
    userId: entry.user.id,
    userName: entry.user.name,
    points: entry.points,
    rank: index + 1,
  }))

  return NextResponse.json({
    weekStart: weekStart.toISOString(),
    leaderboard: ranked,
  })
}
