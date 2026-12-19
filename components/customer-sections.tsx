import { ArrowDown, ClipboardList, Clock3, FileCheck2, PhoneCall, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Login } from "@/components/login"

const steps = [
  [ClipboardList, "Tell us about your site", "Choose the installation type and enter your address, mobile number and email."],
  [FileCheck2, "Add your requirements", "Include your monthly electricity use, available roof space or backup needs if you know them."],
  [PhoneCall, "Choose a good time to talk", "Leave a preferred call time in the project details. We’ll discuss your needs and the next steps for a site assessment."],
] as const

export function Requirements() {
  return (
    <section id="requirements" aria-labelledby="requirements-heading" className="bg-[#092e33] text-white">
      <div className="wrap blockspace grid items-center gap-8 lg:grid-cols-[42%_1fr] lg:gap-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-200/10 px-4 py-2 text-sm font-semibold text-emerald-200">
            <Clock3 size={17} aria-hidden/>24-hour follow-up
          </span>
          <h2 id="requirements-heading">Share your <span className="text-[#96f3cf]">requirements.</span></h2>
          <p className="max-w-md text-[#d1e8e6]">Submit the installation form and we’ll get in touch by phone or email within 24 hours. No account needed.</p>
          <Button asChild className="mt-6 h-12 w-full rounded-full bg-[#9ff6db] px-6 font-semibold text-[#092e33] hover:bg-emerald-100 sm:w-auto">
            <a href="#plan">Fill in my requirements <ArrowDown aria-hidden/></a>
          </Button>
        </div>
        <ol className="grid gap-6">
          {steps.map(([Icon,title,description],i)=>
            <li key={title} className="relative flex items-start gap-4">
              {i < steps.length-1 && <span aria-hidden className="absolute top-12 -bottom-5 left-[21px] border-l border-dashed border-emerald-200/40"/>}
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/5 text-emerald-200">
                <Icon size={21} aria-hidden/>
              </span>
              <div><strong className="text-lg">{title}</strong><p className="mt-1 text-[#c6dedd]">{description}</p></div>
            </li>)}
        </ol>
      </div>
    </section>
  )
}

export function CustomerAccess({reference}:{reference:string}) {
  return (
    <section id="customer" aria-labelledby="customer-heading" className="bg-[#f0f8f6]">
      <div className="wrap blockspace grid items-center gap-7 md:grid-cols-2 md:gap-14">
        <div>
          <small>Your solar dashboard</small>
          <h2 id="customer-heading">Request service and <em>track it live.</em></h2>
          <p>Track your installation or AMC request in your dashboard. See status updates as they happen, read follow-up messages and check when our team will contact you next.</p>
          {reference && <div className="mt-4 rounded-xl border border-emerald-900/10 bg-white p-4">
            <strong>Your latest reference number</strong><p className="mt-1 break-all font-mono text-sm">{reference}</p>
          </div>}
        </div>
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <UserRound className="size-11 rounded-2xl bg-emerald-50 p-2.5 text-primary" aria-hidden/>
            <h3 className="m-0">Log in to request a slot</h3>
          </div>
          <p className="my-4">Log in or sign up, then choose <strong>New Request</strong>. Select your service and add your preferred date and time under <strong>Your message</strong>. We’ll contact you within 24 hours to confirm availability.</p>
          <Login preview/>
          <Button asChild variant="link" className="mt-2 h-auto min-h-11 w-full whitespace-normal text-center"><a href="/user">Already signed in? Open my dashboard</a></Button>
        </div>
      </div>
    </section>
  )
}

