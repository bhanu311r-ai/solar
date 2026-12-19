import { contactNumbers } from "@/lib/contacts"
import { ArrowUp, ArrowUpRight, Phone } from "lucide-react"
import { SunfoldMark } from "./sunfold-mark"
import styles from "./site-footer.module.css"

const links = [
  { heading:"Solar services", items:[
    ["Home solar","#calculator"], ["Industrial solar","#industrial"],
    ["Installation & AMC","#services"], ["Compare solutions","#solutions"],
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
          <a href="#home" aria-label="Sunfold home" className={styles.brand}>
            <SunfoldMark inverse/>Sunfold
          </a>
          <p>Rooftop solar for homes and businesses, from the first site survey to ongoing maintenance.</p>
          <a className={styles.quote} href="#plan">Request a quote <ArrowUpRight size={17} aria-hidden/></a>
        </div>
        {links.map(group=><nav key={group.heading} aria-label={group.heading}>
          <h2>{group.heading}</h2>
          {group.items.map(([label,href])=><a key={label} href={href}>{label}</a>)}
        </nav>)}
        <address className={styles.contact}>
          <h2>Talk to our team</h2>
          {contactNumbers.map(({href,label})=>
            <a key={href} href={href}>
              <span><Phone size={16} aria-hidden/></span>
              {label}
            </a>)}
          <p>We reply to enquiries within 24 hours.</p>
        </address>
      </div>
      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} Sunfold. All rights reserved.</span>
        <a href="#home">Back to top <ArrowUp size={16} aria-hidden/></a>
      </div>
    </div>
  </footer>
}
