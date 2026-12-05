import { createClient } from "@/lib/supabase/server"
import { PASSWORD_RESET_COOKIE, safeNextPath } from "@/lib/auth/password-reset"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")
  const resetPending = request.cookies.get(PASSWORD_RESET_COOKIE)?.value === "1"
  const next =
    safeNextPath(searchParams.get("next")) ??
    (resetPending ? "/auth/update-password" : "/dashboard")

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const response = NextResponse.redirect(`${origin}${next}`)
      if (resetPending) response.cookies.delete(PASSWORD_RESET_COOKIE)
      return response
    }
  }

  return NextResponse.redirect(`${origin}/auth/error`)
}
