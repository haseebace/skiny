"use client"

import { useState, useRef, useLayoutEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { AnimatedCheckmark } from "@/components/ui/animated-checkmark"
import { AnimateIcon } from "@/components/animate-ui/icons/icon"
import { ArrowLeft as ArrowLeftAnimated } from "@/components/animate-ui/icons/arrow-left"
import { ArrowRight as ArrowRightAnimated } from "@/components/animate-ui/icons/arrow-right"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Header } from "@/components/layout/header"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "@/lib/utils"
import { useQuestionnaire } from "@/hooks/use-questionnaire"
import {
  SKIN_TYPE_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  CONCERN_OPTIONS,
  GOAL_OPTIONS,
  BUDGET_OPTIONS,
  SENSITIVITY_OPTIONS,
} from "@/types/questionnaire"

const steps = [
  { id: "skin-type", title: "Skin type", field: "skinType" as const },
  { id: "experience", title: "Experience", field: "experienceLevel" as const },
  { id: "concerns", title: "Concerns", field: "concerns" as const },
  { id: "goals", title: "Goals", field: "goals" as const },
  { id: "time", title: "Schedule", field: "timeAvailable" as const },
  { id: "budget", title: "Budget", field: "budget" as const },
  {
    id: "sensitivities",
    title: "Sensitivities",
    field: "sensitivities" as const,
  },
]

