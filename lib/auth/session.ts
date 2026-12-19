import "server-only"
import { cookies } from "next/headers"
import { createHash, randomBytes } from "node:crypto"
import { createServiceClient } from "@/lib/supabase/service"
import { cookieOptions, sessionCookie, sessionSeconds, validToken } from "./cookie"

export const digest=(value:string)=>createHash("sha256").update(value).digest("hex")

export async function currentUser(){
  const token=(await cookies()).get(sessionCookie)?.value
  return verifySession(token)
}

export async function verifySession(token?:string){
  if(!validToken(token)) return null
  const {data,error}=await createServiceClient().rpc("solar_session_user",{session_key:digest(token)})
  if(error) throw new Error("Session lookup failed")
  if(!data) return null
  if(typeof data.id!=="string" || !data.id || typeof data.email!=="string" || typeof data.admin!=="boolean")
    throw new Error("Invalid session response")
  return {id:data.id as string,email:data.email as string,admin:data.admin as boolean}
}

async function revoke(token?:string){
  if(!validToken(token)) return
  const {error}=await createServiceClient().from("solar_sessions").delete().eq("token_hash",digest(token))
  if(error) throw new Error("Session revocation failed")
}

export async function startSession(id:string,admin:boolean){
  const jar=await cookies()
  const previous=jar.get(sessionCookie)?.value
  const token=randomBytes(32).toString("hex")
  const expires=new Date(Date.now()+sessionSeconds*1000)
  const {error}=await createServiceClient().from("solar_sessions").insert({
    token_hash:digest(token),user_id:admin?null:id,admin_id:admin?id:null,expires_at:expires.toISOString()
  })
  if(error) throw new Error("Session creation failed")
  try {
    await revoke(previous)
    jar.set(sessionCookie,token,{...cookieOptions,expires,maxAge:sessionSeconds})
  } catch(error) {
    await revoke(token)
    throw error
  }
}

export async function endSession(){
  const jar=await cookies()
  await revoke(jar.get(sessionCookie)?.value)
  jar.set(sessionCookie,"",{...cookieOptions,maxAge:0,expires:new Date(0)})
}
