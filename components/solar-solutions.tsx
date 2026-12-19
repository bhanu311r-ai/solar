import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { SolarScene } from "@/components/solar-scene"
import type { Service } from "@/lib/installation"
import Image from "next/image"
import { ArrowUpRight, CheckCircle2, Factory, House } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

const options = [
  {
    title: "Home solar", icon: House,
    use: "For houses and villas",
    details: [
      ["Power use", "Run appliances, fans and air conditioning during daylight hours."],
      ["System design", "We check your electricity bills, roof space and shade to plan the panel layout."],
      ["What to prepare", "Bring a recent bill and photos of your roof. List any appliances you want to keep running during outages."]
    ]
  },
  {
    title: "Industrial solar", icon: Factory,
    use: "For factories and warehouses",
    details: [
      ["Power use", "Supply part of the electricity used by production lines, cooling systems and lighting during daytime shifts."],
      ["System design", "We review your shift schedule, daytime demand, roof structure and electrical connection."],
      ["What to prepare", "Gather recent bills, a roof plan and hourly power readings if available. Note any limits on installation hours."]
    ]
  }
] as const

export function SolarSolutions({ choose }: { choose: (name: Service) => void }) {
  const cards = options.map(({title,icon:Icon,use,details})=>(
          <Card key={title} className="rounded-3xl border-0 bg-white p-7 lg:p-9">
              <div className="flex items-center gap-5">
                <Icon className="tile shrink-0"/>
                <div><h3 className="mt-0">{title}</h3><p>{use}</p></div>
              </div>
              <dl className="grid gap-4">
                {details.map(([label,text])=><div key={label} className="border-t border-emerald-950/10 pt-4">
                  <dt className="mb-1 font-bold">{label}</dt>
                  <dd className="leading-relaxed text-[#4b6564]">{text}</dd>
                </div>)}
              </dl>
              <Button asChild variant="outline" className="mt-auto h-11 rounded-full">
                <a href={title === "Home solar" ? "#calculator" : "#plan"} onClick={()=>choose(title)}>
                  {title === "Home solar" ? "Size my system" : "Request installation"}<ArrowUpRight/>
                </a>
              </Button>
            </Card>
  ))
  return <>
    <section id="industrial" className="wrap blockspace grid items-center gap-8 lg:grid-cols-[52%_1fr]">
      <SolarScene factory>
        <Image src="/factory.webp" width={1350} height={900} unoptimized className="aspect-[3/2] w-full object-contain"
          alt="3D view of a factory with photovoltaic panels across its roof and a loading bay below"/>
      </SolarScene>
      <div className="lg:pl-6">
        <span className="tag"><Factory size={17}/> Industrial solar</span>
        <h2>Put your factory roof <em>to work.</em></h2>
        <p>We design and install rooftop solar for factories and warehouses. We match the system to your daytime electricity use and plan the work around your production schedule.</p>
        <ul className="my-6 grid gap-3">
          {["Survey the roof and review your energy use", "Design the panel layout and inverter system", "Install, test and show your team how to monitor output"].map(step =>
            <li key={step} className="flex items-start gap-3 font-medium"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary"/>{step}</li>)}
        </ul>
        <Button asChild className="h-12 rounded-full px-6">
          <a href="#plan" onClick={()=>choose("Industrial solar")}>Plan installation <ArrowUpRight/></a>
        </Button>
      </div>
    </section>
    <section id="solutions" className="bg-[#102f31]">
      <div className="wrap blockspace">
        <small className="text-emerald-300">Compare solutions</small>
        <h2 className="text-white">Home or industrial solar?</h2>
        <div className="hidden gap-6 md:grid md:grid-cols-2">
          {cards}
        </div>
        <Tabs defaultValue="Home solar" className="md:hidden">
          <TabsList className="grid h-auto grid-cols-2 rounded-2xl bg-white/10 p-1">
            {options.map(({title})=><TabsTrigger key={title} className="min-h-11 rounded-xl text-white data-[state=active]:bg-white data-[state=active]:text-emerald-950" value={title}>{title}</TabsTrigger>)}
          </TabsList>
          {options.map(({title},i)=><TabsContent key={title} value={title} className="mt-4">{cards[i]}</TabsContent>)}
        </Tabs>
      </div>
    </section>
  </>
}
