"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Check, LogOut, MapPin, MessageSquare, Plus, RefreshCw, Sun } from "lucide-react"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import { CompanyMark } from "@/components/company-mark"
import { Button } from "@/components/ui/button"
import { ProfileDialog } from "./profile-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { InstallationForm } from "@/components/installation-form"
import { signOut } from "@/app/auth/actions"
import { LiveUpdates } from "../live-updates"
import { stages, type SolarRequest } from "./requests"

type Account={id:string; email:string; name:string; phone:string}
const filters=["All requests","In progress","Completed","Cancelled"]
const initialService={service:"Home solar"} as const
const date=(value?:string|null)=>value && Number.isFinite(Date.parse(value))
  ? new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"}).format(new Date(value))+" IST" : "Not scheduled"
function label(status:string) {
  return stages.find(([id])=>id===status)?.[1] ?? (status==="cancelled"?"Cancelled":"Under review")
}
function matches(status:string,filter:number) {
  return filter===0 || (filter===1 ? !["completed","cancelled"].includes(status) : status===(filter===2?"completed":"cancelled"))
}

function Navigation({account,filter,select,list,currentId,onPick}:{
  account:Account
  filter:number
  select:(n:number)=>void
  list:SolarRequest[]
  currentId?:string
  onPick:(id:string)=>void
}) {
  const {setOpenMobile}=useSidebar()
  const [failure,setFailure]=useState("")
  return <Sidebar className="border-emerald-950/10">
    <SidebarHeader className="p-5">
      <a href="/" aria-label="H S Power Systems home" className="solar-brand flex items-center"><CompanyMark/></a>
    </SidebarHeader>
    <SidebarContent className="px-3">
      <Label htmlFor="request-status" className="px-2">My requests ({list.length})</Label>
      <Select value={String(filter)} onValueChange={value=>select(Number(value))}>
        <SelectTrigger id="request-status" className="mb-2 h-11 rounded-xl border-emerald-900/20 bg-white shadow-none focus:ring-emerald-600">
          <SelectValue/>
        </SelectTrigger>
        <SelectContent className="rounded-xl border-emerald-900/10 bg-white text-emerald-950 shadow-lg">
          {filters.map((text,i)=><SelectItem key={text} value={String(i)}
            className="cursor-pointer rounded-lg py-2.5 focus:bg-emerald-50 data-[state=checked]:bg-emerald-100">{text}</SelectItem>)}
        </SelectContent>
      </Select>
      {!list.length && <p className="px-2 text-sm text-muted-foreground">{filter?"No matching requests":"No requests yet"}</p>}
      <SidebarMenu>
        {list.map(r=><SidebarMenuItem key={r.id}>
          <SidebarMenuButton className="h-auto flex-col items-stretch gap-1 rounded-xl p-3"
            isActive={currentId===r.id} aria-pressed={currentId===r.id}
            onClick={()=>{onPick(r.id);setOpenMobile(false)}}>
            <strong className="truncate">{r.service}{r.city && " · "+r.city}</strong>
            <span className="truncate text-xs">{label(r.status)} · #{r.id.slice(-6)}</span>
            <span className="text-xs font-normal text-muted-foreground">{date(r.created_at)}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>)}
      </SidebarMenu>
    </SidebarContent>
    <SidebarFooter className="gap-2 p-3">
      <ProfileDialog account={account}/>
      <Button variant="ghost" className="h-12 flex-col gap-1 rounded-xl bg-red-50 text-xs font-medium text-red-600 hover:bg-red-100 hover:text-red-700 [&_svg]:size-5"
        onClick={async()=>setFailure(await signOut())}>
        <LogOut aria-hidden/>
        Sign Out
      </Button>
      {failure && <p className="text-center text-xs text-red-700" role="alert">{failure}</p>}
    </SidebarFooter>
  </Sidebar>
}

function Stages({step}:{step:number}) {
  return <ol className="solar-pipeline" aria-label="Installation stages">
        {stages.map(([id,text],i)=><li key={id} data-done={i<step} aria-current={i===step?"step":undefined}>
          <span>{i<step?<Check size={16}/>:i+1}</span>{text}
        </li>)}
      </ol>
}

