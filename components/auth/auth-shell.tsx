import Image from "next/image"
import { AuthLanguageSelect } from "@/components/auth/auth-language-select"

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-background p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-end">
          <AuthLanguageSelect />
        </div>
        <div className="mb-10 flex items-center justify-center gap-2.5">
          <Image
            src="/brand/fiivoo-logo-black.png"
            alt="Fiivoo"
            width={280}
            height={90}
            className="h-12 w-auto object-contain dark:invert"
            priority
          />
          <span className="text-xl font-semibold tracking-[0.2em] text-primary">MECH</span>
        </div>
        {children}
      </div>
    </main>
  )
}
