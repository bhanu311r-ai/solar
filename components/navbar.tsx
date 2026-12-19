"use client"

import { useEffect, useState } from "react"
import { contactNumbers } from "@/lib/contacts"
import { Phone, Menu, House, Factory, Columns2, Calculator, ClipboardList, CircleHelp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuLink } from "@/components/ui/navigation-menu"

import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet"



import { SunfoldMark } from "./sunfold-mark"
import { Login } from "@/components/login"

const links = [
  ["home", "Home", House],
  ["industrial", "Industrial", Factory],
  ["solutions", "Compare", Columns2],
  ["calculator", "Calculator", Calculator],
  ["services", "Services", ClipboardList],
  ["faq", "FAQs", CircleHelp],
] as const

export function Navbar() {
  const [active, setActive] = useState("home")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const header=document.querySelector(".solar-header")
    const sections = links.map(([id]) => document.getElementById(id))
    function sync() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const threshold=(header?.clientHeight ?? 80)+12
      const current = sections.filter(el => el && el.getBoundingClientRect().top <= threshold).at(-1)
      setActive(bottom ? "faq" : current?.id ?? "home")
    }
    sync()
    window.addEventListener("scroll", sync, { passive: true })
    window.addEventListener("resize", sync)
    return () => {
      window.removeEventListener("scroll", sync)
      window.removeEventListener("resize", sync)
    }
  }, [])

  function navigation(mobile: boolean) {
    return (
      <NavigationMenu aria-label="Main" className={mobile ? "w-full max-w-none flex-none [&>div]:w-full" : "hidden lg:flex"}>
        <NavigationMenuList className={mobile ? "w-full flex-col items-stretch gap-1 space-x-0" : "space-x-0"}>
          {links.map(([id, label, Icon]) => (
            <NavigationMenuItem key={id}>
              <NavigationMenuLink href={"#" + id} active={active === id}
                onClick={() => setOpen(false)} className="solar-link">
                {mobile && <Icon aria-hidden size={21} strokeWidth={1.8}/>}{label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
    )
  }

  return (
    <header className="solar-header">
      <div className="bg-[#082f32] text-white">
        <div className="wrap flex items-center justify-center gap-3 sm:justify-end sm:gap-5">
          <span className="hidden text-xs font-medium text-emerald-200 sm:inline">Talk to our solar team</span>
          {contactNumbers.map(({href,label},index)=>
            <a key={href} href={href} className="flex min-h-10 items-center gap-1.5 whitespace-nowrap text-xs font-semibold tabular-nums hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-emerald-200 sm:gap-2 sm:text-sm lg:min-h-9">
              {index===1 && <span className="mr-1.5 h-4 w-px bg-white/25 sm:mr-3" aria-hidden/>}
              <Phone size={14} className="text-emerald-200" aria-hidden/>{label}
            </a>
          )}
        </div>
      </div>
      <div className="wrap flex h-16 items-center justify-between lg:h-20">
        <Button asChild variant="link" className="solar-brand">
          <a href="#home" aria-label="Sunfold home">
            <SunfoldMark/>Sunfold
          </a>
        </Button>
        {navigation(false)}
        <div className="flex items-center">
          <div className="hidden items-center gap-2 lg:flex">
            <Login/>
            <Login admin/>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11 rounded-full lg:hidden" aria-label="Open navigation"><Menu className="size-6"/></Button>
            </SheetTrigger>
            <SheetContent className="mobile-menu z-[80] flex w-[78vw] max-w-[320px] flex-col gap-4 overflow-y-auto border-none bg-white p-4">
              <SheetTitle className="solar-brand flex items-center"><SunfoldMark/>Sunfold</SheetTitle>
              <SheetDescription className="sr-only">Jump to a section</SheetDescription>
              {navigation(true)}
              <div className="grid gap-3 border-t border-emerald-900/10 pt-5 pb-3">
                <Login/>
                <Login admin/>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

