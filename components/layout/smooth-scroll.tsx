"use client"

import { useEffect, useState } from "react"
import Lenis from "lenis"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const shouldReduce = usePrefersReducedMotion()
  const [isTouch, setIsTouch] = useState(true)

  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches)
  }, [])

  useEffect(() => {
    if (shouldReduce || isTouch) return

    const wrapper = document.querySelector<HTMLDivElement>("[data-lenis-wrapper]")!
    const content = wrapper.firstElementChild as HTMLElement

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement
      const anchor = target.closest<HTMLAnchorElement>("a[href^='#']")
      if (!anchor) return

      const id = anchor.getAttribute("href")!.slice(1)
      const el = document.getElementById(id)
      if (el) {
        e.preventDefault()
        lenis.scrollTo(el, { offset: -80 })
      }
    }

    document.addEventListener("click", onClick)

    const raf = (time: number) => {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    requestAnimationFrame(raf)

    return () => {
      document.removeEventListener("click", onClick)
      lenis.destroy()
    }
  }, [shouldReduce, isTouch])

  if (isTouch) return <>{children}</>

  return (
    <div data-lenis-wrapper className="h-screen overflow-hidden">
      <div className="min-h-screen">{children}</div>
    </div>
  )
}
