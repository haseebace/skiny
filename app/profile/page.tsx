import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/layout/header"
import { ProfileForm } from "@/components/profile/profile-form"

async function getProfile() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (error) {
    // If profile is missing for some reason, we can return null
    return { user, profile: null }
  }

  return { user, profile }
}

export default async function ProfilePage() {
  const { user, profile } = await getProfile()

  return (
    <div className="relative min-h-screen bg-canvas">
      <Header />

      <main className="relative px-6 py-12 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl">
          <div className="mb-10">
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Account settings
            </h1>
            <p className="mt-2 text-steel">
              Manage your personal information and daily skincare notifications schedule.
            </p>
          </div>

          <ProfileForm profile={profile} email={user.email} />
        </div>
      </main>
    </div>
  )
}
