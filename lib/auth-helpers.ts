import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function getSessionUserId(): Promise<string | null> {
  const session = await auth()
  return session?.user?.id ?? null
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export function notFound() {
  return NextResponse.json({ error: "Not found" }, { status: 404 })
}
