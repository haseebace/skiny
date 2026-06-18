import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Header } from "@/components/layout/header"

interface Section {
  title: string
  body: string | string[]
}

interface LegalPageProps {
  title: string
  description: string
  effectiveDate: string
  intro: string
  sections: Section[]
}

export function LegalPage({
  title,
  description,
  effectiveDate,
  intro,
  sections,
}: LegalPageProps) {
  return (
    <div className="relative min-h-screen bg-canvas">
      <Header />

      <main className="relative px-6 py-16 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-steel transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>

          <header className="mt-10">
            <p className="text-sm font-medium text-brand-coral">
              {description}
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-sm text-stone">
              Effective {effectiveDate}
            </p>
          </header>

          <div className="prose prose-stone mt-10 max-w-none">
            <p className="text-lg leading-relaxed text-slate">{intro}</p>

            {sections.map((section) => (
              <section key={section.title} className="mt-10">
                <h2 className="text-2xl font-semibold tracking-tight text-ink">
                  {section.title}
                </h2>
                {Array.isArray(section.body) ? (
                  <div className="mt-4 space-y-4 text-slate">
                    {section.body.map((paragraph, i) => (
                      <p key={i} className="leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 leading-relaxed text-slate">
                    {section.body}
                  </p>
                )}
              </section>
            ))}
          </div>

          <div className="mt-16 border-t border-hairline pt-8">
            <p className="text-sm text-steel">
              Have questions?{" "}
              <Link
                href="/"
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                Get in touch
              </Link>
              .
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-6 rounded-full border-ink px-6 text-ink hover:bg-ink hover:text-canvas"
            >
              <Link href="/">
                <ArrowLeft className="mr-2 size-4" />
                Back to home
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
