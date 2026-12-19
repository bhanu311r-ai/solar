"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export function LiveUpdates({userId,admin=false}:{userId:string;admin?:boolean}) {
  const router=useRouter()
  const [live,setLive]=useState(false)
  useEffect(()=>{
    const source=new EventSource("/api/updates?panel="+(admin?"admin":"user"))
    let timer:ReturnType<typeof setTimeout>
    function refresh(){
      clearTimeout(timer)
      timer=setTimeout(()=>router.refresh(),200)
    }
    source.onmessage=event=>{
      if(event.data==="ready") setLive(true)
      refresh()
    }
    source.onerror=()=>{
      setLive(false)
      if(source.readyState===EventSource.CLOSED) refresh()
    }
    function restore(event:PageTransitionEvent){
      if(event.persisted) refresh()
    }
    window.addEventListener("pageshow",restore)
    window.addEventListener("focus",refresh)
    return ()=>{
      window.removeEventListener("pageshow",restore)
      source.close()
      clearTimeout(timer)
      window.removeEventListener("focus",refresh)
    }
  },[userId,admin,router])
  useEffect(()=>{
    if(live) return
    const interval=setInterval(()=>router.refresh(),30000)
    return ()=>clearInterval(interval)
  },[live,router])
  return <span className="flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground" role="status">
    <span className={live?"size-2 rounded-full bg-emerald-600":"size-2 rounded-full bg-amber-500"}/>
    {live?"Live":"Syncing"}
  </span>
}
