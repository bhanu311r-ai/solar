import { connection } from "next/server"
import { redirect } from "next/navigation"
import { currentUser } from "@/lib/auth/session"
import { createServiceClient } from "@/lib/supabase/service"
import { customerRequests } from "../user/requests"
import { AdminPanel } from "./panel"

export const metadata={title:"Request management | H S Power Systems"}

export default async function AdminPage(){
  await connection()
  const user=await currentUser()
  if(!user) redirect("/?access=expired")
  if(!user.admin) redirect("/?access=forbidden")
  const client=createServiceClient()

  async function load(table:"user_profiles"|"guests"){
    const people=[]
    for(let offset=0;;){
      const {data,error}=await client.from(table)
        .select("id,full_name,contact_email,phone,requests,updated_at")
        .order("id").range(offset,offset+499)
      if(error) throw new Error("Could not load request records.")
      for(const row of data){
        people.push({
          table,id:String(row.id),name:String(row.full_name || row.contact_email || "Unnamed user"),
          email:String(row.contact_email || ""),phone:String(row.phone || ""),
          updated:String(row.updated_at),requests:customerRequests(row.requests).map(
            ({id,service,address,city,created_at,status,notes,name,email,phone})=>({id,service,address,city,created_at,status,notes,name,email,phone})
          )
        })
      }
      if(data.length<500) return people
      offset+=data.length
    }
  }
  const people=(await Promise.all([load("user_profiles"),load("guests")])).flat()
  people.sort((a,b)=>Date.parse(b.requests[0]?.created_at || b.updated)-Date.parse(a.requests[0]?.created_at || a.updated))
  return <AdminPanel people={people} userId={user.id} email={user.email || "Administrator"}/>
}

