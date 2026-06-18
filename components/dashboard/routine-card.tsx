"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Sun, Moon, Pencil, Trash2, Check, X } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { updateRoutineTitle } from "@/actions/update-routine"
import { deleteRoutine } from "@/actions/delete-routine"

interface SavedStep {
  id: string
  routine_id: string
  name: string
  category: string
  description: string | null
  product_suggestion: string | null
  time_of_day: string
  order: number
}

interface SavedRoutine {
  id: string
  user_id: string
  questionnaire_id: string
  title: string
  description: string | null
  created_at: string
  updated_at: string | null
  routine_steps: SavedStep[]
}

interface RoutineCardProps {
  routine: SavedRoutine
}

export function RoutineCard({ routine }: RoutineCardProps) {
  const shouldReduce = usePrefersReducedMotion()
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(routine.title)
  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const amSteps = routine.routine_steps.filter(
    (s) => s.time_of_day === "am" || s.time_of_day === "both"
  )
  const pmSteps = routine.routine_steps.filter(
    (s) => s.time_of_day === "pm" || s.time_of_day === "both"
  )

  const createdDate = new Date(routine.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

  async function handleSaveTitle() {
    if (title.trim() === routine.title) {
      setEditing(false)
      return
    }
    setSaving(true)
    try {
      await updateRoutineTitle(routine.id, title.trim())
      setEditing(false)
    } catch {
      setTitle(routine.title)
    }
    setSaving(false)
  }

  function handleCancelEdit() {
    setTitle(routine.title)
    setEditing(false)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteRoutine(routine.id)
    } catch {
      // handled by server revalidation
    }
    setDeleting(false)
    setDeleteOpen(false)
  }

  return (
    <>
      <Card className="rounded-2xl border-0 bg-card shadow-[0_2px_12px_-8px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_16px_-8px_rgba(0,0,0,0.1)]">
        <CardHeader className="px-5 pt-5 pb-3 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {editing ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-9 rounded-lg border-hairline text-base font-semibold text-ink"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveTitle()
                      if (e.key === "Escape") handleCancelEdit()
                    }}
                    disabled={saving}
                  />
                  <button
                    onClick={handleSaveTitle}
                    disabled={saving}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-canvas hover:bg-charcoal"
                  >
                    <Check className="size-3.5" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-hairline text-steel hover:text-ink"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <h3 className="text-lg font-semibold text-ink">{title}</h3>
              )}
              {routine.description && (
                <p className="mt-0.5 line-clamp-1 text-sm text-steel">
                  {routine.description}
                </p>
              )}
              <p className="mt-1 text-xs text-stone">{createdDate}</p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => setEditing(true)}
                className="flex size-8 items-center justify-center rounded-full text-steel transition-colors hover:bg-surface hover:text-ink"
              >
                <Pencil className="size-3.5" />
              </button>
              <button
                onClick={() => setDeleteOpen(true)}
                className="flex size-8 items-center justify-center rounded-full text-steel transition-colors hover:bg-brand-coral/10 hover:text-brand-coral"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        </CardHeader>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center justify-center gap-1.5 px-5 pt-1 pb-4 text-xs font-medium text-steel transition-colors hover:text-ink sm:px-6"
        >
          {expanded ? "Hide steps" : "Show steps"}
          <motion.span
            animate={{ rotate: shouldReduce ? 0 : expanded ? 180 : 0 }}
            transition={shouldReduce ? { duration: 0 } : { duration: 0.2 }}
          >
            <ChevronDown className="size-3" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={
                shouldReduce ? { opacity: 1 } : { height: 0, opacity: 0 }
              }
              animate={
                shouldReduce ? { opacity: 1 } : { height: "auto", opacity: 1 }
              }
              exit={shouldReduce ? { opacity: 1 } : { height: 0, opacity: 0 }}
              transition={
                shouldReduce
                  ? { duration: 0 }
                  : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
              }
              className="overflow-hidden"
            >
              <CardContent className="px-5 pb-5 sm:px-6">
                <div className="grid gap-5 md:grid-cols-2">
                  {amSteps.length > 0 && (
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <Sun className="size-4 text-brand-coral" />
                        <span className="text-sm font-semibold text-ink">
                          Morning ({amSteps.length})
                        </span>
                      </div>
                      <ol className="space-y-2.5">
                        {amSteps
                          .sort((a, b) => a.order - b.order)
                          .map((step, i) => (
                            <li key={step.id} className="flex gap-3 text-sm">
                              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-medium text-steel">
                                {i + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="font-medium text-ink">
                                  {step.name}
                                </p>
                                {step.description && (
                                  <p className="text-steel">
                                    {step.description}
                                  </p>
                                )}
                              </div>
                            </li>
                          ))}
                      </ol>
                    </div>
                  )}
                  {pmSteps.length > 0 && (
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <Moon className="size-4 text-brand-blue" />
                        <span className="text-sm font-semibold text-ink">
                          Evening ({pmSteps.length})
                        </span>
                      </div>
                      <ol className="space-y-2.5">
                        {pmSteps
                          .sort((a, b) => a.order - b.order)
                          .map((step, i) => (
                            <li key={step.id} className="flex gap-3 text-sm">
                              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-medium text-steel">
                                {i + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="font-medium text-ink">
                                  {step.name}
                                </p>
                                {step.description && (
                                  <p className="text-steel">
                                    {step.description}
                                  </p>
                                )}
                              </div>
                            </li>
                          ))}
                      </ol>
                    </div>
                  )}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl border-hairline sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-ink">
              Delete routine
            </DialogTitle>
            <DialogDescription className="text-steel">
              Are you sure you want to delete &ldquo;{routine.title}&rdquo;?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="text-ink"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleDelete}
              disabled={deleting}
              className="bg-brand-coral text-white hover:bg-brand-coral/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
