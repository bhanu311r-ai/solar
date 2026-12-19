import { z } from "zod"
import { signupMobile } from "./mobile"

const email = z.string().trim()
  .min(1, "Enter your email address.")
  .max(254, "Use an email address with at most 254 characters.")
  .pipe(z.email("Enter a valid email address, like name@example.com."))
  .transform(value=>value.toLowerCase())

const password = z.string()
  .min(1, "Enter your password.")
  .max(1024, "Use at most 1,024 characters.")

export const loginSchema = z.object({
  email, password, phone:z.string(), confirm:z.string()
})

export const signupSchema = loginSchema.extend({
  phone:signupMobile,
  password:password.min(12, "Use at least 12 characters for your password."),
  confirm:z.string().min(1, "Enter your password again.")
}).refine(values => !values.confirm || values.password === values.confirm, {
  path:["confirm"], message:"Passwords don’t match. Enter the same password again."
})

export const fieldOrder = ["email","phone","password","confirm"] as const
export type AuthFields = z.infer<typeof loginSchema>
export type AuthErrors = Partial<Record<keyof AuthFields,string>>

export function fieldErrors(error:z.ZodError):AuthErrors {
  const errors:AuthErrors={}
  for (const issue of error.issues) {
    const field=fieldOrder.find(name=>name===issue.path[0])
    if(field) errors[field] ??= issue.message
  }
  return errors
}

