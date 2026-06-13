import { NextResponse, NextRequest } from "next/server"
import { jwtVerify } from "jose"

const COOKIE_NAME = "authjs.session-token"
const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET ?? "")

async function getSession(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload
  } catch {
    return null
  }
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const session = await getSession(request)
  const isLoggedIn = !!session

  const authPaths = ["/login", "/register"]
  const isAuthPage = authPaths.includes(pathname)

  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  if (!isLoggedIn && !isAuthPage && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
