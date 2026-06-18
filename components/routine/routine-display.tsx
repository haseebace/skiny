import { motion } from "framer-motion"
import { Sun, Moon } from "lucide-react"
import { RoutineTimeBlock } from "@/components/routine/routine-step-card"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"
import type { Routine } from "@/types/routine"

interface RoutineDisplayProps {
  routine: Routine
  showMorning: boolean
  showEvening: boolean
}

export function RoutineDisplay({ routine, showMorning, showEvening }: RoutineDisplayProps) {
  const shouldReduce = usePrefersReducedMotion()

  const hasMorning = showMorning && routine.amSteps.length > 0
  const hasEvening = showEvening && routine.pmSteps.length > 0
  const singleBlock = (hasMorning && !hasEvening) || (!hasMorning && hasEvening)

  return (
    <motion.div
      initial={shouldReduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduce ? { duration: 0 } : { duration: 0.5 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {routine.title}
        </h1>
        {routine.description && (
          <p className="mt-2 text-steel">{routine.description}</p>
        )}
      </div>

      <div className={cn("grid gap-6", singleBlock ? "md:grid-cols-1 md:justify-items-center" : "md:grid-cols-2")}>
        {hasMorning && (
          <RoutineTimeBlock
            title="Morning"
            icon={Sun}
            iconColor="text-brand-coral"
            bgColor="bg-brand-coral/10"
            steps={routine.amSteps}
          />
        )}
        {hasEvening && (
          <RoutineTimeBlock
            title="Evening"
            icon={Moon}
            iconColor="text-brand-blue"
            bgColor="bg-brand-blue/10"
            steps={routine.pmSteps}
          />
        )}
      </div>
    </motion.div>
  )
}
