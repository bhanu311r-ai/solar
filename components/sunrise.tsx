"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { renderSolar } from "./solar-light"
import styles from "./sunrise.module.css"

const phases = ["Capture", "Power", "Illuminate"]

export function Sunrise() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const clock = useRef(1.7)
  const [phase,setPhase] = useState(0)
  const [paused,setPaused] = useState(false)
  const [reduced,setReduced] = useState(false)
  const [ready,setReady] = useState(false)
  const [seek,setSeek] = useState(0)

  useEffect(()=>{
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener("change",sync)
    return ()=>media.removeEventListener("change",sync)
  },[])

  useEffect(()=>{
    const el=canvas.current!
    const img=photo.current!
    const ctx=el.getContext("2d")
    if(!ctx) return
    let frame=0, last=0, visible=false, lastPhase=-1
    function draw(now:number) {
      if(!visible || document.hidden || !img.naturalWidth) return
      if(last && now-last<32) {
        frame=requestAnimationFrame(draw)
        return
      }
      if(last) clock.current=(clock.current+Math.min(80,now-last)/1000)%12
      last=now
      renderSolar(ctx!,img,clock.current)
      const next=clock.current<4 ? 0 : clock.current<6.6 ? 1 : 2
      if (lastPhase !== next) {
        if (lastPhase === -1) setReady(true)
        lastPhase = next
        setPhase(next)
      }
      if(!paused && !reduced) frame=requestAnimationFrame(draw)
    }
    function restart() {
      cancelAnimationFrame(frame)
      last=0
      frame=requestAnimationFrame(draw)
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      restart()
    })
    observer.observe(el)
    const resize = new ResizeObserver(([entry])=>{
      const pixels = Math.min(800, Math.round(entry.contentRect.width * Math.min(devicePixelRatio, 1.6)))
      if (!pixels || pixels === el.width) return
      el.width = el.height = pixels
      ctx.setTransform(pixels/800,0,0,pixels/800,0,0)
      restart()
    })
    resize.observe(el)
    img.addEventListener("load",restart)
    document.addEventListener("visibilitychange",restart)
    return ()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      img.removeEventListener("load",restart)
      document.removeEventListener("visibilitychange",restart)
    }
  },[paused,reduced,seek])

  return <div className={styles.stage}>
    <div className={styles.picture}>
      <Image ref={photo} src="/solar.webp" fill priority unoptimized
        alt="Solar panels collecting sunlight and powering a home after sunset"
        className={ready ? "opacity-0" : ""}/>
      <canvas width="800" height="800" ref={canvas} aria-hidden/>
    </div>
    {ready && <div className={styles.controls} role="group" aria-label="Solar animation">
      {phases.map((label,i)=><Button key={label} variant="ghost" size="sm"
        aria-pressed={phase===i} onClick={()=>{
          clock.current=[2.1,5.1,8][i]
          setSeek(n=>n+1)
        }}>{label}</Button>)}
      {!reduced && <Button variant="ghost" size="icon-sm" aria-label={paused?"Play animation":"Pause animation"}
        onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</Button>}
    </div>}
  </div>
}
