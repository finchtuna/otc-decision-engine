import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <div className="max-w-lg space-y-6 animate-fade-in">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-5xl">
            OTC Decision Engine
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Conversational OTC guidance with telehealth-style follow-up and deterministic clinical safety checks.
          </p>
        </div>

        <div className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-1.5">
              <span className="text-success-500" aria-hidden="true">{"\u2713"}</span>
              37 conditions
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-success-500" aria-hidden="true">{"\u2713"}</span>
              Evidence-based
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-success-500" aria-hidden="true">{"\u2713"}</span>
              Safety-first
            </div>
          </div>
        </div>

        <Link
          href="/chat"
          className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-700 transition-all hover:shadow-xl hover:shadow-brand-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:bg-brand-500 dark:hover:bg-brand-600 dark:shadow-brand-500/10"
        >
          Start Chat Consultation
        </Link>

        <div className="grid grid-cols-1 gap-4 pt-4 text-left sm:grid-cols-3">
          {[
            {
              label: "Conversational",
              desc: "Describe symptoms naturally and answer follow-up questions like a telehealth visit.",
            },
            {
              label: "Safety-First",
              desc: "Deterministic exclusions, overlap detection, and global safety rules run every time.",
            },
            {
              label: "Personalized",
              desc: "Recommendations adapt to age, allergies, medications, pregnancy, and conditions.",
            },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4">
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.label}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
