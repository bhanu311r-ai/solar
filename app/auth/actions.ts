"use server"

import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { z } from "zod"
import { createServiceClient } from "@/lib/supabase/service"
import { deviceDetails } from "@/lib/tracking/device"
import { digest, endSession, startSession } from "@/lib/auth/session"
import { hashPassword, verifyPassword } from "@/lib/auth/password.mjs"
import { fieldErrors, loginSchema, signupSchema, type AuthErrors } from "./validation"

function invalid(errors:AuthErrors) {
  return {status:"invalid",errors} as const
}

export async function customerAuth(input:unknown){
  const request=z.object({mode:z.enum(["signup","login","admin"]),values:z.unknown()}).safeParse(input)
  if(!request.success) return "Choose a sign-in option and try again."
  const signup=request.data.mode==="signup"
  const admin=request.data.mode==="admin"
  const parsed=(signup ? signupSchema : loginSchema).safeParse(request.data.values)
  if(!parsed.success){
    const errors=fieldErrors(parsed.error)
    return Object.keys(errors).length ? invalid(errors) : "Check your details and try again."
  }
  const {email,password,phone}=parsed.data
  try {
    const db=createServiceClient()
    const device=deviceDetails(await headers())
    const limit=await db.rpc("solar_attempt",{bucket_key:digest(email)})
    if(limit.error) throw limit.error
    if(!limit.data) return "Too many attempts. Please try again in 10 minutes."
    let id:string
    if(signup){
      const {data,error}=await db.rpc("solar_register",{
        login_email:email,mobile:phone,password_digest:await hashPassword(password),device
      })
      if(error) throw error
      if(data.email || data.phone) return invalid({
        email:data.email ? "This email is already registered. Try signing in." : undefined,
        phone:data.phone ? "This mobile number is already registered." : undefined
      })
      id=data.id
    } else {
      const account=await db.from(admin?"admin_users":"user_profiles").select("id,password_hash").eq("email",email).maybeSingle()
      if(account.error) throw account.error
      const match=await verifyPassword(password,account.data?.password_hash)
      if(!match || !account.data) return admin ? "Incorrect admin email or password." : "Incorrect email or password. First time here? Sign up first."
      id=account.data.id
      const time=new Date().toISOString()
      let update=db.from(admin?"admin_users":"user_profiles")
        .update({...device,last_login_at:time,last_seen_at:time}).eq("id",id)
      if(admin) update=update.eq("active",true)
      const result=await update.select("id").maybeSingle()
      if(result.error) throw result.error
      if(!result.data) return admin ? "An active administrator account is required." : "Profile unavailable."
    }
    await startSession(id,admin)
    return {status:"success",path:admin?"/admin":"/user"} as const
  } catch(error) {
    console.error("Account operation failed",error instanceof Object && "code" in error ? error.code : "session")
    return "We couldn’t complete your request. Please try again later."
  }
}

export async function signOut(){
  try { await endSession() } catch { return "Could not sign out. Please retry." }
  redirect("/?access=signed-out")
}
