import { RoutineCard } from "@/components/dashboard/routine-card"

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

interface RoutineListProps {
  routines: SavedRoutine[]
}

export function RoutineList({ routines }: RoutineListProps) {
  if (routines.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      {routines.map((routine) => (
        <RoutineCard key={routine.id} routine={routine} />
      ))}
    </div>
  )
}
