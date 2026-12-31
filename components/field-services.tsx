"use client"

import { useState } from "react"
import { ArrowUpRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Service } from "@/lib/installation"
import styles from "./field-services.module.css"

const services = [
  {
    label: "Installation", quote: "Solar EPC and turnkey project execution",
    details: ["Project planning and documentation", "Construction and electrical safety compliance", "Production testing and commissioning checks"],
  },
  {
    label: "AMC", quote: "Operation and maintenance services",
    details: ["Lifecycle maintenance support", "Performance monitoring", "Coordination across multiple sites"],
  },
]

export function FieldServices({choose}:{choose:(service:Service)=>void}) {
  const [mode,setMode]=useState(0)
  const service=services[mode]
  return <section id="services" aria-labelledby="field-title" className={styles.section}>
    <div className="wrap blockspace grid items-start gap-8 lg:grid-cols-2">
      <div>
        <small>Our services</small>
        <h2 id="field-title">Installation <em>&amp; AMC</em></h2>
        <div className="inline-flex rounded-full border bg-white p-1">
          {services.map(({label},i)=><button key={label} type="button" aria-pressed={i===mode}
            onClick={()=>setMode(i)} className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold aria-pressed:bg-[#092e33] aria-pressed:text-white">{label}</button>)}
        </div>
      </div>
      <div>
        <div aria-live="polite">
          <h3 className="text-2xl">{mode?"Annual Maintenance Contract":"Solar installation"}</h3>
          <p className="my-4 text-lg">{service.quote}</p>
          <ul className="mb-7 space-y-3 text-sm">
            {service.details.map(line=><li key={line} className="flex items-center gap-3">
              <Check className="size-5 shrink-0 rounded-full bg-emerald-100 p-1 text-emerald-900"/>{line}
            </li>)}
          </ul>
        </div>
        <Button asChild className="h-12 rounded-full px-6"><a href="#plan" onClick={()=>choose(mode?"Solar AMC":"Installation and commissioning")}>
          {mode?"Request an AMC quote":"Get an installation quote"}<ArrowUpRight/>
        </a></Button>
      </div>
    </div>
  </section>
}
