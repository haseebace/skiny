"use server"

import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Display name cannot be empty")
    .max(50, "Display name is too long")
    .nullable()
    .optional(),
  morningReminderTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid morning time format (HH:MM)"),
  eveningReminderTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid evening time format (HH:MM)"),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

export async function updateProfile(input: UpdateProfileInput) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error("Not authenticated")
  }

  // Validate fields
  const parsed = updateProfileSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((e) => e.message).join(", "))
  }

  const { displayName, morningReminderTime, eveningReminderTime } = parsed.data

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      morning_reminder_time: morningReminderTime,
      evening_reminder_time: eveningReminderTime,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)

  if (error) {
    throw error
  }

  revalidatePath("/profile")
  revalidatePath("/dashboard")

  return { success: true }
}
