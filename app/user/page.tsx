import { redirect } from "next/navigation"
import { currentUser } from "@/lib/auth/session"
import { createServiceClient } from "@/lib/supabase/service"
import { customerRequests } from "./requests"
import { Dashboard } from "./dashboard"
import "./user.css"

export const metadata = {title:"My requests | H S Power Systems"}
export const dynamic = "force-dynamic"

export default async function CustomerPage() {
  const client=createServiceClient()
  const user=await currentUser()
  if (!user) redirect("/?access=expired#customer")
  if (user.admin) redirect("/admin")
  const {data,error} = await client.from("user_profiles")
    .select("full_name,phone,requests").eq("id",user.id).single()
  if (error || !data) throw new Error("Unable to load your profile.")
  return <Dashboard account={{id:user.id,email:user.email??"",name:data.full_name??"",phone:data.phone??""}}
    requests={customerRequests(data.requests)}/>
}
