"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { CircleUserRound } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { saveProfile } from "./profile-action"

type Account={id:string;name:string;email:string;phone:string}

export function ProfileDialog({account}:{account:Account}) {
  const [open,setOpen]=useState(false)
  const form=useForm({defaultValues:{name:account.name,phone:account.phone}})
  const busy=form.formState.isSubmitting

  async function submit(values:{name:string;phone:string}) {
    try {
      const result=await saveProfile(account.id,values)
      if(result.fields) {
        for(const key of ["name","phone"] as const) {
          const message=result.fields[key]?.[0]
          if(message) form.setError(key,{message})
        }
        return
      }
      if(result.error) return void toast.error(result.error)
      setOpen(false)
      toast.success("Profile updated")
    } catch {
      toast.error("Could not save your profile. Please try again.")
    }
  }

  return <Dialog open={open} onOpenChange={next=>{
    if(busy) return
    if(next) form.reset({name:account.name,phone:account.phone})
    setOpen(next)
  }}>
    <SidebarMenu><SidebarMenuItem>
      <DialogTrigger asChild>
        <SidebarMenuButton className="h-16 flex-col justify-center gap-2 rounded-xl text-xs font-medium text-zinc-700 [&>svg]:size-6">
          <CircleUserRound aria-hidden/>
          <span>Profile</span>
        </SidebarMenuButton>
      </DialogTrigger>
    </SidebarMenuItem></SidebarMenu>
    <DialogContent className="profile-dialog">
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>New requests will use these contact details.</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="grid gap-5" noValidate>
          <FormItem>
            <Label htmlFor="profile-email">Sign-in email</Label>
            <Input id="profile-email" value={account.email} readOnly className="bg-slate-50 text-slate-600"/>
          </FormItem>
          {(["name","phone"] as const).map(key=><FormField key={key} control={form.control} name={key} render={({field})=>
            <FormItem>
              <FormLabel>{key==="name"?"Full name":"Contact mobile"}</FormLabel>
              <FormControl><Input {...field} autoComplete={key==="name"?"name":"tel"} type={key==="name"?"text":"tel"}
                placeholder={key==="name"?"Enter your name":"10-digit mobile number"} disabled={busy}/></FormControl>
              <FormMessage role="alert" className="text-red-700"/>
            </FormItem>}/>)}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline" disabled={busy}>Cancel</Button></DialogClose>
            <Button type="submit" disabled={busy}>{busy?"Saving…":"Save changes"}</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  </Dialog>
}
