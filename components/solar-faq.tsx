import { ArrowUpRight, BatteryCharging, CloudSun, Factory, House, ReceiptText } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

const questions = [
  {icon: House, id: "roof", title: "What types of solar plants do you install?",
    answer: "We work on ground-mounted plants, RCC and metal rooftops, and solar carports."},
  {icon: CloudSun, id: "systems", title: "Do you offer off-grid and hybrid systems?",
    answer: "Yes. H S Power Systems handles on-grid, off-grid and hybrid solar systems."},
  {icon: Factory, id: "regions", title: "Where do you operate?",
    answer: "Our office is in Rampally, Hyderabad. We serve Andhra Pradesh, Telangana and Karnataka."},
  {icon: ReceiptText, id: "amc", title: "What support is available after installation?",
    answer: "We offer operations and maintenance, performance monitoring and annual maintenance contracts (AMC)."},
  {icon: BatteryCharging, id: "power", title: "What other power equipment do you supply?",
    answer: "Our expertise includes online UPS systems, inverters, batteries, stabilizers and APFC panels."},
]

export function SolarFaq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="wrap blockspace">
      <div className="faq-intro">
        <small>FAQs</small>
        <h2 id="faq-title">Solar questions,<br/><em>answered.</em></h2>
        <Button asChild variant="outline" className="h-11 rounded-full px-5 text-primary">
          <a href="#contact">Contact our team <ArrowUpRight aria-hidden/></a>
        </Button>
      </div>
      <Accordion type="single" collapsible defaultValue="roof" className="grid gap-3">
        {questions.map(({icon: Icon,id,title,answer}) => (
          <AccordionItem className="faq-row" value={id} key={id}>
            <AccordionTrigger>
              <span className="faq-symbol"><Icon aria-hidden size={20} strokeWidth={1.8}/></span>
              <span className="flex-1">{title}</span>
            </AccordionTrigger>
            <AccordionContent className="faq-answer">{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
