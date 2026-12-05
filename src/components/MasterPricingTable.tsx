"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, Search } from "lucide-react";
import type { ComparisonCategory, ComparisonSpec } from "@/lib/comparisons";
import { PartnerLinkButton } from "./PartnerLinkButton";

interface MasterPricingTableProps {
  comparisons: ComparisonSpec[];
}

const CATEGORIES: Array<"All" | ComparisonCategory> = [
  "All",
  "Funnels & All-in-One",
  "Courses & Communities",
  "Email Marketing",
  "Automation & AI",
];

export function MasterPricingTable({ comparisons }: MasterPricingTableProps) {
  const [category, setCategory] = useState<"All" | ComparisonCategory>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"savings" | "competitor_price" | "name">("savings");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = comparisons.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (!q) return true;
      return (
        c.competitorName.toLowerCase().includes(q) ||
        c.winnerName.toLowerCase().includes(q) ||
        c.benchmarkLabel.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const savA = (a.competitorMonthlyUsd - a.winnerMonthlyUsd) * 12;
      const savB = (b.competitorMonthlyUsd - b.winnerMonthlyUsd) * 12;
      if (sortBy === "savings") return savB - savA;
      if (sortBy === "competitor_price") return b.competitorMonthlyUsd - a.competitorMonthlyUsd;
      return a.competitorName.localeCompare(b.competitorName);
    });
  }, [comparisons, category, query, sortBy]);

  return (
    <div className="rounded-3xl border border-stone-200 bg-white shadow-sm">
      {/* Filter + Search Bar */}
      <div className="flex flex-col gap-4 border-b border-stone-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "bg-slate-900 text-white"
                  : "border border-stone-200 bg-stone-50 text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Kajabi, Mailchimp, Gumroad, Skool, Zapier..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-semibold text-slate-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "savings" | "competitor_price" | "name")
              }
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none"
            >
              <option value="savings">Highest Annual Savings</option>
              <option value="competitor_price">Highest Legacy Price</option>
              <option value="name">Platform Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Responsive Master Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Legacy Tool &amp; Benchmark</th>
              <th className="px-4 py-3.5 font-semibold">2027 Legacy Bill</th>
              <th className="px-4 py-3.5 font-semibold">Lean Alternative</th>
              <th className="px-4 py-3.5 font-semibold">Annual / 3-Yr Savings</th>
              <th className="px-5 py-3.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((cmp) => {
              const annSavings = Math.max(0, (cmp.competitorMonthlyUsd - cmp.winnerMonthlyUsd) * 12);
              const pct = Math.round(
                ((cmp.competitorMonthlyUsd - cmp.winnerMonthlyUsd) /
                  Math.max(cmp.competitorMonthlyUsd, 1)) *
                  100
              );
              return (
                <tr key={cmp.slug} className="transition hover:bg-emerald-50/30">
                  <td className="px-5 py-4">
                    <Link
                      href={`/compare/${cmp.slug}`}
                      className="font-bold text-slate-900 hover:text-emerald-700 hover:underline"
                    >
                      {cmp.competitorName}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">{cmp.benchmarkLabel}</p>
                  </td>
                  <td className="px-4 py-4 font-mono">
                    <span className="font-bold text-rose-700">
                      ${cmp.competitorMonthlyUsd}/mo
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      ${(cmp.competitorMonthlyUsd * 12).toLocaleString()}/yr
                    </span>
                  </td>
                  <td className="px-4 py-4 font-mono">
                    <span className="font-bold text-emerald-700">
                      {cmp.winnerName} (${cmp.winnerMonthlyUsd}/mo)
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      ${(cmp.winnerMonthlyUsd * 12).toLocaleString()}/yr
                    </span>
                  </td>
                  <td className="px-4 py-4 font-mono">
                    <span className="inline-flex items-center gap-1.5 font-extrabold text-emerald-800">
                      +${annSavings.toLocaleString()}/yr
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        -{pct}%
                      </span>
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      ${(annSavings * 3).toLocaleString()} over 3 yrs
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/compare/${cmp.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        Audit <ArrowRight className="h-3 w-3" />
                      </Link>
                      <PartnerLinkButton
                        partnerId={cmp.winnerPartnerId}
                        label="Try Free"
                        sourcePage={`pricing-table:${cmp.slug}`}
                        annualSavingsUsd={annSavings}
                        variant="primary"
                        className="px-3 py-1.5 text-xs"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rows.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No platforms matched &ldquo;{query}&rdquo;. Try searching Mailchimp, Kajabi, ClickFunnels, or Zapier.
        </div>
      ) : null}
    </div>
  );
}
