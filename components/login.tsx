"use client"

import { ShieldCheck, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { UserForm } from "@/app/auth/user-form"
import { SunfoldMark } from "./sunfold-mark"
import { AdminForm } from "@/app/auth/admin-form"

export function Login({ admin = false, preview = false }) {
  const Icon = admin ? ShieldCheck : UserRound
  const title = admin ? "Admin Login" : preview ? "Log in or sign up" : "User Login"
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={admin ? "default" : "ghost"} aria-label={title}
          className={preview ? "h-12 w-full rounded-xl bg-primary text-white hover:bg-emerald-800" : `account-link ${admin ? "admin-link" : ""}`}>
          <Icon aria-hidden/><span>{title}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="auth-panel translate-x-0 translate-y-0">
        <div className="auth-brand"><SunfoldMark/>Sunfold</div>
        {admin ? <AdminForm/> : <UserForm/>}
        {!admin && <p className="text-center text-xs">We save your device and browser details when you sign up or log in.</p>}
      </DialogContent>
    </Dialog>
  )
}


