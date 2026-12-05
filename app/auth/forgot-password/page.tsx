"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthShell } from "@/components/auth/auth-shell"
import { PASSWORD_RESET_COOKIE } from "@/lib/auth/password-reset"
import Link from "next/link"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { ArrowLeft, MailCheck } from "lucide-react"

export default function ForgotPasswordPage() {
  const t = useTranslations("auth")
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const callbackUrl =
      process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
      `${window.location.origin}/auth/callback`
    const redirectTo = `${callbackUrl}?next=${encodeURIComponent("/auth/update-password")}`

    // Backup signal for the callback in case the redirect drops `?next=`;
    // only helps when the link is opened in this same browser.
    document.cookie = `${PASSWORD_RESET_COOKIE}=1; Max-Age=3600; Path=/; SameSite=None; Secure`

    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    })
    setIsLoading(false)

    // Only surface errors the user can act on. Anything else still shows the
    // generic "check your email" screen so the form can't reveal which
    // emails have accounts.
    if (error?.status === 429) {
      setError(t("resetRateLimited"))
      return
    }
    if (error && error.status && error.status >= 500) {
      setError(t("genericError"))
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
            <MailCheck className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("checkEmail")}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
            {t("resetLinkSent", { email })}
          </p>
          <Button asChild variant="outline" className="mt-8 h-11 w-full">
            <Link href="/auth/login">{t("backToLogin")}</Link>
          </Button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">{t("resetTitle")}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t("resetSubtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11"
          />
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-destructive/20 bg-destructive/10 p-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Button type="submit" className="h-11 w-full font-medium" disabled={isLoading}>
          {isLoading ? t("sendingResetLink") : t("sendResetLink")}
        </Button>
      </form>

      <Link
        href="/auth/login"
        className="mt-8 flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("backToLogin")}
      </Link>
    </AuthShell>
  )
}
