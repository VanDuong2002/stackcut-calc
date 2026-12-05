"use client";

import { useEffect, useMemo, useState } from "react";
import { AudioLines, Check, Copy, Download, Workflow } from "lucide-react";
import {
  calculateAiAutomationCosts,
  type BillingCycle,
} from "@/lib/pricing-engine";
import { downloadAuditCardPng } from "@/lib/audit-card-canvas";
import { trackEvent } from "@/lib/client-track";
import { PartnerLinkButton } from "./PartnerLinkButton";

interface AiAutomationCalculatorProps {
  initialOps?: number;
  initialAudioMinutes?: number;
  sourcePage?: string;
}

export function AiAutomationCalculator({
  initialOps = 10000,
  initialAudioMinutes = 90,
  sourcePage = "ai-automation",
}: AiAutomationCalculatorProps) {
  const [operationsPerMonth, setOperationsPerMonth] = useState(initialOps);
  const [audioMinutesPerMonth, setAudioMinutesPerMonth] = useState(initialAudioMinutes);
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || window.location.search.length <= 1) return;
    const sp = new URLSearchParams(window.location.search);
    const ops = Number(sp.get("ops"));
    if (Number.isFinite(ops) && ops >= 500 && ops <= 50000) {
      setOperationsPerMonth(Math.round(ops / 500) * 500);
    }
    const mins = Number(sp.get("mins"));
    if (Number.isFinite(mins) && mins >= 10 && mins <= 600) {
      setAudioMinutesPerMonth(Math.round(mins / 10) * 10);
    }
    const b = sp.get("billing");
    if (b === "annual" || b === "monthly") setBilling(b);
  }, []);

  const result = useMemo(
    () =>
      calculateAiAutomationCosts({
        audioMinutesPerMonth,
        operationsPerMonth,
        billing,
      }),
    [audioMinutesPerMonth, operationsPerMonth, billing]
  );

  const maxAuto = Math.max(result.zapier.monthlyPriceUsd, result.make.monthlyPriceUsd, 1);
  const zapPct = Math.round((result.zapier.monthlyPriceUsd / maxAuto) * 100);
  const makePct = Math.max(
    result.make.monthlyPriceUsd === 0 ? 5 : 10,
    Math.round((result.make.monthlyPriceUsd / maxAuto) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Top Controls Card */}
      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Adjust Your Monthly Usage
            </h2>
            <p className="text-xs text-slate-500">
              Live 2027 pricing for no-code automation (Zapier vs Make.com) &amp; AI voice generation (ElevenLabs).
            </p>
          </div>
          <div className="inline-flex self-start rounded-xl border border-stone-200 bg-stone-100 p-1 text-xs font-semibold">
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
                {cycle === "monthly" ? "Monthly" : "Annual Billing"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ops-slider"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                <Workflow className="h-4 w-4 text-emerald-600" />
                Monthly Automation Tasks / Ops
              </label>
              <span className="font-mono text-lg font-extrabold tabular-nums text-slate-900">
                {operationsPerMonth.toLocaleString()}
              </span>
            </div>
            <input
              id="ops-slider"
              type="range"
              min={500}
              max={50000}
              step={500}
              value={operationsPerMonth}
              onChange={(e) => setOperationsPerMonth(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[750, 2000, 10000, 25000, 50000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setOperationsPerMonth(v)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    operationsPerMonth === v
                      ? "bg-slate-900 text-white"
                      : "border border-stone-200 bg-white text-slate-600"
                  }`}
                >
                  {v.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="audio-slider"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                <AudioLines className="h-4 w-4 text-emerald-600" />
                Monthly AI Voice Minutes
              </label>
              <span className="font-mono text-lg font-extrabold tabular-nums text-slate-900">
                {audioMinutesPerMonth} min
              </span>
            </div>
            <input
              id="audio-slider"
              type="range"
              min={10}
              max={600}
              step={10}
              value={audioMinutesPerMonth}
              onChange={(e) => setAudioMinutesPerMonth(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[10, 30, 90, 120, 300, 600].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setAudioMinutesPerMonth(m)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    audioMinutesPerMonth === m
                      ? "bg-slate-900 text-white"
                      : "border border-stone-200 bg-white text-slate-600"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results: Automation Left, AI Voice Right */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Zapier vs. Make.com Real Cost
            </h3>
            {result.automationSavingsPercent > 0 ? (
              <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                Make saves {result.automationSavingsPercent}%
              </span>
            ) : null}
          </div>

          <div className="mt-4 rounded-2xl bg-emerald-50/70 p-4">
            <p className="text-xs font-medium text-slate-600">
              Estimated Annual Automation Savings with Make.com
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-emerald-700">
              ${result.automationAnnualSavingsUsd.toLocaleString()}/year
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-600">
              (${result.automationMonthlySavingsUsd.toLocaleString()}/mo lower than Zapier)
            </p>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Zapier · {result.zapier.planName}</span>
                <span className="font-mono tabular-nums text-rose-700">
                  ${result.zapier.monthlyPriceUsd}/mo
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-300"
                  style={{ width: `${zapPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Make.com · {result.make.planName}</span>
                <span className="font-mono tabular-nums text-emerald-700">
                  ${result.make.monthlyPriceUsd}/mo
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${makePct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <PartnerLinkButton
              partnerId="make"
              label="Try Make.com Free (1,000 ops/mo included)"
              sourcePage={`${sourcePage}:make`}
              annualSavingsUsd={result.automationAnnualSavingsUsd}
              variant="primary"
              className="w-full"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (typeof window === "undefined") return;
                  const qs = new URLSearchParams({
                    ops: String(operationsPerMonth),
                    mins: String(audioMinutesPerMonth),
                    billing,
                  }).toString();
                  const url = `${window.location.origin}/calculators/ai-automation?${qs}`;
                  try {
                    await navigator.clipboard.writeText(url);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  } catch {
                    window.history.replaceState(null, "", `?${qs}`);
                  }
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Share Quote"}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadAuditCardPng(
                    {
                      badge: "2027 No-Code Automation Cost Audit",
                      headline: `Zapier vs Make.com at ${operationsPerMonth.toLocaleString()} Ops/Mo`,
                      contextLine: `${billing === "annual" ? "Annual billing" : "Monthly billing"} · Verified 2027 task tiers`,
                      currentLabel: `Zapier (${result.zapier.planName})`,
                      currentMonthlyUsd: result.zapier.monthlyPriceUsd,
                      winnerLabel: `Make.com (${result.make.planName})`,
                      winnerMonthlyUsd: result.make.monthlyPriceUsd,
                      annualSavingsUsd: result.automationAnnualSavingsUsd,
                      threeYearSavingsUsd: result.automationAnnualSavingsUsd * 3,
                      savingsPercent: result.automationSavingsPercent,
                      footerUrl: `stackcut-calc.vercel.app/calculators/ai-automation?ops=${operationsPerMonth}`,
                    },
                    `stackcut-zapier-vs-make-${operationsPerMonth}-ops.png`
                  );
                  trackEvent("audit_card_downloaded", {
                    calculator: "ai-automation",
                    operations: operationsPerMonth,
                    annual_savings_usd: result.automationAnnualSavingsUsd,
                  });
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 hover:border-emerald-400"
              >
                <Download className="h-3.5 w-3.5" />
                Save PNG Card
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700">
              AI Voice Studio
            </span>
            <h3 className="mt-3 text-base font-bold text-slate-900">
              ElevenLabs Recommended Tier
            </h3>

            <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-slate-900">
                  {result.elevenLabs.planName} Plan
                </span>
                <span className="font-mono text-2xl font-extrabold tabular-nums text-slate-900">
                  ${result.elevenLabs.monthlyPriceUsd}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                <li>
                  • Includes ~{result.elevenLabs.includedMinutes.toLocaleString()} minutes/month (~{(result.elevenLabs.includedMinutes * 1000).toLocaleString()} credits)
                </li>
                <li>
                  • Commercial YouTube/Podcast license:{" "}
                  <strong className="text-slate-900">
                    {result.elevenLabs.commercialLicense ? "Included" : "Requires Starter ($6/mo)+"}
                  </strong>
                </li>
                <li>
                  • Effective cost per audio minute:{" "}
                  <strong className="font-mono text-slate-900">
                    $
                    {result.elevenLabs.monthlyPriceUsd === 0
                      ? "0.00"
                      : (result.elevenLabs.monthlyPriceUsd / Math.max(audioMinutesPerMonth, 1)).toFixed(2)}
                    /min
                  </strong>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6">
            <PartnerLinkButton
              partnerId="elevenlabs"
              label={`Explore ElevenLabs ${result.elevenLabs.planName}`}
              sourcePage={`${sourcePage}:elevenlabs`}
              variant="secondary"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
