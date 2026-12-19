"use server"

import { mkdir, writeFile } from "node:fs/promises"
import { randomUUID } from "node:crypto"
import { join } from "node:path"
import { headers } from "next/headers"

import { installationSchema } from "@/lib/installation"
import { currentUser } from "@/lib/auth/session"
import { createServiceClient } from "@/lib/supabase/service"
import { locationSchema } from "@/lib/tracking/location"
import { deviceDetails } from "@/lib/tracking/device"

const submission = installationSchema.extend({location:locationSchema.optional()})

export async function submitInstallation(input: unknown, accountId?: string) {
  const result = submission.safeParse(input)
  if (!result.success) return { error: "Check your details and location, then try again." } as const

  try {
    const device = deviceDetails(await headers())
    const site = result.data.location
    const now = new Date()
    const payload = {
      ...result.data,
      location_source:site ? "browser" : "self_reported",
      location_recorded_at:now.toISOString(),
      device
    }
    if (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SECRET_KEY) {
      const session=await currentUser()
      const owner=session && !session.admin ? session.id : null
      if (accountId !== undefined && owner !== accountId) return {error:"Your session changed. Sign in again before submitting."} as const
      const db = createServiceClient()
      const saved = await db.rpc("solar_submit",{owner_id:owner,payload:{...payload,requester_role:owner ? "user" : "guest"},device})
      if (saved.error || typeof saved.data !== "string") throw new Error("Save failed")
      return {id:saved.data} as const
    }

    if (accountId !== undefined || process.env.NODE_ENV !== "development") return {error:"Installation requests are not configured yet."} as const
    const id = randomUUID()
    const directory = join(process.cwd(), ".solar-data", "installations")
    const record = {...payload,requester_role:"guest",id,status:"new",created_at:now.toISOString(),updated_at:now.toISOString(),
      first_contact_due_at:new Date(now.getTime()+86400000).toISOString(),follow_ups:[]}
    await mkdir(directory, {recursive:true,mode:0o700})
    await writeFile(join(directory,id+".json"),JSON.stringify(record),{flag:"wx",mode:0o600})
    return {id,local:true} as const
  } catch {
    return { error: "We couldn't save your request. Please try again." } as const
  }
}
