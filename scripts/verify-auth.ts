import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false } })
// Simulates the browser client our app uses
const anon = createClient(url, anonKey, { auth: { autoRefreshToken: false } })

const suffix = Math.random().toString(36).slice(2, 8)
const testEmail = `auth-test-${suffix}@skiny.dev`
const testPassword = "TestPass123!"

let passed = 0
let failed = 0
const check = (name: string, ok: boolean, detail = "") => {
  const mark = ok ? "PASS" : "FAIL"
  console.log(`  [${mark}] ${name}${detail ? ` — ${detail}` : ""}`)
  ok ? passed++ : failed++
}

const cleanup = async (userId?: string) => {
  if (userId) await admin.auth.admin.deleteUser(userId)
  else {
    const { data } = await admin.auth.admin.listUsers()
    const u = data.users.find((x) => x.email === testEmail)
    if (u) await admin.auth.admin.deleteUser(u.id)
  }
}

const main = async () => {
  console.log("\n1. Sign up with email/password")
  const { data: signUpData, error: signUpErr } = await anon.auth.signUp({
    email: testEmail,
    password: testPassword,
  })
  check("signUp succeeds", !signUpErr, signUpErr?.message ?? `user: ${signUpData.user?.id?.slice(0, 8) ?? "none"}`)
  if (signUpErr) return
  const userId = signUpData.user?.id
  check("Session created immediately (auto-confirm)", !!signUpData.session, signUpData.session ? "has session" : "no session (email confirm needed)")

  console.log("\n2. Profile auto-created on signup")
  await new Promise((r) => setTimeout(r, 500))
  const { data: profile } = await admin.from("profiles").select("*").eq("id", userId).maybeSingle()
  check("Profile row exists", !!profile, profile ? `id=${profile.id.slice(0, 8)}` : "no row")

  console.log("\n3. Sign out")
  const { error: signOutErr } = await anon.auth.signOut()
  check("signOut succeeds", !signOutErr, signOutErr?.message ?? "signed out")
  const { data: postSignOut } = await anon.auth.getUser()
  check("User is null after signout", !postSignOut.user, postSignOut.user ? "still has user" : "no user")

  console.log("\n4. Log in with email/password")
  const { data: signInData, error: signInErr } = await anon.auth.signInWithPassword({
    email: testEmail,
    password: testPassword,
  })
  check("signInWithPassword succeeds", !signInErr, signInErr?.message ?? "signed in")
  check("User object returned", !!signInData.user, signInData.user?.id?.slice(0, 8) ?? "no user")
  check("Session established", !!signInData.session, signInData.session ? "has session" : "no session")

  console.log("\n5. RLS: authenticated user can read own profile")
  const { data: ownProfile, error: profileErr } = await anon.from("profiles").select("*").eq("id", userId).maybeSingle()
  check("Can read own profile via anon client", !profileErr && !!ownProfile, profileErr?.message ?? "profile visible")

  console.log(`\nResult: ${passed} passed, ${failed} failed`)
  await cleanup(userId)
  console.log("Cleaned up test user.")
}

main().catch((e) => { console.error(e); process.exit(1) })
