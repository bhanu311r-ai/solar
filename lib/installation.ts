import { z } from "zod"

export const services = ["Home solar", "Industrial solar", "Business solar", "Battery backup", "Solar AMC", "Solar EPC", "Installation and commissioning", "Solar O&M", "Online UPS and inverters", "Stabilizers and APFC panels"] as const
export type Service = typeof services[number]

const text = (label: string) => z.string().trim().min(2, "Enter your " + label + ".")
  .max(100, "Use at most 100 characters.").regex(/\p{L}/u, "Include letters in your " + label + ".")

export const installationSchema = z.object({
  name: text("full name"),
  email: z.string().trim().min(1, "Enter your email address.").max(254).pipe(z.email("Enter a valid email address.")),
  phone: z.string().trim().min(1, "Enter your mobile number.").regex(/^(?:\+91[ -]?)?[6-9](?:[ -]?\d){9}$/, "Enter a 10-digit Indian mobile number, with or without +91."),
  city: text("city or town"),
  address: z.string().trim().min(1, "Enter your installation address.").max(250, "Use at most 250 characters."),
  service: z.enum(services),
  notes: z.string().trim().max(600, "Keep your message within 600 characters."),
  units: z.number().int().min(60).max(1800).optional(),
})
export type Installation = z.infer<typeof installationSchema>
