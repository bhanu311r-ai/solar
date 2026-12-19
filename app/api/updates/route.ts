import { sessionCookie } from "@/lib/auth/cookie"
import { cookies } from "next/headers"
import { verifySession } from "@/lib/auth/session"
import { createServiceClient } from "@/lib/supabase/service"

export const dynamic="force-dynamic"

// Forward refresh signals only. Profile and request data stay behind session checks.
export async function GET(request:Request) {
  const token=(await cookies()).get(sessionCookie)?.value
  const user=await verifySession(token)
  if(!user) return new Response(null,{status:401})
  const panel=new URL(request.url).searchParams.get("panel")
  if(panel!=="user" && panel!=="admin") return new Response(null,{status:400})
  const admin=panel==="admin"
  if(admin !== user.admin) return new Response(null,{status:403})
  const db=createServiceClient()
  const channel=db.channel("requests-"+crypto.randomUUID())
  const encoder=new TextEncoder()
  let close:()=>void
  let cancelled=false
  const stream=new ReadableStream({
    start(controller){
      let active=true
      const send=(data:string)=>{if(active) controller.enqueue(encoder.encode(data+"\n\n"))}
      async function checkedSend(message:string){
        try {
          const session=await verifySession(token)
          if(!session || session.id!==user?.id || session.admin!==admin) return close()
          send(message)
        } catch {close()}
      }
      const refresh=()=>void checkedSend("data: refresh")
      const timer=setInterval(()=>void checkedSend(": heartbeat"),15000)
      // Reconnect periodically so revoked and expired sessions stop receiving events.
      const timeout=setTimeout(()=>close(),60000)
      close=()=>{
        if(!active) return
        active=false
        clearTimeout(timeout)
        clearInterval(timer)
        request.signal.removeEventListener("abort",close)
        void db.removeChannel(channel)
        if(!cancelled) controller.close()
      }
      request.signal.addEventListener("abort",close,{once:true})
      channel.on("postgres_changes",{schema:"public",table:"user_profiles",event:"UPDATE",
        ...(admin?{}:{filter:"id=eq."+user.id})},refresh)
      if(admin){
        channel.on("postgres_changes",{schema:"public",table:"user_profiles",event:"INSERT"},refresh)
          .on("postgres_changes",{schema:"public",table:"guests",event:"*"},refresh)
          .on("postgres_changes",{schema:"public",table:"admin_users",event:"*",filter:"id=eq."+user.id},refresh)
      }
      channel.subscribe(status=>{
        if(status==="SUBSCRIBED") void checkedSend("data: ready")
        else if(status==="CHANNEL_ERROR" || status==="TIMED_OUT") close()
      })
    },
    cancel(){cancelled=true;close()}
  })
  return new Response(stream,{headers:{"Content-Type":"text/event-stream","Cache-Control":"private, no-store","X-Accel-Buffering":"no"}})
}
