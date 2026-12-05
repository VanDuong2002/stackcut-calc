"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, CheckCircle2, Copy, Download, Mail, Sparkles } from "lucide-react";
import {
  calculateEmailPlatformPrices,
  type BillingCycle,
} from "@/lib/pricing-engine";
import { downloadAuditCardPng } from "@/lib/audit-card-canvas";
import { trackEvent } from "@/lib/client-track";
import { PartnerLinkButton } from "./PartnerLinkButton";

const SUB_PRESETS = [1000, 2500, 5000, 10000, 25000, 50000];

interface EmailPricingCalculatorProps {
  initialSubscribers?: number;
  sourcePage?: string;
}

export function EmailPricingCalculator({
  initialSubscribers = 5000,
  sourcePage = "email-pricing",
}: EmailPricingCalculatorProps) {
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [needsAutomations, setNeedsAutomations] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || window.location.search.length <= 1) return;
    const sp = new URLSearchParams(window.location.search);
    const s = Number(sp.get("subs"));
    if (Number.isFinite(s) && s >= 500 && s <= 50000) {
      setSubscribers(Math.round(s / 500) * 500);
    }
    const b = sp.get("billing");
    if (b === "annual" || b === "monthly") setBilling(b);
    if (sp.get("auto") === "0") setNeedsAutomations(false);
  }, []);

  const quotes = useMemo(
    () =>
      calculateEmailPlatformPrices({
        subscribers,
        billing,
        needsAutomations,
      }),
    [subscribers, billing, needsAutomations]
  );

  const highest = Math.max(...quotes.map((q) => q.monthlyPriceUsd), 1);
  const mailchimpQuote = quotes.find((q) => q.id === "mailchimp");
  const topWinner = quotes[0];
  const winnerSavingsVsMailchimp =
    mailchimpQuote && topWinner && topWinner.id !== "mailchimp"
      ? Math.max(0, Math.round((mailchimpQuote.monthlyPriceUsd - topWinner.monthlyPriceUsd) * 12))
      : 0;

  async function handleCopyShareLink() {
    if (typeof window === "undefined") return;
    const qs = new URLSearchParams({
      subs: String(subscribers),
      billing,
      auto: needsAutomations ? "1" : "0",
    }).toString();
    const url = `${window.location.origin}/calculators/email-pricing?${qs}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      trackEvent("email_quote_shared", { subscribers, billing, source_page: sourcePage });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", `?${qs}`);
    }
  }

  function handleDownloadCard() {
    if (!topWinner || !mailchimpQuote) return;
    const pct = Math.round(
      ((mailchimpQuote.monthlyPriceUsd - topWinner.monthlyPriceUsd) /
        Math.max(mailchimpQuote.monthlyPriceUsd, 1)) *
        100
    );
    downloadAuditCardPng(
      {
        badge: "2027 Email Marketing Cost Audit",
        headline: `${subscribers.toLocaleString()} Subscribers: Real 2027 Cost`,
        contextLine: `${billing === "annual" ? "Annual billing" : "Monthly billing"} · ${
          needsAutomations ? "Visual automations included" : "Basic newsletter sends"
        }`,
        currentLabel: `Mailchimp (${mailchimpQuote.planName})`,
        currentMonthlyUsd: mailchimpQuote.monthlyPriceUsd,
        winnerLabel: `${topWinner.name} (${topWinner.planName})`,
        winnerMonthlyUsd: topWinner.monthlyPriceUsd,
        annualSavingsUsd: winnerSavingsVsMailchimp,
        threeYearSavingsUsd: winnerSavingsVsMailchimp * 3,
        savingsPercent: Math.max(0, pct),
        footerUrl: `stackcut-calc.vercel.app/calculators/email-pricing?subs=${subscribers}`,
      },
      `stackcut-email-${subscribers}-subs-2027.png`
    );
    trackEvent("audit_card_downloaded", {
      calculator: "email-pricing",
      subscribers,
      annual_savings_usd: winnerSavingsVsMailchimp,
    });
  }

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
      {/* Controls Header */}
      <div className="grid gap-6 border-b border-stone-200 pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <label
              htmlFor="email-subs-slider"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              <Mail className="h-4 w-4 text-emerald-600" />
              Your Email Subscriber Count
            </label>
            <span className="font-mono text-2xl font-extrabold tabular-nums text-slate-900">
              {subscribers.toLocaleString()}
            </span>
          </div>
          <input
            id="email-subs-slider"
            type="range"
            min={500}
            max={50000}
            step={500}
            value={subscribers}
            onChange={(e) => setSubscribers(Number(e.target.value))}
            className="mt-3 w-full cursor-pointer"
          />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SUB_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSubscribers(n)}
                className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition ${
                  subscribers === n
                    ? "bg-slate-900 text-white"
                    : "border border-stone-200 bg-stone-50 text-slate-600 hover:border-emerald-500"
                }`}
              >
                {n >= 1000 ? `${n / 1000}k` : n}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-1 text-xs font-semibold">
            {(["monthly", "annual"] as BillingCycle[]).map((cycle) => (
              <button
                key={cycle}
                type="button"
                onClick={() => setBilling(cycle)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  billing === cycle
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cycle === "monthly" ? "Monthly" : "Annual Discount"}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={needsAutomations}
              onChange={(e) => setNeedsAutomations(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
            />
            Require multi-step email automations &amp; sequences
          </label>
        </div>
      </div>

      {/* #1 Cheapest Winner Spotlight Banner */}
      {topWinner && winnerSavingsVsMailchimp > 0 ? (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-emerald-50/70 to-white p-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              #1 BEST VALUE AT {subscribers.toLocaleString()} SUBSCRIBERS
            </span>
            <p className="mt-2 text-base font-extrabold text-slate-900 sm:text-lg">
              {topWinner.name} ({topWinner.planName}) —{" "}
              <span className="font-mono text-emerald-700">${topWinner.monthlyPriceUsd}/mo</span>{" "}
              saves{" "}
              <span className="font-mono text-emerald-700">
                ${winnerSavingsVsMailchimp.toLocaleString()}/yr
              </span>{" "}
              vs. Mailchimp
            </p>
            <p className="mt-1 text-xs text-slate-600">
              3-year cash kept in your business:{" "}
              <strong className="font-mono text-slate-900">
                ${(winnerSavingsVsMailchimp * 3).toLocaleString()}
              </strong>{" "}
              · Zero signup fee to test first.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {topWinner.partnerId ? (
              <PartnerLinkButton
                partnerId={topWinner.partnerId}
                label={
                  topWinner.monthlyPriceUsd === 0
                    ? `Start ${topWinner.name} Free ($0)`
                    : `Try ${topWinner.name} Free`
                }
                sourcePage={`${sourcePage}:spotlight:${topWinner.id}`}
                annualSavingsUsd={winnerSavingsVsMailchimp}
                variant="primary"
              />
            ) : null}
            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              Save PNG Card
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}

      {/* Sorted Platform Comparison Cards */}
      <div className="mt-6 space-y-3.5">
        {quotes.map((quote, idx) => {
          const isCheapest = idx === 0;
          const barPct = Math.max(
            quote.monthlyPriceUsd === 0 ? 4 : 8,
            Math.round((quote.monthlyPriceUsd / highest) * 100)
          );
          const savingsVsMailchimp =
            mailchimpQuote && quote.id !== "mailchimp"
              ? Math.max(0, Math.round((mailchimpQuote.monthlyPriceUsd - quote.monthlyPriceUsd) * 12))
              : 0;

          return (
            <div
              key={quote.id}
              className={`rounded-2xl border p-4 transition sm:p-5 ${
                isCheapest
                  ? "border-emerald-300 bg-emerald-50/40 shadow-sm"
                  : "border-stone-200 bg-white"
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {quote.name}
                    </h3>
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {quote.planName}
                    </span>
                    {isCheapest ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" />
                        Lowest Cost
                      </span>
                    ) : null}
                    {quote.includesFunnelsAndCourses ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        Includes Funnels &amp; Courses
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {quote.highlightNote} · <span className="font-medium text-slate-800">{quote.maxContactsLabel}</span>
                  </p>

                  {/* Cost Bar */}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-200">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCheapest ? "bg-emerald-600" : quote.id === "mailchimp" ? "bg-rose-500" : "bg-slate-600"
                        }`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    {savingsVsMailchimp > 0 ? (
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-emerald-700">
                        Save ${savingsVsMailchimp.toLocaleString()}/yr vs Mailchimp
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-2xl font-extrabold tabular-nums text-slate-900">
                      ${quote.monthlyPriceUsd}
                      <span className="text-xs font-medium text-slate-500">/mo</span>
                    </p>
                    <p className="font-mono text-xs text-slate-500">
                      ${quote.annualTotalUsd.toLocaleString()}/yr
                    </p>
                  </div>

                  {quote.partnerId ? (
                    <PartnerLinkButton
                      partnerId={quote.partnerId}
                      label={quote.monthlyPriceUsd === 0 ? `Start ${quote.name} Free` : `Try ${quote.name}`}
                      sourcePage={`${sourcePage}:${quote.id}`}
                      annualSavingsUsd={savingsVsMailchimp}
                      variant={isCheapest ? "primary" : "subtle"}
                      className="text-xs px-3.5 py-2"
                    />
                  ) : (
                    <span className="text-xs font-medium text-slate-400">Baseline reference</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-xs text-slate-500">
        Pricing reflects published 2027 US tiers. Affiliate links help keep StackCut 100% free and ad-free.
      </p>
    </div>
  );
}
