import { createClient } from "@supabase/supabase-js"
import { emitKeypressEvents } from "node:readline"
import { hashPassword } from "../lib/auth/password.mjs"

// Trusted operator only. Never accept a password on the command line or print it.
function readSecret(prompt) {
  return new Promise((resolve,reject)=>{
    const input=process.stdin
    let value=""
    process.stdout.write(prompt)
    input.setRawMode(true)
    input.resume()
    function keypress(text,key) {
      if(key.name==="return" || key.name==="enter" || key.ctrl && key.name==="c"){
        input.off("keypress",keypress)
        input.setRawMode(false)
        input.pause()
        process.stdout.write("\n")
        if(key.ctrl) reject(new Error("Cancelled"))
        else resolve(value)
      } else if(key.name==="backspace") value=Array.from(value).slice(0,-1).join("")
      else if(!key.ctrl && !key.meta && text && !text.startsWith("\x1b")) value+=text
    }
    input.on("keypress",keypress)
  })
}

async function run(){
  const table=process.argv[3]==="admin" ? "admin_users" : "user_profiles"
  const email=process.argv[2]?.trim().toLowerCase()
  if(!email || !process.stdin.isTTY) throw new Error("Use an interactive terminal and supply the verified account email.")
  const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,
    {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
  const account=await db.from(table).select("id").eq("email",email).is("password_hash",null).maybeSingle()
  if(account.error || !account.data) throw new Error("No matching account awaiting setup.")
  emitKeypressEvents(process.stdin)
  const password=await readSecret("New password (hidden): ")
  if(password.length<12 || password.length>1024) throw new Error("Use 12–1024 characters.")
  if(password!==await readSecret("Repeat password (hidden): ")) throw new Error("Passwords did not match.")
  const result=await db.from(table).update({password_hash:await hashPassword(password)})
    .eq("id",account.data.id).is("password_hash",null).select("id").single()
  if(result.error) throw new Error("Password was not saved.")
  console.log("Password saved. Sign in with the normal login form.")
}
run().catch(error=>{ console.error(error.message); process.exitCode=1 })
