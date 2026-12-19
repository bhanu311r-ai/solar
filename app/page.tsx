"use client"

import { FieldServices } from "@/components/field-services"
import { Sunrise } from "@/components/sunrise"

import { toast } from "sonner"
import { useEffect, useState } from "react"
import { ArrowUpRight, ArrowRight, Sun, PanelsTopLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

import { SiteFooter } from "@/components/site-footer"
import { Navbar } from "@/components/navbar"
import { SolarSolutions } from "@/components/solar-solutions"
import { InstallationForm } from "@/components/installation-form"
import type { Service } from "@/lib/installation"
import { CustomerAccess, Requirements } from "@/components/customer-sections"
import { SolarFaq } from "@/components/solar-faq"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"

export default function Home() {
  useEffect(()=>{
    const url=new URL(window.location.href)
    const reason=url.searchParams.get("access")
    if (!reason) return
    url.searchParams.delete("access")
    window.history.replaceState(window.history.state,"",url)
    const options={id:"dashboard-access",duration:6000}
    if(reason==="expired") toast.info("Your session has ended. Please sign in again.",options)
    if(reason==="signed-out") toast.success("Signed out successfully.",options)
    if(reason==="login") toast.info("Log in to open your dashboard.",options)
    if(reason==="admin-login") toast.info("Please log in with your admin account.",options)
    if(reason==="forbidden") toast.error("An active admin account is required.",options)
    if(reason==="unavailable") toast.warning("Sign-in is unavailable", {...options,description:"Please try again later."})
  },[])
  const [reference,setReference] = useState("")
  const [units,setUnits] = useState(360)
  const size = (units / 120).toFixed(1)
  const [selection,setSelection] = useState<{service:Service}>({service:"Home solar"})
  function choose(service:Service) { setSelection({service}) }
  return <>
    <Navbar/>
    <main>
      <section id="home">
        <div className="wrap grid items-center lg:grid-cols-[46%_54%]">
          <div className="hero-copy pt-12 lg:py-20">
            <span className="tag"><Sun size={17}/> Rooftop solar</span>
            <h1>Power your<br className="hidden lg:block"/> home<br className="lg:hidden"/> with<br className="hidden lg:block"/> <em>sunshine.</em></h1>
            <p className="max-w-md text-lg">Find the right rooftop solar system for your home or business.</p>
            <div className="hero-actions mt-8 flex flex-wrap items-center gap-6">
              <Button asChild><a href="#calculator">Size my system <ArrowUpRight size={19}/></a></Button>
              <a className="inline-flex items-center gap-2 font-semibold" href="#industrial">Solutions <ArrowRight size={17}/></a>
            </div>
          </div>
          <Sunrise/>
        </div>
      </section>
      <SolarSolutions choose={choose}/>
      <section className="wrap blockspace grid items-center gap-8 md:grid-cols-2" id="calculator">
        <div><small>Home solar calculator</small><h2>What size do you need?</h2>
          <Label id="usage-label">Monthly usage: {units} kWh</Label>
          <Slider aria-labelledby="usage-label" className="my-2 h-11" min={60} max={1800} step={30} value={[units]} onValueChange={([value])=>setUnits(value)}/>
          <p>Assumes 120 kWh per installed kW each month. Actual output depends on shade, location and roof angle.</p>
        </div>
        <article><PanelsTopLeft className="tile"/><h3>Estimated system size</h3>
          <output className="my-5 block text-5xl font-bold">{size} kW</output>
          <Button asChild><a href="#plan" onClick={()=>choose("Home solar")}>Request installation <ArrowRight size={18}/></a></Button>
        </article>
      </section>
      <FieldServices choose={choose}/>
      <Requirements/>
      <InstallationForm onSaved={setReference} selection={selection} units={units}/>
      <SolarFaq/>
      <CustomerAccess reference={reference}/>
    </main>
    <SiteFooter/>
  </>
}

