import { ArrowUpRight, BatteryCharging, CloudSun, Factory, House, ReceiptText } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

const questions = [
  {
    icon: House, id: "roof", title: "Is my roof suitable for solar?",
    answer: "Start with the areas that get direct sunlight for most of the day. A site survey checks how much space is usable, where shadows fall and whether the roof can support the panels.",
  },
  {
    icon: CloudSun, id: "clouds", title: "Do panels work on cloudy days?",
    answer: "Yes. Panels still capture light through clouds, but they generate less electricity than on a clear day.",
  },
  {
    icon: BatteryCharging, id: "battery", title: "Do I need a battery?",
    answer: "You can use solar power during the day without a battery if you’re connected to the grid. For power during outages, ask about a battery and an inverter that supports backup.",
  },
  {
    icon: ReceiptText, id: "usage", title: "Where can I find my monthly usage?",
    answer: "Look for “units consumed” or “kWh” on your electricity bill. If your usage changes with the seasons, use the average from your last 12 monthly bills.",
  },
  {
    icon: Factory, id: "factory", title: "What do I need for a factory assessment?",
    answer: "Gather recent electricity bills, your shift schedule and a roof plan if you have one. Hourly meter readings help show how much of your demand falls during daylight hours.",
  },
]

export function SolarFaq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="wrap blockspace">
      <div className="faq-intro">
        <small>FAQs</small>
        <h2 id="faq-title">Solar questions,<br/><em>answered.</em></h2>
        <Button asChild variant="outline" className="h-11 rounded-full px-5 text-primary">
          <a href="#calculator">Estimate your system size <ArrowUpRight aria-hidden/></a>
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
