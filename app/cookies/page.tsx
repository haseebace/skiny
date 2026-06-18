import { LegalPage } from "@/components/legal/legal-page"

export const metadata = {
  title: "Cookie Policy — Skiny",
  description: "How Skiny uses cookies and browser storage.",
}

const sections = [
  {
    title: "What are cookies?",
    body: [
      "Cookies are small text files that websites ask your browser to store. Local storage is a similar browser feature that holds slightly larger values. Skiny uses both, but only for the essentials — we do not use advertising or third-party tracking cookies.",
    ],
  },
  {
    title: "Cookies and storage we use",
    body: [
      "Authentication cookies — Set by Supabase to keep you signed in. These are essential and cannot be disabled while you are signed in.",
      "Questionnaire draft — Stored in your browser's localStorage under the key 'skiny_questionnaire_draft'. This lets you close the questionnaire and come back without losing your progress. It contains only the answers you have entered; it is not sent to our servers until you choose to save or generate a routine.",
      "Theme preference — A small entry that remembers whether you prefer light or dark mode.",
    ],
  },
  {
    title: "What we do not use",
    body: [
      "We do not use Google Analytics, Meta Pixel, Hotjar, or any other third-party analytics or advertising tool. We do not embed social media trackers. We do not share cookie data with advertisers.",
    ],
  },
  {
    title: "Managing cookies",
    body: [
      "You can clear all cookies and localStorage for Skiny at any time through your browser's privacy settings. Doing so will sign you out and clear your questionnaire draft. Essential authentication cookies will be re-created the next time you sign in.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "If we add or remove any cookies or storage, we will update this page. The effective date at the top reflects the most recent change.",
    ],
  },
  {
    title: "Contact",
    body: "Questions about cookies and storage? Email us at privacy@skiny.dev.",
  },
]

export default function CookiesPage() {
  return (
    <LegalPage
      description="Cookie Policy"
      title="Cookies and browser storage"
      effectiveDate="January 1, 2026"
      intro="Skiny keeps cookies and browser storage to a minimum. Here is exactly what we set, why, and how to manage it."
      sections={sections}
    />
  )
}
