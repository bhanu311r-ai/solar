"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SolarScene({ children, factory = false }: { children: React.ReactNode; factory?: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const phase = useRef(factory ? 3.5 : 0.25)

  useEffect(() => {
    const el = stage.current!
    const layers = Array.from(el.querySelectorAll("canvas"), c => c.getContext("2d")!)
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    let width = 0, height = 0, frame = 0, last = 0
    let x = 0, y = 0, targetX = 0, targetY = 0, visible = false

    function draw(time: number) {
      frame = 0
      if (paused || reduced.matches || !visible || document.hidden || width <= 0 || height <= 0 || !Number.isFinite(time)) return
      const dt = Math.max(0, Math.min(50, time - last))
      last = time
      phase.current += dt * Math.PI * 2 / (factory ? 17000 : 14500)
      const ease = 1 - Math.exp(-dt / 180)
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      const roll = -0.13 + x * 0.12
      const tilt = (factory ? 0.42 : 0.59) + y * 0.13
      const radius = width * 0.455
      // Project a tilted circular path onto two planes, split at the building.
      function point(angle: number) {
        const u = Math.cos(angle) * radius
        const v = Math.sin(angle) * radius * Math.sin(tilt)
        const z = Math.sin(angle) * radius * Math.cos(tilt)
        const scale = 1 / (1 - z / (width * 2.8))
        return {
          px: width / 2 + (u * Math.cos(roll) - v * Math.sin(roll)) * scale,
          py: height * 0.51 + (u * Math.sin(roll) + v * Math.cos(roll)) * scale,
          ctx: layers[z > 0 ? 1 : 0], scale
        }
      }
      for (const ctx of layers) ctx.clearRect(0, 0, width, height)
      for (let i = 0; i < 2; i++) {
        const ctx = layers[1-i]
        ctx.beginPath()
        for (let j = 0; j <= 80; j++) {
          const p = point(Math.PI * (i + j / 80))
          ctx.lineTo(p.px,p.py)
        }
        ctx.strokeStyle = "rgba(255,255,255,.68)"
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
      for (let j = 38; j > 0; j--) {
        const {ctx,px,py} = point(phase.current - j * 0.014)
        ctx.fillStyle = "rgba(255,196,59," + (1-j/39) + ")"
        ctx.beginPath()
        ctx.arc(px,py,width * 0.005 * (1-j/44),0,Math.PI*2)
        ctx.fill()
      }
      const {ctx,px,py,scale} = point(phase.current)
      const r = width * 0.022 * scale
      if (![px, py, r].every(Number.isFinite) || r <= 0) {
        phase.current = factory ? 3.5 : 0.25
        x = y = 0
        reset()
        resume()
        return
      }
      const light = ctx.createRadialGradient(px-r*.35,py-r*.4,0,px,py,r)
      light.addColorStop(0,"#fffef0")
      light.addColorStop(.55,"#ffdb5a")
      light.addColorStop(1,"#ff9317")
      ctx.save()
      ctx.shadowColor = "#ffb21e"
      ctx.shadowBlur = r * 1.8
      ctx.fillStyle = light
      ctx.beginPath()
      ctx.arc(px,py,r,0,2*Math.PI)
      ctx.fill()
      ctx.restore()
      el.style.setProperty("--shadow-x", (width/2-px)*0.035+"px")
      frame = requestAnimationFrame(draw)
    }
    function resume() {
      cancelAnimationFrame(frame)
      if (reduced.matches) {
        layers.forEach(c=>c.clearRect(0,0,width,height))
        el.style.removeProperty("--shadow-x")
      } else if (!paused && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const resize = new ResizeObserver(() => {
      width = el.clientWidth
      height = el.clientHeight
      const ratio = Math.min(2, devicePixelRatio)
      for (const ctx of layers) {
        if (ctx.canvas.width !== Math.floor(width * ratio)) ctx.canvas.width = width * ratio
        if (ctx.canvas.height !== Math.floor(height * ratio)) ctx.canvas.height = height * ratio
        ctx.setTransform(ratio,0,0,ratio,0,0)
      }
      resume()
    })
    const viewport = new IntersectionObserver(([entry])=>{visible = entry.isIntersecting; resume()})
    function move(event: PointerEvent) {
      const rect = el.getBoundingClientRect()
      // Pointer events can precede the first ResizeObserver measurement.
      if (rect.width <= 0 || rect.height <= 0) return reset()
      const nx = 2 * (event.clientX - rect.left) / rect.width - 1
      const ny = 2 * (event.clientY - rect.top) / rect.height - 1
      if (!Number.isFinite(nx) || !Number.isFinite(ny)) return reset()
      targetX = Math.max(-1, Math.min(1, nx))
      targetY = Math.max(-1, Math.min(1, ny))
    }
    function reset() { targetX = targetY = 0 }
    resize.observe(el)
    viewport.observe(el)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", reset)
    document.addEventListener("visibilitychange",resume)
    reduced.addEventListener("change",resume)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      viewport.disconnect()
      el.removeEventListener("pointermove",move)
      el.removeEventListener("pointerleave",reset)
      document.removeEventListener("visibilitychange",resume)
      reduced.removeEventListener("change",resume)
    }
  }, [factory,paused])

  return <div ref={stage} className={factory ? "scene factory-scene" : "scene"}>
    <canvas aria-hidden="true"/>
    {children}
    <canvas aria-hidden="true"/>
    <Button variant="outline" size="icon" className="absolute right-3 bottom-3 z-10 rounded-full bg-white/90 motion-reduce:hidden"
      aria-label={(paused ? "Play" : "Pause") + (factory ? " factory animation" : " home animation")}
      onClick={()=>setPaused(v=>!v)}>{paused ? <Play/> : <Pause/>}</Button>
  </div>
}

