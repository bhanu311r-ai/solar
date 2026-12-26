import { contacts, phoneLink, office, gstin } from "@/lib/contacts"
import { ArrowUp, ArrowUpRight, Phone } from "lucide-react"
import { CompanyMark } from "./company-mark"
import styles from "./site-footer.module.css"

const links = [
  { heading:"Solar services", items:[
    ["Company overview","#company"],
    ["Projects","#projects"], ["Project gallery","#execution"],
    ["Vendor partnerships","#vendors"], ["Installation & AMC","#services"], ["Compare solutions","#solutions"],
  ]},
  { heading:"Customer support", items:[
    ["Solar calculator","#calculator"], ["Track a request","#customer"],
    ["FAQs","#faq"], ["Send an enquiry","#plan"],
  ]},
] as const

export function SiteFooter() {
  return <footer id="contact" className={styles.footer}>
    <div className="wrap">
      <div className={styles.columns}>
        <div className={styles.intro}>
          <a href="#home" aria-label="H S Power Systems home" className={styles.brand}>
            <CompanyMark/>
          </a>
          <p>Solar EPC, installation, commissioning and maintenance across Andhra Pradesh, Telangana and Karnataka.</p>
          <a className={styles.quote} href="#plan">Request a quote <ArrowUpRight size={17} aria-hidden/></a>
        </div>
        {links.map(group=><nav key={group.heading} aria-label={group.heading}>
          <h2>{group.heading}</h2>
          {group.items.map(([label,href])=><a key={label} href={href}>{label}</a>)}
        </nav>)}
        <address className={styles.contact}>
          <h2>Talk to our team</h2>
          {contacts.map(person=><div key={person.name} className={styles.person}>
            <strong>{person.name}</strong>
            {person.numbers.map(number=><a href={phoneLink(number)} key={number}>
              <span><Phone size={16} aria-hidden/></span>+91 {number}
            </a>)}
          </div>)}
        </address>
      </div>
      <div className={styles.office}>
        <address><strong>Office</strong><br/>{office}</address>
        <span><strong>GSTIN</strong><br/>{gstin}</span>
      </div>
      <div className={styles.bottom}>
        <span>&copy; {new Date().getFullYear()} H S Power Systems. All rights reserved.</span>
        <a href="#home">Back to top <ArrowUp size={16} aria-hidden/></a>
      </div>
    </div>
  </footer>
}
