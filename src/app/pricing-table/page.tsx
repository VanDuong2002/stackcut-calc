import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { COMPARISONS } from "@/lib/comparisons";
import { MasterPricingTable } from "@/components/MasterPricingTable";

export const metadata: Metadata = {
  title: "Master 2027 Creator & SaaS Pricing Cheat Sheet (25 Tools Compared)",
  description:
    "Bookmarkable 2027 SaaS pricing table comparing 25 creator, email, course, funnel, and automation platforms side-by-side with exact 1-year and 3-year savings.",
  alternates: { canonical: "/pricing-table" },
};

export default function PricingTablePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            Verified 2027 Master Cheat Sheet · {COMPARISONS.length} Side-by-Side Audits
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            2027 Creator &amp; SaaS Pricing Master Table
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Filter, search, and sort published 2027 US pricing across 25 popular funnel,
            course, email, and automation platforms — no login or email gate.
          </p>
        </div>

        <Link
          href="/quiz"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:self-auto"
        >
          Not sure? Take 30s Quiz <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8">
        <MasterPricingTable comparisons={COMPARISONS} />
      </div>
    </div>
  );
}
