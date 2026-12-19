"use client"

import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { fieldOrder, loginSchema, signupSchema, type AuthFields } from "./validation"
import { customerAuth } from "./actions"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"

export function Credentials({ mode, initialEmail="", onEmailChange }: { mode: "login" | "signup" | "admin"; initialEmail?:string; onEmailChange?:(email:string)=>void }) {
  const router = useRouter()
  const signup = mode === "signup"
  const [visible, setVisible] = useState({password:false, confirm:false})
  const form = useForm<AuthFields>({
    resolver: zodResolver(signup ? signupSchema : loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {email:initialEmail,phone:"",password:"",confirm:""},
  })

  const failureTitle = signup ? "Sign-up failed" : "Sign-in failed"
  function showFailure(message:string) {
    form.setError("root",{message})
    toast.error(failureTitle,{id:"auth",description:message})
  }

  async function submit(values:AuthFields) {
    toast.loading(signup ? "Creating your account…" : "Signing in…",{id:"auth"})
    try {
      const result=await customerAuth({mode,values})
      if (typeof result==="string") return showFailure(result)
      if (result.status==="invalid") {
        for (const field of fieldOrder) {
          const message=result.errors[field]
          if (message) form.setError(field,{type:"server",message})
        }
        const first=fieldOrder.find(field=>result.errors[field])
        if(first) form.setFocus(first)
        toast.error("Check the highlighted fields.",{id:"auth"})
        return
      }
      if (signup) {
        toast.success("Sign-up successful", {
          id:"auth", description:"You’re signed in. Opening your User Panel…", duration:5500
        })
      } else {
        toast.success("Signed in successfully.",{id:"auth"})
      }
      router.replace(result.path)
    } catch {
      showFailure("Unable to connect. Check your connection and try again.")
    }
  }

  return <Form {...form}>
    <form noValidate autoComplete="on" className="grid gap-3" onSubmit={form.handleSubmit(submit,()=>{toast.dismiss("auth")})}>
      <FormField control={form.control} name="email" render={({field})=>
        <FormItem>
          <FormLabel>{mode === "admin" ? "Admin email" : "Email"}</FormLabel>
          <FormControl><Input {...field} autoCapitalize="none" spellCheck={false} type="email" onChange={event=>{field.onChange(event);onEmailChange?.(event.target.value)}} autoComplete="username" placeholder="you@example.com" aria-required/></FormControl>
          <FormMessage role="alert"/>
        </FormItem>}/>
      {signup && <FormField control={form.control} name="phone" render={({field})=>
        <FormItem>
          <FormLabel>Mobile number</FormLabel>
          <FormControl><Input {...field} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" aria-required/></FormControl>
          <FormMessage role="alert"/>
        </FormItem>}/>}
      {(["password","confirm"] as const).map(name=>{
        if(name==="confirm" && !signup) return null
        const label = name==="confirm" ? "Confirm password" : "Password"
        const Icon = visible[name] ? Eye : EyeOff
        return <FormField key={name} control={form.control} name={name} render={({field})=>
          <FormItem>
            <FormLabel>{label}</FormLabel>
            <div className="relative">
              <FormControl><Input {...field} onChange={event=>{
                field.onChange(event)
                if(signup && name==="password" && form.formState.isSubmitted && form.getValues("confirm")) void form.trigger("confirm")
              }} className="pr-12" type={visible[name]?"text":"password"}
                autoComplete={signup?"new-password":"current-password"} placeholder={name==="confirm" ? "Repeat your password" : signup ? "At least 12 characters" : "Password"} aria-required/></FormControl>
              <Button variant="ghost" type="button" size="icon" className="absolute top-0 right-0 size-11 text-emerald-900"
                aria-label={(visible[name] ? "Hide " : "Show ") + label.toLowerCase()}
                onClick={()=>setVisible(old=>({...old,[name]:!old[name]}))}><Icon aria-hidden/></Button>
            </div>
            <FormMessage role="alert"/>
          </FormItem>}/>
      })}
      <Button disabled={form.formState.isSubmitting} type="submit" className="col-span-full h-11 rounded-full bg-primary text-base font-semibold text-white hover:bg-emerald-800">
        {form.formState.isSubmitting ? (signup ? "Creating account…" : "Signing in…") : signup ? "Create Account" : "Sign In"}
      </Button>
      {form.formState.errors.root && <p role="status" className="col-span-full text-center text-sm">{form.formState.errors.root.message}</p>}
    </form>
  </Form>
}
