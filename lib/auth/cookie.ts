export const sessionCookie = "solar_session"
export const sessionSeconds = 7 * 24 * 60 * 60
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const

export function validToken(value?: string): value is string {
  return !!value && /^[a-f0-9]{64}$/.test(value)
}
