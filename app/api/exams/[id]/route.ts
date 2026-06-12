import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getSessionUserId, unauthorized, notFound } from "@/lib/auth-helpers"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const exam = await prisma.exam.findFirst({
    where: { id, userId },
    include: {
      examWords: {
        include: { word: true },
        orderBy: { id: "asc" },
      },
    },
  })

  if (!exam) return notFound()

  return NextResponse.json(exam)
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const userId = await getSessionUserId()
  if (!userId) return unauthorized()

  const exam = await prisma.exam.findFirst({
    where: { id, userId },
  })

  if (!exam) return notFound()

  await prisma.exam.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
