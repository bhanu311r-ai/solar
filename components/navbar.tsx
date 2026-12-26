"use client"

import { useEffect, useState } from "react"
import { contacts, phoneLink } from "@/lib/contacts"
import { Phone, Menu, House, Building2, Factory, Columns2, Calculator, ClipboardList } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuLink } from "@/components/ui/navigation-menu"

import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet"



import { CompanyMark } from "./company-mark"
import { Login } from "@/components/login"

const links = [
  ["home", "Home", House],
  ["company", "About", Building2],
  ["projects", "Projects", Factory],
  ["industrial", "Solutions", Columns2],
  ["services", "Services", ClipboardList],
  ["calculator", "Calculator", Calculator],
  ["contact", "Contact", Phone],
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
      const enquiry = document.getElementById("requirements")
      setActive(bottom || (enquiry && enquiry.getBoundingClientRect().top <= threshold) ? "contact" : current?.id ?? "home")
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
      <div className="wrap flex h-16 items-center justify-between lg:h-20">
        <Button asChild variant="link" className="solar-brand">
          <a href="#home" aria-label="H S Power Systems home">
            <CompanyMark/>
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
              <Button variant="ghost" size="icon" className="size-11 rounded-xl border border-white bg-white/80 text-teal-950 shadow-sm lg:hidden" aria-label="Open navigation"><Menu className="size-6"/></Button>
            </SheetTrigger>
            <SheetContent className="mobile-menu z-[80] flex w-[78vw] max-w-[320px] flex-col gap-4 overflow-y-auto border-none bg-white p-4">
              <SheetTitle className="solar-brand flex items-center"><CompanyMark/></SheetTitle>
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
      <div className="solar-phones text-white">
        <div className="wrap flex items-center justify-center gap-3 sm:gap-5">
          <span className="hidden text-xs font-medium text-emerald-200 sm:inline">Talk to our solar team</span>
          {contacts.map(person=>
            <a key={person.name} href={phoneLink(person.numbers[0])} aria-label={"Call "+person.name}
              className="flex min-h-10 items-center gap-1.5 whitespace-nowrap text-xs font-semibold tabular-nums hover:text-emerald-200 sm:text-sm lg:min-h-9">
              <Phone size={14} className="text-emerald-200" aria-hidden/>+91 {person.numbers[0]}
            </a>)}
          <a href="#contact" className="hidden text-xs text-emerald-100 underline underline-offset-4 md:block">All contacts</a>
        </div>
      </div>
    </header>
  )
}

