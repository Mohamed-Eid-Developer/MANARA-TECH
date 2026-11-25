export function isQualityAdmin(email: string | null | undefined) {
  if (!email) return false

  const allowedEmails = (process.env.QUALITY_ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLocaleLowerCase())
    .filter(Boolean)

  return allowedEmails.includes(email.trim().toLocaleLowerCase())
}