function Pipeline({request:r}:{request:SolarRequest}) {
  const step=stages.findIndex(([id])=>id===r.status)
  return <>
    <Card className="request-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold tracking-widest text-primary">REQUEST PROGRESS</div>
          <h2>{r.service}</h2>
          <p className="flex items-start gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0"/>{[r.address,r.city].filter(Boolean).join(", ")||"Location pending"}</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900">{label(r.status)}</span>
      </div>
      {step>=0 ? <Stages step={step}/> : <p>{r.status==="cancelled"?"This request was cancelled.":"The team is reviewing your request."}</p>}
      <div className="flex flex-wrap justify-between gap-4 border-t border-emerald-950/10 pt-5 text-sm">
        <div><p>Submitted</p>{date(r.created_at)}</div>
        {step!==6 && r.status!=="cancelled" && <div><p>{step===0?"First contact due":"Next follow-up"}</p>{date(step===0?r.first_contact_due_at:r.next_follow_up_at)}</div>}
      </div>
      <div className="break-all text-xs text-muted-foreground">Reference · {r.id}</div>
    </Card>
    <Card className="request-card">
      <h3 className="flex items-center gap-2"><MessageSquare className="size-5 text-primary"/>Follow-ups</h3>
      {r.follow_ups.length===0 && <p>No messages yet. Updates from the installation team will appear here.</p>}
      {r.follow_ups.map((note,i)=><div className="border-l-2 border-emerald-300 pl-4" key={i}>
        <time className="text-xs text-muted-foreground">{date(note.created_at)}</time>
        <p className="whitespace-pre-wrap">{note.message}</p>
      </div>)}
    </Card>
  </>
}

export function Dashboard({account,requests}:{account:Account;requests:SolarRequest[]}) {
  const router=useRouter()
  const [refreshing,transition]=useTransition()
  const [filter,setFilter]=useState(0)
  const [selected,setSelected]=useState("")
  const [open,setOpen]=useState(false)
  const [saved,setSaved]=useState("")
  const list=requests.filter(r=>matches(r.status,filter))
  const current=list.find(r=>r.id===selected)??list[0]
  function refresh(){transition(()=>router.refresh())}
  return <SidebarProvider>
    <Navigation account={account} filter={filter} list={list} currentId={current?.id}
      onPick={id=>{setSelected(id);setSaved("");window.scrollTo({top:0})}}
      select={i=>{setFilter(i);setSelected("");setSaved("")}}/>
    <SidebarInset className="customer-panel min-w-0">
      <header className="flex items-center gap-3 border-b border-emerald-950/10 bg-white px-4 py-3 md:px-7">
        <SidebarTrigger className="size-11"/>
        <strong className="min-w-0 truncate">User Panel{account.name && <span className="hidden sm:inline"> · {account.name}</span>}</strong>
        <div className="ml-auto"><LiveUpdates userId={account.id}/></div>
        <Button variant="ghost" size="icon" className="size-11" onClick={refresh} disabled={refreshing} aria-label="Refresh status">
          <RefreshCw className={refreshing?"animate-spin":""}/>
        </Button>
      </header>
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-7 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1>My requests</h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button className="h-12 w-full rounded-full px-6 font-semibold sm:w-auto"><Plus/>New Request</Button></DialogTrigger>
            <DialogContent className="request-dialog">
              <DialogTitle>New service request</DialogTitle>
              <DialogDescription>We’ll save this request to your account.</DialogDescription>
              <InstallationForm account={account} selection={initialService} units={0} onSaved={id=>{
                setOpen(false);setSaved(id);setFilter(0);setSelected(id);refresh()
              }}/>
            </DialogContent>
          </Dialog>
        </div>
        {saved && <p role="status" className="break-all rounded-xl bg-emerald-100 p-4">Request saved · {saved}</p>}
        {current ? <Pipeline request={current}/> : <Card className="request-card items-center py-14 text-center">
          <Sun className="size-12 text-amber-500"/>
          <h3>{filter===0?"No requests yet":"No matching requests"}</h3>
          <p>{filter===0?"Add your first request to track its progress and follow-ups here.":"Choose All requests to see your other installations."}</p>
          {filter===0 && <div className="w-full"><Stages step={-1}/></div>}
        </Card>}
      </div>
    </SidebarInset>
  </SidebarProvider>
}
