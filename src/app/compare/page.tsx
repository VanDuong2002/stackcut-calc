import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { COMPARISONS } from "@/lib/comparisons";

export const metadata: Metadata = {
  title: "2026 SaaS & Creator Pricing Comparisons",
  description:
    "Interactive side-by-side pricing breakdowns for ClickFunnels, Kajabi, Mailchimp, Kit, Systeme.io, Zapier, and Make.com.",
};

export default function CompareIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          2026 SaaS Pricing Comparisons
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Every guide includes a live interactive pricing calculator plus an honest
          section on who should switch — and who should stay put.
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {COMPARISONS.map((cmp) => (
          <Link
            key={cmp.slug}
            href={`/compare/${cmp.slug}`}
            className="group rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-emerald-400 hover:shadow-md"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Scale className="h-3.5 w-3.5" />
              {cmp.competitorName} vs {cmp.winnerName}
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900 group-hover:text-emerald-700">
              {cmp.headline}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {cmp.quickVerdict}
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Open live calculator &amp; breakdown <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
