import { z } from "zod"

export const signupMobile = z.string().trim()
  .min(1, "Enter your mobile number.")
  .transform(value => value.replace(/^\+91[ -]?|^91[ -]?(?=\d{10}$)/, ""))
  .pipe(z.string()
    .regex(/^\d+$/, "Use digits only after the optional +91 prefix.")
    .length(10, "Enter exactly 10 digits, excluding +91.")
    .regex(/^[6-9]/, "Start your mobile number with 6, 7, 8 or 9."))
