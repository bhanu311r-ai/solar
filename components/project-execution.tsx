"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { Expand, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const photos = [
  "Mounting rails on a metal roof",
  "Solar panels on an industrial roof",
  "Rooftop arrays viewed from above",
  "Cable routing beneath the panels",
  "Rooftop inverter and conduit",
  "Maintenance walkway between arrays",
  "Solar installation above the city",
  "Electrical equipment under a canopy",
  "Rooftop mast and cabling",
  "Access path across the solar roof",
  "Solar arrays across factory roofs",
]

export function ProjectExecution() {
  const [api, setApi] = useState<CarouselApi>()
  const [paused, setPaused] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true)
  }, [])

  useEffect(() => {
    if (!api) return
    const down = () => setDragging(true)
    const up = () => setDragging(false)
    api.on("pointerDown", down).on("pointerUp", up)
    return () => { api.off("pointerDown", down).off("pointerUp", up) }
  }, [api])

  useEffect(() => {
    if (!api || paused || viewing || dragging) return
    const timer = window.setInterval(() => {
      if (!document.hidden) api.scrollNext()
    }, 3500)
    return () => window.clearInterval(timer)
  }, [api, paused, viewing, dragging])

  return (
    <section id="execution" aria-labelledby="execution-title" className="bg-[#062633] text-white">
      <div className="wrap blockspace">
        <Carousel setApi={setApi} opts={{ align: "start", loop: true, duration: 35 }} aria-label="Project photographs">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-emerald-200">H S Power Systems · {photos.length} photos</p>
              <h2 id="execution-title" className="text-white">Project Execution</h2>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="size-11 rounded-full border-white/40 bg-transparent text-white hover:bg-white hover:text-teal-950"
                aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(!paused)}>
                {paused ? <Play/> : <Pause/>}
              </Button>
              <CarouselPrevious className="static size-11 translate-y-0 border-white/40 bg-transparent text-white hover:bg-white hover:text-teal-950"/>
              <CarouselNext className="static size-11 translate-y-0 border-white/40 bg-transparent text-white hover:bg-white hover:text-teal-950"/>
            </div>
          </div>
          <CarouselContent>
            {photos.map((caption, index) => {
              const src = `/projects/${index + 1}.jpg`
              return (
                <CarouselItem key={src} className="basis-[92%] sm:basis-1/2 lg:basis-1/3">
                  <Dialog onOpenChange={setViewing}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" aria-label={`Enlarge photo ${index + 1}: ${caption}`}
                        className="group relative aspect-[4/3] h-auto w-full overflow-hidden rounded-2xl bg-slate-800 p-0">
                        <Image src={src} alt={caption} fill sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 92vw"
                          className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"/>
                        <span className="absolute right-3 top-3 rounded-full bg-black/60 p-3 text-white"><Expand/></span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent aria-describedby={undefined} className="project-viewer">
                      <DialogTitle><span>{index + 1} / {photos.length}</span>{caption}</DialogTitle>
                      <div className="relative min-h-0">
                        <Image src={src} alt={caption} fill unoptimized className="object-scale-down"/>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <div className="mt-4 flex gap-3 text-sm font-medium">
                    <span className="text-emerald-200">{String(index + 1).padStart(2,"0")}</span>
                    {caption}
                  </div>
                </CarouselItem>
              )
            })}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  )
}
