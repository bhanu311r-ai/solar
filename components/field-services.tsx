"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { Pause, Play, ArrowUpRight, Check } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"
import { Button } from "@/components/ui/button"
import type { Service } from "@/lib/installation"
import mounting from "@/public/field/mounting.png"
import crew from "@/public/field/crew.png"
import sunset from "@/public/field/sunset.png"
import array from "@/public/field/array.png"
import styles from "./field-services.module.css"

const photos = [
  [mounting, "Two installers carrying a module across the roof", "Positioning the panels"],
  [crew, "Installers working at the back of a solar module", "Behind the panels"],
  [sunset, "Workers beside the rooftop array in evening light", "On the roof at sunset"],
  [array, "Parallel rows of solar panels on an industrial roof", ""],
] as const

const services = [
  {
    label: "Installation", quote: "Every roof has its own rhythm. We start with the way you use power.",
    details: ["Roof survey, shade assessment and system sizing", "Panel mounting, inverter setup and wiring", "Output checks and a walkthrough of your system"],
  },
  {
    label: "AMC", quote: "The first day of power is just the beginning.",
    details: ["Scheduled panel cleaning and visual inspections", "Inverter checks and a review of energy output", "Service reports and recommendations for repairs"],
  },
]

export function FieldServices({choose}:{choose:(service:Service)=>void}) {
  const [index,setIndex]=useState(0)
  const [mode,setMode]=useState(0)
  const [api,setApi]=useState<CarouselApi>()
  const [playing,setPlaying]=useState(false)
  const [hover,setHover]=useState(false)

  useEffect(()=>{
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  },[])
  useEffect(()=>{
    if(!api) return
    const sync=()=>setIndex(api.selectedScrollSnap())
    const stop=()=>setPlaying(false)
    sync()
    api.on("select",sync).on("reInit",sync).on("pointerDown",stop)
    return ()=>{api.off("select",sync).off("reInit",sync).off("pointerDown",stop)}
  },[api])
  useEffect(()=>{
    if(!api || !playing || hover) return
    const timer=setInterval(()=>api.scrollNext(),4000)
    return ()=>clearInterval(timer)
  },[api,playing,hover])
  const service=services[mode]
  return <section id="services" aria-labelledby="field-title" className={styles.section}>
    <div className="wrap blockspace grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]">
      <div>
        <small>Our services</small>
        <h2 id="field-title">Installation <em>&amp; AMC</em></h2>
        <div className="inline-flex rounded-full border bg-white p-1">
          {services.map(({label},i)=><button key={label} type="button" aria-pressed={i===mode}
            onClick={()=>{setMode(i);api?.scrollTo(2*i)}} className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold aria-pressed:bg-[#092e33] aria-pressed:text-white">{label}</button>)}
        </div>
        <div aria-live="polite">
          <h3 className="mt-7 text-2xl">{mode?"Annual Maintenance Contract":"Solar installation"}</h3>
          <blockquote className="my-4 max-w-md font-serif text-xl italic text-emerald-800">“{service.quote}”</blockquote>
          <ul className="mb-7 space-y-3 text-sm">
            {service.details.map(line=><li key={line} className="flex items-center gap-3">
              <Check className="size-5 shrink-0 rounded-full bg-emerald-100 p-1 text-emerald-900"/>{line}
            </li>)}
          </ul>
        </div>
        <Button asChild className="h-12 rounded-full px-6"><a href="#plan" onClick={()=>choose(mode?"Solar AMC":"Industrial solar")}>
          {mode?"Request an AMC quote":"Get an installation quote"}<ArrowUpRight/>
        </a></Button>
      </div>
      <div className="min-w-0">
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <defs>
            <filter id="field-detail" colorInterpolationFilters="sRGB">
              <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 16 -1 0 -1 0" divisor="12" preserveAlpha="true"/>
            </filter>
          </defs>
        </svg>
        <Carousel opts={{loop:true,align:"center"}} setApi={setApi}
          aria-label="Solar project photos" className={styles.gallery}
          onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
          onFocusCapture={event=>{if(event.target.matches(":focus-visible")) setPlaying(false)}}
          onKeyDownCapture={()=>setPlaying(false)}>
          <CarouselContent className="ml-0 py-10">
            {photos.map(([src,alt],i)=><CarouselItem key={src.src} className="basis-[76%] pl-0"
              aria-label={String(i+1)+" of "+photos.length}>
              <div className={styles.frame} data-layer={(i-index+photos.length)%photos.length}>
                <div className={styles.window} data-photo={i}>
                  <Image src={src} alt={alt} draggable={false} placeholder="blur" quality={90}
                    sizes={i<2?"1200px":"(max-width: 768px) 80vw, 640px"}/>
                </div>
              </div>
            </CarouselItem>)}
          </CarouselContent>
          <div className="flex items-center justify-center gap-2">
            <CarouselPrevious className="static size-11 translate-y-0" onClick={()=>{setPlaying(false);api?.scrollPrev()}}/>
            {photos.map(([src,alt,caption],i)=><button key={src.src} type="button" aria-label={caption || alt}
              aria-current={index===i?"true":undefined} className="grid h-11 w-6 cursor-pointer place-items-center"
              onClick={()=>{setPlaying(false);api?.scrollTo(i)}}>
              <span className={index===i?"h-2 w-6 rounded-full bg-emerald-800":"size-2 rounded-full bg-emerald-900/30"}/>
            </button>)}
            <CarouselNext className="static size-11 translate-y-0" onClick={()=>{setPlaying(false);api?.scrollNext()}}/>
            <Button variant="ghost" size="icon" className="size-11" aria-label={playing?"Pause slideshow":"Play slideshow"}
              onClick={()=>setPlaying(value=>!value)}>{playing?<Pause/>:<Play/>}</Button>
          </div>
          <div className="mt-3 min-h-5 text-center text-sm font-medium" aria-live={playing?"off":"polite"}>
            {photos[index][2]}
          </div>
        </Carousel>
      </div>
    </div>
  </section>
}

