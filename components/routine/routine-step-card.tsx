import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"
import type { RoutineStep } from "@/types/routine"

interface RoutineStepCardProps {
  step: RoutineStep
  index: number
}

export function RoutineStepCard({ step, index }: RoutineStepCardProps) {
  const shouldReduce = usePrefersReducedMotion()
  return (
    <motion.li
      initial={shouldReduce ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={
        shouldReduce ? { duration: 0 } : { duration: 0.3, delay: index * 0.08 }
      }
      className="flex gap-4"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-steel">
        {index + 1}
      </span>
      <div>
        <p className="font-semibold text-ink">{step.name}</p>
        <p className="text-sm leading-relaxed text-steel">{step.description}</p>
        {step.productSuggestion && (
          <p className="mt-1 text-xs text-stone">{step.productSuggestion}</p>
        )}
      </div>
    </motion.li>
  )
}

interface RoutineTimeBlockProps {
  title: string
  icon: React.ElementType
  iconColor: string
  bgColor: string
  steps: RoutineStep[]
}

export function RoutineTimeBlock({
  title,
  icon: Icon,
  iconColor,
  bgColor,
  steps,
}: RoutineTimeBlockProps) {
  return (
    <Card className="rounded-3xl bg-card shadow-card">
      <CardHeader className="px-6 pt-6 pb-2 sm:px-8">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-full",
              bgColor
            )}
          >
            <Icon className={cn("size-5", iconColor)} />
          </div>
          <CardTitle className="text-xl font-semibold text-ink">
            {title}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-6 sm:px-8">
        <ol className="space-y-4">
          {steps.map((step, index) => (
            <RoutineStepCard
              key={`${step.name}-${index}`}
              step={step}
              index={index}
            />
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}