export default function QuestionnairePage() {
  const router = useRouter()
  const shouldReduce = usePrefersReducedMotion()
  const {
    answers,
    setSkinType,
    setExperienceLevel,
    toggleConcern,
    toggleGoal,
    setTimeMorning,
    setTimeEvening,
    setBudget,
    toggleSensitivity,
  } = useQuestionnaire()

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(0)
  const innerRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | "auto">("auto")

  useLayoutEffect(() => {
    const node = innerRef.current
    if (!node) return

    const update = () => {
      setHeight(node.scrollHeight)
    }

    update()

    const observer = new ResizeObserver(update)
    observer.observe(node)

    return () => observer.disconnect()
  }, [step])

  const progress = ((step + 1) / steps.length) * 100

  function canProceed() {
    const field = steps[step].field
    if (field === "skinType") return answers.skinType !== null
    if (field === "experienceLevel") return answers.experienceLevel !== null
    if (field === "concerns") return answers.concerns.length > 0
    if (field === "goals") return answers.goals.length > 0
    if (field === "timeAvailable")
      return answers.timeAvailable.morning || answers.timeAvailable.evening
    if (field === "budget") return answers.budget !== null
    if (field === "sensitivities") return answers.sensitivities.length > 0
    return false
  }

  function next() {
    if (!canProceed()) return
    if (step < steps.length - 1) {
      setDirection(1)
      setStep((s) => s + 1)
    } else {
      router.push("/routine")
    }
  }

  function back() {
    if (step > 0) {
      setDirection(-1)
      setStep((s) => s - 1)
    }
  }

  const transition = shouldReduce
    ? { duration: 0 }
    : { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const }

  const transitionSlow = shouldReduce
    ? { duration: 0 }
    : ({ duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } as const)

  const transitionMid = shouldReduce
    ? { duration: 0 }
    : ({ duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } as const)

  const variants = {
    enter: {
      scale: shouldReduce ? 1 : 0.985,
      opacity: 0,
      filter: "blur(3px)",
      zIndex: 1,
    },
    center: {
      scale: 1,
      opacity: 1,
      filter: "blur(0px)",
      zIndex: 2,
      transition: {
        staggerChildren: shouldReduce ? 0 : 0.08,
        delayChildren: shouldReduce ? 0 : 0.08,
      },
    },
    exit: {
      scale: shouldReduce ? 1 : 0.985,
      opacity: 0,
      filter: "blur(2px)",
      zIndex: 1,
    },
  }

  const itemVariants = {
    enter: {
      scale: shouldReduce ? 1 : 0.985,
      opacity: 0,
      filter: shouldReduce ? "blur(0px)" : "blur(2px)",
    },
    center: {
      scale: 1,
      opacity: 1,
      filter: "blur(0px)",
    },
    exit: {
      scale: shouldReduce ? 1 : 0.985,
      opacity: 0,
      filter: shouldReduce ? "blur(0px)" : "blur(1px)",
    },
  }

  const progressLabel = steps[step].title

  return (
    <div className="relative min-h-screen bg-canvas">
      <Header />

      <main className="relative px-6 py-12 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10">
            <div className="mb-3 flex items-center justify-between text-sm">
              <div className="relative min-h-[1.25rem]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={step}
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: shouldReduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 15 },
                    }}
                    exit={{
                      opacity: 0,
                      y: -8,
                      filter: "blur(4px)",
                      transition: { duration: 0.12 },
                    }}
                    className="block font-semibold text-ink"
                  >
                    {progressLabel}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-steel">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={step}
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: shouldReduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 15 },
                    }}
                    exit={{
                      opacity: 0,
                      y: -8,
                      filter: "blur(4px)",
                      transition: { duration: 0.12 },
                    }}
                    className="inline-block"
                  >
                    {step + 1}
                  </motion.span>
                </AnimatePresence>{" "}
                of {steps.length}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-soft"
            >
              <motion.div
                className="h-full origin-left rounded-full bg-ink"
                initial={false}
                animate={{ scaleX: progress / 100 }}
                transition={
                  shouldReduce
                    ? { duration: 0 }
                    : {
                        duration: 0.8,
                        ease: [0.22, 1, 0.36, 1] as const,
                      }
                }
              />
            </div>
          </div>

          <div className="grid w-full items-start gap-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <div className="hidden items-center justify-center sm:flex">
              {step > 0 ? (
                <Button
                  variant="outline"
                  size="icon-lg"
                  onClick={back}
                  aria-label="Back"
                  className="relative rounded-full p-[30px] text-steel hover:bg-surface hover:text-ink"
                >
                  <AnimateIcon animateOnHover className="absolute inset-0 flex items-center justify-center">
                    <ArrowLeftAnimated size={32} className="size-8" />
                  </AnimateIcon>
                </Button>
              ) : (
                <div className="h-[92px] w-[62px]" />
              )}
            </div>

            <Card className="overflow-hidden rounded-3xl bg-card shadow-card">
              <CardHeader className="px-6 pt-8 pb-4 sm:px-10 sm:pt-10">
                <CardTitle className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={step}
                      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: shouldReduce
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 500, damping: 15 },
                      }}
                      exit={{
                        opacity: 0,
                        y: -8,
                        filter: "blur(4px)",
                        transition: { duration: 0.12 },
                      }}
                      className="block"
                    >
                      {step === 0 && "What is your skin type?"}
                      {step === 1 && "How experienced are you with skincare?"}
                      {step === 2 && "What are your main concerns?"}
                      {step === 3 && "What are your skincare goals?"}
                      {step === 4 && "When do you do your routine?"}
                      {step === 5 && "What is your product budget?"}
                      {step === 6 && "Any ingredients you want to avoid?"}
                    </motion.span>
                  </AnimatePresence>
                </CardTitle>
                <CardDescription className="text-base text-steel">
                  {step === 2 || step === 3 || step === 4 || step === 6
                    ? "Select all that apply."
                    : "Choose the option that fits you best."}
                </CardDescription>
              </CardHeader>

              <CardContent className="px-6 pb-8 sm:px-10 sm:pb-10">
                <motion.div
                  className="relative overflow-hidden"
                  animate={{ height: height === "auto" ? undefined : height }}
                  transition={transitionSlow}
                >
                  <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                      ref={innerRef}
                      key={step}
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={transitionMid}
                      className="absolute inset-x-0 top-0 space-y-3"
                    >
                      {step === 0 &&
                        SKIN_TYPE_OPTIONS.map((option) => (
                          <motion.button
                            variants={itemVariants}
                            key={option.value}
                            onClick={() => setSkinType(option.value)}
                            role="radio"
                            aria-checked={answers.skinType === option.value}
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                              answers.skinType === option.value
                                ? "border-ink bg-card"
                                : "border-hairline bg-card hover:border-steel/50"
                            )}
                          >
                            <div>
                              <p className="font-semibold">{option.label}</p>
                              {option.description && (
                                <p
                                  className={cn(
                                    "text-sm text-steel"
                                  )}
                                >
                                  {option.description}
                                </p>
                              )}
                            </div>
                              <AnimatedCheckmark
                                checked={answers.skinType === option.value}
                                variant="circle"
                              />
                          </motion.button>
                        ))}

