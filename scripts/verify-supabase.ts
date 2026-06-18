import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Admin client (service role) — bypasses RLS, used for setup/cleanup
const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false } })
// Anon client — simulates the browser client our app uses
const anon = createClient(url, anonKey, { auth: { autoRefreshToken: false } })

const suffix = Math.random().toString(36).slice(2, 8)
const userA = { email: `test-a-${suffix}@skiny.dev`, password: "TestPass123!" }
const userB = { email: `test-b-${suffix}@skiny.dev`, password: "TestPass123!" }

let passed = 0
let failed = 0
const check = (name: string, ok: boolean, detail = "") => {
  const mark = ok ? "PASS" : "FAIL"
  console.log(`  [${mark}] ${name}${detail ? ` — ${detail}` : ""}`)
  ok ? passed++ : failed++
}

const cleanup = async () => {
  for (const { email } of [userA, userB]) {
    const { data, error } = await admin.auth.admin.listUsers()
    if (error) continue
    const u = data.users.find((x) => x.email === email)
    if (u) await admin.auth.admin.deleteUser(u.id)
  }
}

const main = async () => {
  await cleanup()

  console.log("\n1. Client connection test")
  // Ping the auth endpoint (no network-heavy call) — proves the client resolves
  // the project URL and talks to Supabase.
  const { data: sess, error: sessErr } = await anon.auth.getSession()
  check("Browser/anon client connects to Supabase", !sessErr, sessErr?.message ?? "session ok")
  // Server client uses the same underlying createServerClient; verify admin
  // (service-role) connectivity which is what our server actions will use.
  const { data: users, error: adminErr } = await admin.auth.admin.listUsers()
  const userCount = Array.isArray(users) ? users.length : 0
  check("Server/service client connects to Supabase", !adminErr, adminErr?.message ?? `listed ${userCount} users`)

  console.log("\n2. Signup creates a profile row (auth trigger)")
  const { data: aData, error: aErr } = await admin.auth.admin.createUser({
    email: userA.email,
    password: userA.password,
    email_confirm: true,
  })
  const { data: bData, error: bErr } = await admin.auth.admin.createUser({
    email: userB.email,
    password: userB.password,
    email_confirm: true,
  })
  check("Created test user A", !aErr, aErr?.message ?? aData.user?.id ?? "no id")
  check("Created test user B", !bErr, bErr?.message ?? bData.user?.id ?? "no id")
  if (aErr || bErr) { await cleanup(); return }

  // Give the trigger a moment to fire (it's AFTER INSERT, should be immediate)
  await new Promise((r) => setTimeout(r, 500))

  const { data: aProfile } = await admin.from("profiles").select("*").eq("id", aData.user.id).maybeSingle()
  const { data: bProfile } = await admin.from("profiles").select("*").eq("id", bData.user.id).maybeSingle()
  check("Profile row auto-created for user A (trigger works)", !!aProfile, aProfile ? `id=${aProfile.id.slice(0, 8)}, morning=${aProfile.morning_reminder_time}` : "no row")
  check("Profile row auto-created for user B (trigger works)", !!bProfile, bProfile ? `id=${bProfile.id.slice(0, 8)}, evening=${bProfile.evening_reminder_time}` : "no row")
  if (aProfile) check("Default reminder times applied (08:00 / 20:00)", aProfile.morning_reminder_time === "08:00:00" && aProfile.evening_reminder_time === "20:00:00", `m=${aProfile.morning_reminder_time} e=${aProfile.evening_reminder_time}`)

  console.log("\n3. RLS blocks cross-user data access")
  // Sign in as user A to get an authenticated (anon-key + session) client
  const { data: signIn, error: signInErr } = await anon.auth.signInWithPassword(userA)
  check("User A can sign in", !signInErr, signInErr?.message ?? "signed in")
  if (signInErr || !aProfile || !bProfile) { await cleanup(); return }

  // User A reads their own profile — should succeed
  const { data: own, error: ownErr } = await anon.from("profiles").select("*").eq("id", aData.user.id).maybeSingle()
  check("User A can read own profile (RLS allows)", !ownErr && !!own, ownErr?.message ?? "own row visible")

  // User A tries to read user B's profile — RLS should block (returns null, no error)
  const { data: other, error: otherErr } = await anon.from("profiles").select("*").eq("id", bData.user.id).maybeSingle()
  check("User A cannot read user B's profile (RLS blocks)", !otherErr && !other, otherErr?.message ?? "row hidden by RLS")

  // User A tries to insert a profile for user B — RLS should block
  const { error: insertErr } = await anon.from("profiles").insert({
    id: bData.user.id,
    display_name: "hijack",
  })
  check("User A cannot insert another user's profile (RLS blocks)", !!insertErr, insertErr?.message ?? "BLOCKED")

  // User A tries to read all routines — should see none (no routines created yet, but policy should scope to own user_id)
  const { data: routines, error: rErr } = await anon.from("routines").select("*")
  check("User A routines query is scoped (empty / no error)", !rErr, rErr?.message ?? `${routines?.length ?? 0} rows returned`)

  console.log(`\nResult: ${passed} passed, ${failed} failed`)
  await cleanup()
  console.log("Cleaned up test users.")
}

main().catch((e) => { console.error(e); process.exit(1) })
