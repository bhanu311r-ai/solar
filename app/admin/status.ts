"use server"

import { z } from "zod"
import { currentUser } from "@/lib/auth/session"
import { createServiceClient } from "@/lib/supabase/service"

export async function updateStatus(input:unknown){
  const user=await currentUser()
  if(!user?.admin) throw new Error("Admin session required")
  const args=z.object({
    source_table:z.enum(["user_profiles","guests"]),owner_id:z.uuid(),request_id:z.uuid(),
    previous_status:z.string().max(64),next_status:z.string().max(64)
  }).parse(input)
  const {data,error}=await createServiceClient().rpc("solar_set_status",{...args,actor_id:user.id})
  if(error) throw new Error("Status update failed")
  return data===true
}