{step === 1 &&
                        EXPERIENCE_LEVEL_OPTIONS.map((option) => (
                          <motion.button
                            variants={itemVariants}
                            key={option.value}
                            onClick={() => setExperienceLevel(option.value)}
                            role="radio"
                            aria-checked={
                              answers.experienceLevel === option.value
                            }
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                              answers.experienceLevel === option.value
                                ? "border-ink bg-card"
                                : "border-hairline bg-card hover:border-steel/50"
                            )}
                          >
                            <div>
                              <p className="font-semibold">{option.label}</p>
                              {option.description && (
                                <p
                                  className={cn(
                                    "text-sm text-steel"
                                  )}
                                >
                                  {option.description}
                                </p>
                              )}
                            </div>
                              <AnimatedCheckmark
                                checked={answers.experienceLevel === option.value}
                                variant="circle"
                              />
                          </motion.button>
                        ))}

{step === 2 &&
                        CONCERN_OPTIONS.map((option) => {
                          const selected = answers.concerns.includes(
                            option.value
                          )
                          return (
                            <motion.button
                              variants={itemVariants}
                              key={option.value}
                              onClick={() => toggleConcern(option.value)}
                              role="checkbox"
                              aria-checked={selected}
                              className={cn(
                                "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                                selected
                                  ? "border-ink bg-card"
                                  : "border-hairline bg-card hover:border-steel/50"
                              )}
                            >
                              <p className="font-semibold">{option.label}</p>
                                                            <AnimatedCheckmark checked={selected} variant="circle" />
                            </motion.button>
                          )
                        })}

                      {step === 3 &&
                        GOAL_OPTIONS.map((option) => {
                          const selected = answers.goals.includes(option.value)
                          return (
                            <motion.button
                              variants={itemVariants}
                              key={option.value}
                              onClick={() => toggleGoal(option.value)}
                              role="checkbox"
                              aria-checked={selected}
                              className={cn(
                                "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                                selected
                                  ? "border-ink bg-card"
                                  : "border-hairline bg-card hover:border-steel/50"
                              )}
                            >
                              <div>
                                <p className="font-semibold">{option.label}</p>
                                {option.description && (
                                  <p
                                    className={cn(
                                      "text-sm text-steel"
                                    )}
                                  >
                                    {option.description}
                                  </p>
                                )}
                              </div>
                                                            <AnimatedCheckmark checked={selected} variant="circle" />
                            </motion.button>
                          )
                        })}

                      {step === 4 && (
                        <>
                          <motion.button
                            variants={itemVariants}
                            onClick={() =>
                              setTimeMorning(!answers.timeAvailable.morning)
                            }
                            role="checkbox"
                            aria-checked={answers.timeAvailable.morning}
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                              answers.timeAvailable.morning
                                ? "border-ink bg-card"
                                : "border-hairline bg-card hover:border-steel/50"
                            )}
                          >
                            <div>
                              <p className="font-semibold">Morning</p>
                              <p
                                className={cn(
                                  "text-sm",
                                  answers.timeAvailable.morning
                                    ?                                       "text-steel"
                                    : "text-steel"
                                )}
                              >
                                Cleanse, treat, protect — start the day fresh
                              </p>
                            </div>
                            <AnimatedCheckmark
                              checked={answers.timeAvailable.morning}
                              variant="circle"
                            />
                          </motion.button>
                          <motion.button
                            variants={itemVariants}
                            onClick={() =>
                              setTimeEvening(!answers.timeAvailable.evening)
                            }
                            role="checkbox"
                            aria-checked={answers.timeAvailable.evening}
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                              answers.timeAvailable.evening
                                ? "border-ink bg-card"
                                : "border-hairline bg-card hover:border-steel/50"
                            )}
                          >
                            <div>
                              <p className="font-semibold">Evening</p>
                              <p
                                className={cn(
                                  "text-sm",
                                  answers.timeAvailable.evening
                                    ?                                       "text-steel"
                                    : "text-steel"
                                )}
                              >
                                Repair, renew, and unwind before bed
                              </p>
                            </div>
                            <AnimatedCheckmark
                              checked={answers.timeAvailable.evening}
                              variant="circle"
                            />
                          </motion.button>
                        </>
                      )}

                      {step === 5 &&
                        BUDGET_OPTIONS.map((option) => (
                          <motion.button
                            variants={itemVariants}
                            key={option.value}
                            onClick={() => setBudget(option.value)}
                            role="radio"
                            aria-checked={answers.budget === option.value}
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                              answers.budget === option.value
                                ? "border-ink bg-card"
                                : "border-hairline bg-card hover:border-steel/50"
                            )}
                          >
                            <div>
                              <p className="font-semibold">{option.label}</p>
                              {option.description && (
                                <p
                                  className={cn(
                                    "text-sm",
                                    answers.budget === option.value
                                      ?                                       "text-steel"
                                      : "text-steel"
                                  )}
                                >
                                  {option.description}
                                </p>
                              )}
                            </div>
                              <AnimatedCheckmark
                                checked={answers.budget === option.value}
                                variant="circle"
                              />
                          </motion.button>
                        ))}

                      {step === 6 &&
                        SENSITIVITY_OPTIONS.map((option) => {
                          const selected = answers.sensitivities.includes(
                            option.value
                          )
                          return (
                            <motion.button
                              variants={itemVariants}
                              key={option.value}
                              onClick={() => toggleSensitivity(option.value)}
                              role="checkbox"
                              aria-checked={selected}
                              className={cn(
                                "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-brand-blue-deep/40 focus-visible:outline-none",
                                selected
                                  ? "border-ink bg-card"
                                  : "border-hairline bg-card hover:border-steel/50"
                              )}
                            >
                              <p className="font-semibold">{option.label}</p>
                                                            <AnimatedCheckmark checked={selected} variant="circle" />
                            </motion.button>
                          )
                        })}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </CardContent>
              <div className="flex gap-6 border-t border-hairline-soft px-6 py-4 sm:hidden sm:px-10">
                {step > 0 ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={back}
                    className="flex-1 border-hairline px-8 text-steel hover:bg-surface hover:text-ink"
                  >
                    <ArrowLeft className="mr-2 size-4" />
                    Back
                  </Button>
                ) : (
                  <div className="flex-1" />
                )}
                <Button
                  onClick={next}
                  size="sm"
                  disabled={!canProceed()}
                  className="flex-1 bg-ink px-8 text-canvas hover:bg-charcoal disabled:opacity-40"
                >
                  {step === steps.length - 1 ? "Generate routine" : "Next"}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            </Card>

            <div className="hidden items-center justify-center sm:flex">
              <Button
                onClick={next}
                size="icon-lg"
                disabled={!canProceed()}
                aria-label={
                  step === steps.length - 1 ? "Generate routine" : "Next"
                }
                className="relative rounded-full p-[30px] text-canvas hover:bg-charcoal disabled:opacity-40"
              >
                <AnimateIcon animateOnHover className="absolute inset-0 flex items-center justify-center">
                    <ArrowRightAnimated size={32} className="size-8" />
                </AnimateIcon>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
