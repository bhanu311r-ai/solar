"use client"

import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Credentials } from "./credentials"

export function AdminForm() {
  return <>
    <div className="text-center">
      <DialogTitle>Admin Panel</DialogTitle>
      <DialogDescription>Sign in with your administrator account to manage requests.</DialogDescription>
    </div>
    <Credentials mode="admin"/>
  </>
}
