import { useEffect, useRef, useState } from "react"
import { LocateFixed, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { locateSite, type SiteLocation } from "@/lib/tracking/location"

export function SiteLocationPicker({onChange,disabled}:{onChange:(value?:SiteLocation)=>void; disabled:boolean}) {
  const [point,setPoint]=useState<SiteLocation>()
  const [message,setMessage]=useState("")
  const [pending,setPending]=useState(false)
  const attempt=useRef(0)
  useEffect(()=>()=>{attempt.current++},[])
  useEffect(()=>{ if(disabled){ attempt.current++; setPending(false) } },[disabled])
  async function locate() {
    const current=++attempt.current
    setPending(true)
    setMessage("")
    try {
      const result=await locateSite()
      if (current!==attempt.current) return
      setPoint(result)
      onChange(result)
    } catch {
      if (current===attempt.current) setMessage("Location unavailable. You can still submit your address.")
    } finally {
      if (current===attempt.current) setPending(false)
    }
  }
  function clear(){
    attempt.current++
    setPoint(undefined)
    setPending(false)
    onChange(undefined)
  }
  return <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/50 p-4 sm:col-span-2">
    <strong className="text-sm">Site location (optional)</strong>
    <p className="mt-1 text-sm">Only share if you’re at the installation site. Your current coordinates and accuracy will be saved with this request.</p>
    <Button type="button" variant="outline" disabled={disabled} className="mt-3 min-h-11 w-full bg-white"
      onClick={point || pending ? clear : locate}>
      {pending ? <LoaderCircle className="animate-spin"/> : <LocateFixed/>}
      {pending ? "Cancel location lookup" : point ? "Remove location" : "Use my current location"}
    </Button>
    <p role="status" className="text-sm">{point ? "Location attached. Reported accuracy: ±"+Math.ceil(point.location_accuracy)+" m." : message}</p>
  </div>
}
