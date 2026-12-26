import { useEffect, useState } from "react"
import type { CarouselApi } from "@/components/ui/carousel"

export function useVisibleCarousel(api: CarouselApi) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!api) return
    let inView = false
    const sync = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.15
      sync()
    }, { threshold: 0.15 })
    observer.observe(api.rootNode())
    document.addEventListener("visibilitychange", sync)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [api])
  return visible
}
