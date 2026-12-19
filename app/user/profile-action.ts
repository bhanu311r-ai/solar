"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { currentUser } from "@/lib/auth/session"
import { createServiceClient } from "@/lib/supabase/service"
import { signupMobile } from "../auth/mobile"

const profile = z.object({
  name: z.string().trim().min(2,"Enter your full name.").max(100,"Use up to 100 characters."),
  phone: signupMobile,
})

export async function saveProfile(accountId:string, input:unknown) {
  const parsed=profile.safeParse(input)
  if(!parsed.success) return {fields:parsed.error.flatten().fieldErrors}
  const user=await currentUser()
  if(!user || user.admin || user.id!==accountId)
    return {error:"Your session changed. Sign in again to edit your profile."}

  const result=await createServiceClient().from("user_profiles")
    .update({full_name:parsed.data.name,phone:parsed.data.phone})
    .eq("id",user.id).select("id").single()
  if(result.error) return {error:"Could not save your profile. Please try again."}
  revalidatePath("/user")
  return {saved:true}
}
