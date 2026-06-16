import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const tiers = [
  { name: "Starter", price: "Free", desc: "For individual learners", features: ["Browse all courses", "Track your progress", "Earn certificates"], cta: "Get started", highlight: false },
  { name: "Pro", price: "$19", desc: "For instructors", features: ["Everything in Starter", "Create unlimited courses", "Quizzes & analytics", "AI tutor"], cta: "Start free trial", highlight: true },
  { name: "Team", price: "$49", desc: "For organizations", features: ["Everything in Pro", "Team management", "Course assignment", "Team reports"], cta: "Contact sales", highlight: false },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Back home
      </Link>
      <div className="text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Simple, transparent pricing</h1>
        <p className="mt-3 text-muted">Pick the plan that fits how you learn or teach.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.name}
            className={`rounded-2xl border bg-surface p-6 ${t.highlight ? "ring-2 ring-brand-500 shadow-lg" : ""}`}
          >
            {t.highlight && (
              <span className="mb-3 inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                Most popular
              </span>
            )}
            <h3 className="text-lg font-semibold">{t.name}</h3>
            <p className="text-sm text-muted">{t.desc}</p>
            <p className="mt-4 text-4xl font-semibold">
              {t.price}
              {t.price !== "Free" && <span className="text-base font-normal text-muted">/mo</span>}
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              {t.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup" className="mt-6 block">
              <Button className="w-full" variant={t.highlight ? "primary" : "outline"}>
                {t.cta}
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
