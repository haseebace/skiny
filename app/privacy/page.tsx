import { LegalPage } from "@/components/legal/legal-page"

export const metadata = {
  title: "Privacy Policy — Skiny",
  description: "How Skiny collects, uses, and protects your personal information.",
}

const sections = [
  {
    title: "Information we collect",
    body: [
      "When you use Skiny, we collect the answers you provide to the questionnaire (skin type, concerns, goals, schedule, budget, and sensitivities). These are stored in your account and used only to generate your personalized routine.",
      "If you create an account, we store your email address, display name, and authentication metadata (e.g. sign-in method, last sign-in time). We do not collect any biometric data, even if you sign in with a biometric-enabled provider.",
      "We automatically receive standard technical information from your browser, including IP address, device type, and pages visited, for the purpose of keeping the service secure and improving it.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "We use your questionnaire answers to generate your skincare routine and to save it to your account when you choose to do so.",
      "We use your email address to sign you in, send you routine reminders if you opt in, and notify you of important account changes. We never sell your information or share it with third-party advertisers.",
      "We use aggregated, anonymized usage data to understand which features are working and where to focus improvements.",
    ],
  },
  {
    title: "Where your data is stored",
    body: [
      "Your data is stored in Supabase, a managed PostgreSQL service with row-level security enabled on every table. Each user can only read and write their own data — no one else, including Skiny staff, can access your routine answers or saved routines through the app.",
      "Generated routines from Google Gemini pass through our server for the duration of the request and are not stored on Google's side after the response is returned. We do not log your answers to external services.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "You can view, edit, or delete your saved routines at any time from your dashboard. You can delete your account and all associated data by contacting us; we will permanently remove your records within 30 days.",
      "You can request a copy of all data we hold about you by emailing our support address. We will respond within 30 days.",
      "If you are in the EU or UK, you have the right to lodge a complaint with your local data protection authority. We are happy to help resolve any concerns before that step.",
    ],
  },
  {
    title: "Cookies and local storage",
    body: [
      "Skiny uses a small number of strictly necessary cookies and localStorage entries to keep you signed in and to remember your questionnaire draft while you fill it out. We do not use third-party tracking cookies or advertising cookies.",
      "See our Cookie Policy for the full list.",
    ],
  },
  {
    title: "Children's privacy",
    body: [
      "Skiny is not intended for children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has created an account, please contact us and we will delete it.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "We may update this policy as the product evolves. We will notify you of material changes by email and by posting a notice in the app. The effective date at the top of this page reflects the most recent update.",
    ],
  },
  {
    title: "Contact",
    body: "If you have any questions about this policy or how your data is handled, please reach out to us at privacy@skiny.dev.",
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      description="Privacy Policy"
      title="How we handle your data"
      effectiveDate="January 1, 2026"
      intro="Skiny is built on the principle that your skincare data is yours. This policy explains exactly what we collect, why we collect it, and what we do — and do not do — with it."
      sections={sections}
    />
  )
}
