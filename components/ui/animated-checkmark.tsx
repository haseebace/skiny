"use client"

import { motion } from "framer-motion"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"

interface AnimatedCheckmarkProps {
  checked: boolean
  variant?: "circle" | "square"
  className?: string
}

const drawVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1 },
}

export function AnimatedCheckmark({
  checked,
  variant = "circle",
  className,
}: AnimatedCheckmarkProps) {
  const shouldReduce = usePrefersReducedMotion()

  const isCircle = variant === "circle"

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      className={cn("shrink-0", className)}
    >
      {isCircle ? (
        <>
          <motion.circle
            cx="10"
            cy="10"
            r="8"
            fill="transparent"
            strokeWidth="1.5"
            stroke="currentColor"
            className="text-[#767676]/40"
          />
          <motion.circle
            cx="10"
            cy="10"
            r="8"
            fill="currentColor"
            className="text-ink"
            initial={shouldReduce ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
            animate={
              checked
                ? { scale: 1, opacity: 1 }
                : { scale: 0.6, opacity: 0 }
            }
            transition={
              shouldReduce
                ? { duration: 0 }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
          />
        </>
      ) : (
        <>
          <motion.rect
            x="2.5"
            y="2.5"
            width="15"
            height="15"
            rx="4"
            fill="transparent"
            strokeWidth="1.5"
            stroke="currentColor"
            className="text-[#767676]/40"
          />
          <motion.rect
            x="2.5"
            y="2.5"
            width="15"
            height="15"
            rx="4"
            fill="currentColor"
            className="text-ink"
            initial={shouldReduce ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
            animate={
              checked
                ? { scale: 1, opacity: 1 }
                : { scale: 0.8, opacity: 0 }
            }
            transition={
              shouldReduce
                ? { duration: 0 }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
          />
        </>
      )}

      <motion.path
        d="M5.5 10.5L8.5 13.5L14.5 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-canvas"
        variants={drawVariants}
        initial={shouldReduce ? "visible" : "hidden"}
        animate={checked ? "visible" : "hidden"}
        transition={
          shouldReduce
            ? { duration: 0 }
            : { duration: 0.25, ease: [0.22, 1, 0.36, 1], delay: 0.1 }
        }
      />
    </svg>
  )
}
