"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthShell } from "@/components/auth/auth-shell"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

export default function UpdatePasswordPage() {
  const t = useTranslations("auth")
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [linkExpired, setLinkExpired] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 6) {
      setError(t("passwordTooShort"))
      return
    }
    if (password !== confirm) {
      setError(t("passwordsNoMatch"))
      return
    }

    setIsLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    setIsLoading(false)

    if (error) {
      // No session means the reset link was never opened or has expired.
      if (error.name === "AuthSessionMissingError" || error.status === 401) {
        setLinkExpired(true)
        return
      }
      if (error.code === "same_password") {
        setError(t("samePassword"))
        return
      }
      if (error.code === "weak_password") {
        setError(t("passwordTooShort"))
        return
      }
      setError(t("genericError"))
      return
    }

    toast.success(t("passwordUpdated"))
    router.push("/dashboard")
    router.refresh()
  }

  if (linkExpired) {
    return (
      <AuthShell>
        <h1 className="text-2xl font-semibold tracking-tight">{t("resetLinkExpired")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t("resetLinkExpiredDesc")}
        </p>
        <Button asChild className="mt-8 h-11 w-full font-medium">
          <Link href="/auth/forgot-password">{t("requestNewLink")}</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">{t("newPasswordTitle")}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t("newPasswordSubtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">{t("newPassword")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm">{t("confirmPassword")}</Label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="h-11"
          />
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-destructive/20 bg-destructive/10 p-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Button type="submit" className="h-11 w-full font-medium" disabled={isLoading}>
          {isLoading ? t("savingPassword") : t("savePassword")}
        </Button>
      </form>
    </AuthShell>
  )
}
