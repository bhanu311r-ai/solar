"use client"

import { useState } from "react"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Credentials } from "./credentials"

export function UserForm() {
  const [email,setEmail]=useState("")
  const [tab,setTab]=useState("login")
  return <>
    <div className="text-center">
      <DialogTitle>{tab==="login" ? "User Panel" : "Create your account"}</DialogTitle>
      <DialogDescription>{tab==="login" ? "Sign in to request a service and track updates." : "Request solar services and track your bookings."}</DialogDescription>
    </div>
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList aria-label="User account" className="grid grid-cols-2">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="signup">Sign Up</TabsTrigger>
      </TabsList>
      <TabsContent value="login" className="mt-5">
        <Credentials mode="login" initialEmail={email} onEmailChange={setEmail}/>
        <p className="mt-4 text-center text-sm">New here?{" "}
          <button type="button" onClick={()=>setTab("signup")} className="cursor-pointer font-semibold text-primary underline underline-offset-4">Sign up</button>
        </p>
      </TabsContent>
      <TabsContent value="signup" className="mt-5"><Credentials mode="signup" initialEmail={email} onEmailChange={setEmail}/></TabsContent>
    </Tabs>
  </>
}
