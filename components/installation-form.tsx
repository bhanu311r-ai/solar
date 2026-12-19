"use client"

import { toast } from "sonner"

import { SiteLocationPicker } from "./site-location"
import type { SiteLocation } from "@/lib/tracking/location"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, CheckCircle2, Download, LoaderCircle, Mail, MapPin, Phone, UserRound } from "lucide-react"
import { submitInstallation } from "@/app/submit-installation"
import { installationSchema, services, type Installation, type Service } from "@/lib/installation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const contacts = [
  {name:"name",label:"Full name",type:"text",auto:"name",icon:UserRound,placeholder:"Your full name"},
  {name:"phone",label:"Mobile number",type:"tel",auto:"tel",icon:Phone,placeholder:"+91 98765 43210"},
  {name:"email",label:"Email address",type:"email",auto:"email",icon:Mail,placeholder:"you@example.com"},
  {name:"city",label:"Installation city",type:"text",auto:"address-level2",icon:MapPin,placeholder:"City or town"},
] as const

export function InstallationForm({selection,units,onSaved,account}:{account?:{id:string;email:string;name:string;phone:string};selection:{service:Service};units:number;onSaved:(id:string)=>void}) {
  const [location,setLocation] = useState<SiteLocation>()
  const [local,setLocal]=useState(false)
  const [receipt,setReceipt] = useState("")
  const form = useForm<Installation>({
    resolver:zodResolver(installationSchema),
    mode:"onTouched",
    defaultValues:{name:account?.name ?? "",phone:account?.phone ?? "",email:account?.email ?? "",city:"",address:"",service:selection.service,notes:""}
  })
  const {isSubmitting,errors} = form.formState
  const service = form.watch("service")
  const amc = service === "Solar AMC"
  const summary = amc ? "Share your system size, installation date and any changes in output. We’ll use these details to plan your maintenance quote." : account && service === "Home solar" ? "Include your monthly electricity use if you know it." : service === "Home solar"
    ? "Estimated size of "+(units/120).toFixed(1)+" kW based on "+units+" kWh per month. Adjust usage in the calculator above."
    : service === "Battery backup" ? "Tell us which appliances need backup and for how many hours."
    : "Include your operating hours and typical monthly electricity use if you know them."
  useEffect(()=>{
    form.setValue("service",selection.service)
    setReceipt("")
  },[selection,form])

  async function submit(values:Installation) {
    try {
      const result = await submitInstallation({...values,location,units:values.service==="Home solar" && !account?units:undefined},account?.id)
      if (!result.id) {
        toast.error("Submission failed",{description:result.error})
        form.setError("root",{message:result.error})
        return
      }
      if ("local" in result) {
        toast.info("Saved locally for testing",{description:"No follow-up has been scheduled."})
      } else {
        toast.success(account ? "Service request submitted" : "Enquiry submitted successfully", {
          description:"We’ll contact you within 24 hours."
        })
      }
      setLocal("local" in result)
      setLocation(undefined)
      setReceipt(result.id)
      onSaved(result.id)
      form.reset({...form.formState.defaultValues,service:values.service})
    } catch {
      toast.error("Could not confirm submission. Check your connection.")
      form.setError("root",{message:"Could not confirm submission. Check your connection."})
    }
  }
  const download = [form.watch("name"),form.watch("address"),form.watch("city"),service,summary,form.watch("notes")].join("\n")
  return <section data-account={account ? "true" : undefined} id="plan" className="bg-emerald-50">
    <div className="wrap blockspace grid items-start gap-9 lg:grid-cols-[2fr_3fr]">
      <div className="lg:pt-7">
        {account ? <>
          <small>Service request</small>
          <h2>Request a <em>time slot</em></h2>
          <p className="max-w-sm">Choose a service and include your preferred date and time in your message. We’ll contact you within 24 hours to confirm availability.</p>
        </> : <>
          <small>Contact us</small>
          <h2>Any questions? <em>Reach out.</em></h2>
          <p className="max-w-sm">Ask us about solar installation, pricing or maintenance. Leave your contact details and a message, and we’ll get back to you <strong>within 24 hours</strong>.</p>
        </>}
        {!receipt && <div className="mt-7 border-l-2 border-emerald-600 pl-4">
          <strong>{service}</strong><p className="mt-1 max-w-sm text-sm">{summary}</p>
          <Button asChild variant="link" className="mt-2 px-0">
            <a href={"data:text/plain;charset=utf-8,"+encodeURIComponent(download)} download="sunfold-plan.txt"><Download/>Download plan</a>
          </Button>
        </div>}
      </div>
      <Card className="rounded-3xl border-emerald-950/10 bg-white p-6 shadow-lg shadow-emerald-950/5 sm:p-9">
        {receipt ? <div role="status" className="space-y-4">
          <CheckCircle2 className="size-12 text-primary"/>
          <h3>Request saved</h3>
          <p>{local ? "Saved locally for testing. No follow-up has been scheduled." : "We’ll contact you by phone or email within 24 hours. Save your reference number for the call."}</p>
          <p className="break-all">Reference number<br/>{receipt}</p>
          <Button onClick={()=>setReceipt("")}>Start another request</Button>
        </div> : <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(submit,()=>{toast.error("Please check the highlighted fields.")})} className="grid gap-5 sm:grid-cols-2">
            <h3 className="m-0 sm:col-span-2">Contact details</h3>
            {contacts.map(({name,label,type,auto,icon:Icon,placeholder})=>
              <FormField key={name} control={form.control} name={name} render={({field})=>
                <FormItem className="min-w-0">
                  <FormLabel>{label}</FormLabel>
                  <div className="relative">
                    <Icon aria-hidden className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"/>
                    <FormControl><Input {...field} type={type} autoComplete={auto} placeholder={placeholder}
                      disabled={isSubmitting} aria-required className="h-11 rounded-xl pl-10 aria-invalid:border-red-500"/></FormControl>
                  </div>
                  <FormMessage role="alert"/>
                </FormItem>}/>)}
            <FormField control={form.control} name="address" render={({field})=>
              <FormItem className="sm:col-span-2">
                <FormLabel>Installation address</FormLabel>
                <FormControl><Input {...field} autoComplete="street-address" placeholder="House number and street"
                  disabled={isSubmitting} aria-required className="h-11 rounded-xl aria-invalid:border-red-500"/></FormControl>
                <FormMessage role="alert"/>
              </FormItem>}/>
            <SiteLocationPicker disabled={isSubmitting} onChange={setLocation}/>
            <FormField control={form.control} name="service" render={({field})=>
              <FormItem className="sm:col-span-2">
                <FormLabel>Service type</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                  <FormControl><SelectTrigger ref={field.ref} onBlur={field.onBlur} className="h-11 rounded-xl"><SelectValue/></SelectTrigger></FormControl>
                  <SelectContent className="bg-white">{services.map(item=><SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                </Select>
                <FormMessage role="alert"/>
              </FormItem>}/>
            <FormField control={form.control} name="notes" render={({field})=>
              <FormItem className="sm:col-span-2">
                <FormLabel>Your message (optional)</FormLabel>
                <FormControl><Textarea {...field} disabled={isSubmitting} className="min-h-24 rounded-xl" placeholder="Your question or preferred date and time"/></FormControl>
                <FormMessage role="alert"/>
              </FormItem>}/>
            <div className="space-y-3 sm:col-span-2">
              {errors.root && <p role="alert" className="text-sm text-red-700">{errors.root.message}</p>}
              <p className="text-sm">We save your contact, device and browser details with this request. Location sharing is optional.</p>
              <Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-xl">
                {isSubmitting ? <><LoaderCircle className="animate-spin"/>Saving request</> : <>{account ? "Submit request" : "Send enquiry"}<ArrowRight/></>}
              </Button>
            </div>
          </form>
        </Form>}
      </Card>
    </div>
  </section>
}
