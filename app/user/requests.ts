import { z } from "zod"

export const stages = [
  ["new","Submitted"], ["contacted","Contacted"], ["survey_scheduled","Site survey"],
  ["quoted","Quote sent"], ["approved","Approved"], ["installing","Installing"], ["completed","Completed"],
] as const

const followUp = z.object({
  message:z.string(), created_at:z.string(), visibility:z.enum(["internal","customer"]).default("customer")
})
const request = z.object({
  id:z.uuid(), name:z.string().nullish(), email:z.string().nullish(), phone:z.string().nullish(), notes:z.string().nullish(), service:z.string(), city:z.string().default(""), address:z.string().default(""),
  created_at:z.string(), updated_at:z.string().optional(), status:z.string().default("new"),
  first_contact_due_at:z.string().nullish(), next_follow_up_at:z.string().nullish(),
  follow_ups:z.array(followUp).default([]),
})
export type SolarRequest=z.infer<typeof request>
export function customerRequests(value:unknown) {
  return z.array(request).parse(value).map(r=>({
    ...r, follow_ups:r.follow_ups.filter(note=>note.visibility==="customer")
      .sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))
  })).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))
}
