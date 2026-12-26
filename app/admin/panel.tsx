"use client"

import { toast } from "sonner"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut, Search } from "lucide-react"
import { CompanyMark } from "@/components/company-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { updateStatus } from "./status"
import { signOut } from "../auth/actions"
import { LiveUpdates } from "../live-updates"
import { stages, type SolarRequest } from "../user/requests"

type Entry=Pick<SolarRequest,"id"|"service"|"address"|"city"|"created_at"|"status"|"notes"|"name"|"phone"|"email">
type Person={
  table:"user_profiles"|"guests"
  id:string
  name:string
  email:string
  phone:string
  requests:Entry[]
}
const keyOf=(p:Person)=>p.table+":"+p.id
const statuses=[...stages,["cancelled","Cancelled"]] as const
const date=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeZone:"Asia/Kolkata"})

function RequestRow({person,entry}:{person:Person;entry:Entry}){
  const router=useRouter()
  const [pending,setPending]=useState("")
  const [message,setMessage]=useState("")
  async function change(next:string){
    setPending(next)
    setMessage("")
    try {
      const data=await updateStatus({
        source_table:person.table,owner_id:person.id,request_id:entry.id,
        previous_status:entry.status,next_status:next
      })
      if (data) toast.success("Request status updated")
      else toast.warning("Request changed. Check the latest status.")
      setMessage(data?"Saved":"Request changed. Check the latest status.")
      router.refresh()
    } catch {
      toast.error("Status update failed. Check access and retry.")
      setMessage("Could not save. Check access and retry.")
    } finally {
      setPending("")
    }
  }
  return <TableRow>
    <TableCell>
      <strong>{entry.service}</strong>
      {(entry.notes || entry.phone || entry.email || entry.name) && <details className="mt-1 max-w-64 text-sm">
        <summary className="cursor-pointer text-emerald-700">Request details</summary>
        <p className="mt-2 break-words">{[entry.name,entry.phone,entry.email].filter(Boolean).join(" · ")}</p>
        <p className="mt-2 whitespace-pre-wrap break-words">{entry.notes}</p>
      </details>}
      <div className="mt-1 font-mono text-xs text-muted-foreground" title={entry.id}>#{entry.id.slice(-8)}</div>
    </TableCell>
    <TableCell className="min-w-36 max-w-64 break-words">{[entry.address,entry.city].filter(Boolean).join(", ") || "Pending"}</TableCell>
    <TableCell className="whitespace-nowrap">{date.format(new Date(entry.created_at))}</TableCell>
    <TableCell>
      <select aria-label={"Status for "+entry.service+" "+entry.id} disabled={!!pending}
        className="w-40 rounded-lg border border-emerald-900/20 bg-white p-2 font-medium text-emerald-900"
        value={pending || entry.status} onChange={e=>change(e.target.value)}>
        {!statuses.some(([id])=>id===entry.status) && <option disabled value={entry.status}>Under review</option>}
        {statuses.map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select>
      <div role="status" className="mt-1 max-w-40 text-xs">{pending?"Saving…":message}</div>
    </TableCell>
  </TableRow>
}

export function AdminPanel({people,userId,email}:{people:Person[];userId:string;email:string}){
  const [query,setQuery]=useState("")
  const [selected,setSelected]=useState(()=>people.length ? keyOf(people[0]) : "")
  const [error,setError]=useState("")
  const visible=people.filter(p=>[p.name,p.email,p.phone,p.table==="guests"?"guest":"user"].join(" ")
    .toLowerCase().includes(query.trim().toLowerCase()))
  const current=visible.find(p=>keyOf(p)===selected) ?? visible[0]
  return <div className="min-h-dvh bg-[#f5f8f6] text-emerald-950">
    <header className="flex flex-wrap items-center gap-2 border-b bg-white px-3 py-4 sm:gap-4 sm:px-5">
      <a href="/" aria-label="H S Power Systems home" className="shrink-0"><CompanyMark/></a><strong className="hidden sm:inline">Admin Panel</strong>
      <div className="ml-auto"><LiveUpdates admin userId={userId}/></div>
      <span className="hidden truncate text-sm md:block">{email}</span>
      <Button variant="ghost" onClick={async()=>setError(await signOut())}><LogOut/>Sign out</Button>
    </header>
    {error && <p role="alert">{error}</p>}
    <div className="grid md:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="flex max-h-72 flex-col gap-4 border-r bg-white p-4 md:h-[calc(100dvh-70px)] md:max-h-none">
        <h2 className="font-semibold">Users and guests ({visible.length})</h2>
        <div className="relative">
          <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground"/>
          <Input aria-label="Search users and guests" placeholder="Name, email or phone" className="pl-9"
            value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <div className="space-y-1 overflow-y-auto">
          {visible.map(p=><button key={keyOf(p)} aria-pressed={current===p} onClick={()=>setSelected(keyOf(p))}
            className="flex w-full items-center gap-2 rounded-xl p-3 text-left hover:bg-emerald-50 aria-pressed:bg-emerald-100">
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-sm">{p.name}</strong>
              <span className="block truncate text-xs text-muted-foreground">{p.table==="guests"?"Guest":"User"} · {p.phone || p.email}</span>
            </span>
            <span className="rounded-full bg-white px-2 text-xs ring-1 ring-black/10">{p.requests.length}</span>
          </button>)}
        </div>
      </aside>
      <main className="min-w-0 space-y-6 p-5 lg:p-10">
        {current ? <>
          <div>
            <p className="text-xs font-semibold tracking-widest text-emerald-700">{current.table==="guests"?"GUEST":"REGISTERED USER"}</p>
            <h1 className="my-2 break-words text-3xl font-semibold">{current.name}</h1>
            <p className="break-words text-sm">{[current.email,current.phone].filter(Boolean).join(" · ")}</p>
          </div>
          <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <h2 className="p-5 text-lg font-semibold">Installation requests ({current.requests.length})</h2>
            <Table>
              <TableHeader className="bg-emerald-50/60"><TableRow>
                {["Service","Site","Submitted","Status"].map(title=><TableHead key={title}>{title}</TableHead>)}
              </TableRow></TableHeader>
              <TableBody>
                {current.requests.map(entry=><RequestRow key={entry.id} person={current} entry={entry}/>)}
                {!current.requests.length && <TableRow><TableCell colSpan={4} className="py-12 text-center">No requests yet.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </section>
        </> : <p>{query?"No matching users or guests.":"No users or guests yet."}</p>}
      </main>
    </div>
  </div>
}
