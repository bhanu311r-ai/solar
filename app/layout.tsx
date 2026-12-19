import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

export const metadata = { title: "Sunfold | Rooftop solar" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<Toaster position="top-right" closeButton richColors duration={5500}/></body></html>
}
