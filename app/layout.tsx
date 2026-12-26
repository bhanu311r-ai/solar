import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

export const metadata = { title: "H S Power Systems | Solar EPC, I&C, O&M and AMC", description: "Solar engineering, installation, commissioning and maintenance across Andhra Pradesh, Telangana and Karnataka." }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<Toaster position="top-right" closeButton richColors duration={5500}/></body></html>
}
