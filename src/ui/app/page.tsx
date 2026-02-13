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
            AI-powered over-the-counter medication recommendations with clinical safety checks.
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
          href="/intake"
          className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-700 transition-all hover:shadow-xl hover:shadow-brand-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:bg-brand-500 dark:hover:bg-brand-600 dark:shadow-brand-500/10"
        >
          Start Consultation
        </Link>

        <div className="grid grid-cols-2 gap-4 pt-4 text-left sm:grid-cols-4">
          {[
            { step: "1", label: "Patient Info", desc: "Age, meds, allergies" },
            { step: "2", label: "Match", desc: "AI symptom matching" },
            { step: "3", label: "Triage", desc: "Safety screening" },
            { step: "4", label: "Result", desc: "Safe recommendations" },
          ].map((item) => (
            <div key={item.step} className="rounded-lg bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-3">
              <div className="text-xs font-bold text-brand-600 dark:text-brand-400">Step {item.step}</div>
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-0.5">{item.label}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
