"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowRight, Droplets, Shield, Clock, Sparkles, Smartphone } from "lucide-react"

import { Button } from "@/components/ui/button"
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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const containerVariantsInstant = {
  hidden: { opacity: 1 },
  visible: { opacity: 1 },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
  },
}

const itemVariantsInstant = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
}

const floatVariants = {
  hidden: { opacity: 0, y: 24, rotate: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.6,
    },
  },
}

const floatVariantsRight = {
  hidden: { opacity: 0, y: 24, rotate: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.8,
    },
  },
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const

const features = [
  {
    icon: Droplets,
    title: "Skin-first analysis",
    description:
      "Tell us about your skin type, concerns, and sensitivities. We translate biology into a routine that fits you.",
    color: "bg-brand-coral",
  },
  {
    icon: Clock,
    title: "Built for your schedule",
    description:
      "Whether you have two minutes or twenty, every routine is paced to the time you actually have.",
    color: "bg-brand-blue",
  },
  {
    icon: Shield,
    title: "Sensitivity aware",
    description:
      "Fragrance-free, acid-averse, retinol-curious? We factor in what your skin can handle.",
    color: "bg-brand-magenta",
  },
]

export default function HomePage() {
  const shouldReduce = usePrefersReducedMotion()

  const cv = shouldReduce ? containerVariantsInstant : containerVariants
  const iv = shouldReduce ? itemVariantsInstant : itemVariants
  const fv = shouldReduce ? { ...floatVariants, hidden: { opacity: 1, y: 0, rotate: 0 } } : floatVariants
  const fvr = shouldReduce ? { ...floatVariantsRight, hidden: { opacity: 1, y: 0, rotate: 0 } } : floatVariantsRight

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas">
      <Header />

      <main className="relative">
        {/* Hero */}
        <section className="relative px-6 pt-20 pb-24 lg:px-8 lg:pt-28 lg:pb-32">
          <div className="mx-auto max-w-7xl">
            <motion.div
              variants={cv}
              initial="hidden"
              animate="visible"
              className="relative flex flex-col items-center text-center"
            >
              <motion.div
                variants={iv}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas/70 px-4 py-1.5 backdrop-blur-sm"
              >
                <Sparkles className="size-4 text-brand-coral" />
                <span className="text-xs font-semibold tracking-wide text-steel uppercase">
                  Prototype v0.1
                </span>
              </motion.div>

              <motion.h1
                variants={iv}
                className="max-w-4xl text-5xl leading-[1.05] font-semibold tracking-tight text-balance text-ink sm:text-6xl md:text-7xl lg:text-8xl"
              >
                Skincare that knows{" "}
                <span className="relative inline-block">
                  you
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-brand-coral"
                    viewBox="0 0 200 12"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 8C50 2 150 2 198 8"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </motion.h1>

              <motion.p
                variants={iv}
                className="mt-8 max-w-xl text-lg leading-relaxed text-slate sm:text-xl"
              >
                Answer a few questions and get a personalized AM/PM routine
                tuned to your skin, your goals, and the minutes you have.
              </motion.p>

              <motion.div
                variants={iv}
                className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
              >
                <Button
                  asChild
                  size="lg"
                  className="w-full py-7 sm:w-auto bg-ink text-canvas hover:bg-charcoal"
                >
                  <Link href="/questionnaire">
                    Build your routine
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full py-7 sm:w-auto border-ink text-ink hover:bg-ink hover:text-canvas"
                >
                  <a href="#how-it-works">
                    See how it works
                  </a>
                </Button>
              </motion.div>

              {/* Floating cards */}
              <motion.div
                variants={fv}
                className="absolute top-8 -left-4 hidden w-56 rotate-[-6deg] rounded-3xl bg-card p-5 shadow-float lg:block"
              >
                <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-brand-coral/10">
                  <Droplets className="size-5 text-brand-coral" />
                </div>
                <p className="text-sm font-semibold text-ink">
                  Hydration focus
                </p>
                <p className="text-xs text-steel">Dry / sensitive skin</p>
              </motion.div>

              <motion.div
                variants={fvr}
                className="absolute top-24 -right-8 hidden w-56 rotate-[5deg] rounded-3xl bg-card p-5 shadow-float lg:block"
              >
                <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-brand-blue/10">
                  <Shield className="size-5 text-brand-blue" />
                </div>
                <p className="text-sm font-semibold text-ink">SPF reminder</p>
                <p className="text-xs text-steel">Every morning, 30+</p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="relative px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={shouldReduce ? { duration: 0 } : { duration: 0.8, ease: EASE_OUT }}
              className="mb-16 text-center"
            >
              <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl">
                Three minutes to clarity
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-steel">
                No 12-step routines. No guesswork. Just the steps your skin
                needs.
              </p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={cv}
              className="grid gap-6 md:grid-cols-3"
            >
              {features.map((feature, index) => (
                <motion.div key={feature.title} variants={iv}>
                  <Card className="group h-full rounded-3xl bg-card transition-shadow duration-300 hover:shadow-card-hover">
                    <CardHeader>
                      <div
                        className={cn(
                          "mb-4 flex size-12 items-center justify-center rounded-2xl text-canvas transition-transform duration-300 group-hover:scale-110",
                          feature.color
                        )}
                      >
                        <feature.icon className="size-6" />
                      </div>
                      <CardTitle className="text-xl font-semibold text-ink">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base leading-relaxed text-steel">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* iOS promo */}
        <section className="relative px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={shouldReduce ? { duration: 0 } : { duration: 0.8, ease: EASE_OUT }}
              className="relative overflow-hidden rounded-[32px] bg-card shadow-card"
            >
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={cv}
                className="grid gap-10 md:grid-cols-2 md:gap-16"
              >
                <div className="flex flex-col justify-center px-8 py-12 sm:px-12 sm:py-16">
                  <motion.div
                    variants={iv}
                    className="mb-6 inline-flex size-12 items-center justify-center rounded-2xl bg-brand-coral/10"
                  >
                    <Smartphone className="size-6 text-brand-coral" />
                  </motion.div>
                  <motion.h2
                    variants={iv}
                    className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
                  >
                    Skiny on iOS
                  </motion.h2>
                  <motion.p
                    variants={iv}
                    className="mt-4 max-w-md text-lg leading-relaxed text-steel"
                  >
                    Download the app for a smoother mobile experience. Your routines, reminders, and personalized skincare — right in your pocket.
                  </motion.p>
                  <motion.div
                    variants={iv}
                    className="mt-8 flex flex-col gap-3 sm:flex-row"
                  >
                    <Button
                      asChild
                      size="lg"
                      className="bg-ink text-canvas hover:bg-charcoal"
                    >
                      <a href="#" className="inline-flex items-center">
                        <Image src="https://thesvg.org/icons/apple/default.svg" alt="Apple" width={24} height={24} className="mr-2 size-6" />
                        Download on the App Store
                      </a>
                    </Button>
                    <p className="flex items-center text-xs text-stone">
                      iOS 16+. Free, no ads. Built with care.
                    </p>
                  </motion.div>
                </div>

                <motion.div
                  variants={iv}
                  className="relative hidden items-end justify-center md:flex overflow-hidden"
                >
                  <div className="absolute top-0 right-0 size-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-brand-blue/5 blur-2xl" />
                  <div className="absolute bottom-0 left-0 size-48 -translate-x-1/4 translate-y-1/4 rounded-full bg-brand-coral/5 blur-2xl" />
                  <div className="relative mx-8 mt-8 flex h-80 w-44 items-end justify-center rounded-[28px] border-[3px] border-ink bg-canvas p-2 pb-6 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.15)]">
                    <div className="flex w-full flex-col items-center gap-3">
                      <div className="size-12 rounded-2xl bg-brand-coral/10 flex items-center justify-center">
                        <Sparkles className="size-5 text-brand-coral" />
                      </div>
                      <div className="h-1.5 w-16 rounded-full bg-ink" />
                      <div className="h-1.5 w-24 rounded-full bg-surface-soft" />
                      <div className="h-1.5 w-20 rounded-full bg-surface-soft" />
                      <div className="mt-2 h-8 w-full rounded-lg bg-ink" />
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* CTA strip */}
        <section className="relative px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={shouldReduce ? { duration: 0 } : { duration: 0.8, ease: EASE_OUT }}
              className="relative overflow-hidden rounded-[32px] bg-ink px-8 py-16 text-center text-canvas sm:px-16 sm:py-24"
            >
              <div className="absolute -top-24 -right-24 size-48 rounded-full bg-brand-coral/20 blur-2xl" />
              <div className="absolute -bottom-24 -left-24 size-48 rounded-full bg-brand-blue/20 blur-2xl" />

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={cv}
                className="relative"
              >
                <motion.h2
                  variants={iv}
                  className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl"
                >
                  Ready to meet your routine?
                </motion.h2>
                <motion.p
                  variants={iv}
                  className="mx-auto mt-4 max-w-lg text-canvas/70"
                >
                  Start the questionnaire. It takes under three minutes and
                  costs nothing.
                </motion.p>
                <motion.div variants={iv} className="mt-8">
                  <Button
                    asChild
                    size="lg"
                    className="bg-canvas text-ink hover:bg-surface"
                  >
                    <Link href="/questionnaire">
                      Start questionnaire
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-hairline-soft px-6 py-12 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-steel">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-ink sm:text-lg sm:font-semibold">Skiny</span>
          </div>
          <nav className="flex items-center gap-x-4">
            <Link
              href="/privacy"
              className="transition-colors hover:text-ink"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-ink"
            >
              Terms
            </Link>
            <Link
              href="/cookies"
              className="transition-colors hover:text-ink"
            >
              Cookies
            </Link>
          </nav>
          <p className="text-xs">
            © {new Date().getFullYear()} Skiny.
          </p>
        </div>
      </footer>
    </div>
  )
}
