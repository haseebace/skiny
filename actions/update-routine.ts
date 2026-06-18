"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function updateRoutineTitle(routineId: string, title: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Not authenticated")

  const { error } = await supabase
    .from("routines")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", routineId)
    .eq("user_id", user.id)

  if (error) throw error

  revalidatePath("/dashboard")

  return { success: true }
}
