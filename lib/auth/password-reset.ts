export const PASSWORD_RESET_COOKIE = "pw_reset_pending"

// Only allow same-site relative paths so `?next=` can't become an open redirect.
export function safeNextPath(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null
  }
  return next
}
