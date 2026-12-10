"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { Globe } from "lucide-react"
import { setUserLocale } from "@/lib/actions/locale"
import { locales, localeNames, type Locale } from "@/lib/i18n/config"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function AuthLanguageSelect() {
  const t = useTranslations("settings")
  const locale = useLocale() as Locale
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleChange = (next: string) => {
    startTransition(async () => {
      await setUserLocale(next as Locale)
      router.refresh()
    })
  }

  return (
    <Select value={locale} onValueChange={handleChange} disabled={isPending}>
      <SelectTrigger
        aria-label={t("selectLanguage")}
        className="h-9 w-auto gap-2 border-border/60 bg-transparent text-sm"
      >
        <Globe className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <SelectValue>{localeNames[locale]}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end">
        {locales.map((loc) => (
          <SelectItem key={loc} value={loc} lang={loc}>
            {localeNames[loc]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
