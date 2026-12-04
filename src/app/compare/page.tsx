import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { COMPARISONS, type ComparisonCategory } from "@/lib/comparisons";

export const metadata: Metadata = {
  title: "2027 SaaS & Creator Pricing Comparisons (25 Interactive Breakdowns)",
  description:
    "Interactive 2027 side-by-side pricing calculators for ClickFunnels, Kajabi, Mailchimp, Kit, Teachable, Skool, GoHighLevel, Gumroad, Stan Store, Zapier, Make.com & Systeme.io.",
  alternates: { canonical: "/compare" },
};

const CATEGORIES: ComparisonCategory[] = [
  "Funnels & All-in-One",
  "Courses & Communities",
  "Email Marketing",
  "Automation & AI",
];

export default function CompareIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          {COMPARISONS.length} Verified 2027 Head-to-Head Audits
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          2027 SaaS Pricing Comparisons
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Every guide includes a live interactive pricing calculator, exact 1-year &amp;
          3-year cost math, plus an honest section on who should switch — and who should
          stay put.
        </p>
      </div>

      <div className="mt-10 space-y-12">
        {CATEGORIES.map((category) => {
          const items = COMPARISONS.filter((c) => c.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category}>
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  {category}
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-500">
                  {items.length} guides
                </span>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((cmp) => {
                  const annualSavings = Math.max(
                    0,
                    (cmp.competitorMonthlyUsd - cmp.winnerMonthlyUsd) * 12
                  );
                  return (
                    <Link
                      key={cmp.slug}
                      href={`/compare/${cmp.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-emerald-400 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                            <Scale className="h-3 w-3" />
                            {cmp.competitorName} vs {cmp.winnerName}
                          </span>
                          {annualSavings > 0 ? (
                            <span className="font-mono text-xs font-bold text-emerald-700">
                              Save ${annualSavings.toLocaleString()}/yr
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 group-hover:text-emerald-700">
                          {cmp.headline}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                          {cmp.quickVerdict}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        Open live calculator &amp; breakdown <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
