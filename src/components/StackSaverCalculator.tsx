"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Sparkles, TrendingDown } from "lucide-react";
import {
  AUTOMATION_TOOL_OPTIONS,
  COURSE_TOOL_OPTIONS,
  EMAIL_TOOL_OPTIONS,
  FUNNEL_TOOL_OPTIONS,
  buildShareableStackQuery,
  calculateStackSavings,
  parseShareableStackQuery,
  type AutomationToolId,
  type BillingCycle,
  type CourseToolId,
  type EmailToolId,
  type FunnelToolId,
  type StackInput,
} from "@/lib/pricing-engine";
import { downloadAuditCardPng } from "@/lib/audit-card-canvas";
import { trackEvent } from "@/lib/client-track";
import { PartnerLinkButton } from "./PartnerLinkButton";

const DEFAULT_INPUT: StackInput = {
  funnelTool: "clickfunnels-launch",
  emailTool: "mailchimp-standard",
  courseTool: "teachable-builder",
  automationTool: "zapier-pro-2k",
  subscribers: 5000,
  coursesCount: 2,
  billing: "monthly",
};

const PRESETS: Array<{ label: string; input: StackInput }> = [
  {
    label: "ClickFunnels + Mailchimp + Teachable",
    input: DEFAULT_INPUT,
  },
  {
    label: "Kajabi Solo Coach (2.5k subs)",
    input: {
      funnelTool: "kajabi-basic",
      emailTool: "none",
      courseTool: "none",
      automationTool: "zapier-pro-750",
      subscribers: 2500,
      coursesCount: 3,
      billing: "monthly",
    },
  },
  {
    label: "Growing Creator (10k subs + Skool)",
    input: {
      funnelTool: "leadpages-standard",
      emailTool: "kit-creator",
      courseTool: "skool-standard",
      automationTool: "zapier-pro-10k",
      subscribers: 10000,
      coursesCount: 4,
      billing: "monthly",
    },
  },
];

interface StackSaverCalculatorProps {
  initialInput?: StackInput;
  sourcePage?: string;
  readUrlParams?: boolean;
}

export function StackSaverCalculator({
  initialInput = DEFAULT_INPUT,
  sourcePage = "stack-saver",
  readUrlParams = true,
}: StackSaverCalculatorProps) {
  const [input, setInput] = useState<StackInput>(initialInput);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!readUrlParams || typeof window === "undefined") return;
    if (window.location.search.length > 1) {
      const parsed = parseShareableStackQuery(new URLSearchParams(window.location.search));
      setInput(parsed);
    }
  }, [readUrlParams]);

  const result = useMemo(() => calculateStackSavings(input), [input]);

  const maxBar = Math.max(result.currentMonthlyUsd, result.recommendedMonthlyUsd, 1);
  const currentPct = Math.round((result.currentMonthlyUsd / maxBar) * 100);
  const recPct = Math.max(
    result.recommendedMonthlyUsd === 0 ? 4 : 8,
    Math.round((result.recommendedMonthlyUsd / maxBar) * 100)
  );

  function updateField<K extends keyof StackInput>(key: K, value: StackInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCopyShareLink() {
    if (typeof window === "undefined") return;
    const qs = buildShareableStackQuery(input);
    const shareUrl = `${window.location.origin}/calculators/stack-saver?${qs}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      trackEvent("share_report_copied", {
        source_page: sourcePage,
        annual_savings_usd: result.annualSavingsUsd,
      });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.history.replaceState(null, "", `?${qs}`);
    }
  }

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
      {/* Top Bar: Presets + Billing Toggle */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick presets:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setInput(preset.input);
                trackEvent("calculator_preset_selected", {
                  preset: preset.label,
                  source_page: sourcePage,
                });
              }}
              className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="inline-flex self-start rounded-xl border border-stone-200 bg-stone-100 p-1 text-xs font-semibold">
          {(["monthly", "annual"] as BillingCycle[]).map((cycle) => {
            const active = input.billing === cycle;
            return (
              <button
                key={cycle}
                type="button"
                onClick={() => updateField("billing", cycle)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  active
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cycle === "monthly" ? "Monthly billing" : "Annual billing (save ~17%)"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Controls Left, Live Savings Output Right */}
      <div className="mt-7 grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              1. Funnel / Landing Page Builder
            </label>
            <select
              value={input.funnelTool}
              onChange={(e) => updateField("funnelTool", e.target.value as FunnelToolId)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {FUNNEL_TOOL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              2. Email Marketing Platform
            </label>
            <select
              value={input.emailTool}
              onChange={(e) => updateField("emailTool", e.target.value as EmailToolId)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {EMAIL_TOOL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              3. Course / Membership Platform
            </label>
            <select
              value={input.courseTool}
              onChange={(e) => updateField("courseTool", e.target.value as CourseToolId)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {COURSE_TOOL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              4. Workflow Automation
            </label>
            <select
              value={input.automationTool}
              onChange={(e) =>
                updateField("automationTool", e.target.value as AutomationToolId)
              }
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {AUTOMATION_TOOL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Subscribers Slider */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="stack-subs-slider"
                className="text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Email List Size
              </label>
              <span className="font-mono text-base font-bold tabular-nums text-slate-900">
                {input.subscribers.toLocaleString()} contacts
              </span>
            </div>
            <input
              id="stack-subs-slider"
              type="range"
              min={500}
              max={50000}
              step={500}
              value={input.subscribers}
              onChange={(e) => updateField("subscribers", Number(e.target.value))}
              className="mt-3 w-full cursor-pointer"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
              <span>500</span>
              <span>2,000</span>
              <span>5,000</span>
              <span>10,000</span>
              <span>25,000</span>
              <span>50,000</span>
            </div>
          </div>

          {/* Courses Count Slider */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="stack-courses-slider"
                className="text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Active Courses / Digital Products
              </label>
              <span className="font-mono text-base font-bold tabular-nums text-slate-900">
                {input.coursesCount} {input.coursesCount === 1 ? "course" : "courses"}
              </span>
            </div>
            <input
              id="stack-courses-slider"
              type="range"
              min={0}
              max={20}
              step={1}
              value={input.coursesCount}
              onChange={(e) => updateField("coursesCount", Number(e.target.value))}
              className="mt-3 w-full cursor-pointer"
            />
          </div>
        </div>

        {/* Live Savings Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <TrendingDown className="h-3.5 w-3.5" />
                Live 2027 Cost Audit
              </span>
              {result.savingsPercent > 0 ? (
                <span className="rounded-full bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                  -{result.savingsPercent}% bill
                </span>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-emerald-200 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Annual Savings</p>
                <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-emerald-700 sm:text-4xl">
                  ${result.annualSavingsUsd.toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  ${result.monthlySavingsUsd.toLocaleString()}/month saved
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">3-Year Savings</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
                  ${result.threeYearSavingsUsd.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">Kept in your margin</p>
              </div>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-900">
              {result.verdictHeadline}
            </p>

            {/* Visual Bar Comparison */}
            <div className="mt-5 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>Current Stacked Tools</span>
                  <span className="font-mono font-bold tabular-nums text-rose-700">
                    ${result.currentMonthlyUsd.toLocaleString()}/mo (${result.currentAnnualUsd.toLocaleString()}/yr)
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-rose-500 transition-all duration-300"
                    style={{ width: `${currentPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>
                    Consolidated Lean Stack (Systeme.io {result.recommendedSystemePlan}
                    {result.recommendedAutomationName ? " + Make" : ""})
                  </span>
                  <span className="font-mono font-bold tabular-nums text-emerald-700">
                    ${result.recommendedMonthlyUsd.toLocaleString()}/mo (${result.recommendedAnnualUsd.toLocaleString()}/yr)
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${recPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Breakdown Table */}
            {result.currentLineItems.length > 0 ? (
              <div className="mt-5 rounded-xl border border-stone-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Your Current Subscriptions
                </p>
                <ul className="mt-2 divide-y divide-stone-100 text-xs">
                  {result.currentLineItems.map((item) => (
                    <li key={item.category} className="flex items-center justify-between py-1.5">
                      <span className="text-slate-700">
                        <strong className="font-semibold text-slate-900">{item.category}:</strong>{" "}
                        {item.toolName}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        ${item.monthlyUsd}/mo
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Migration Notes */}
            <ul className="mt-4 space-y-2">
              {result.migrationNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Conversion CTA + Share */}
          <div className="mt-6 space-y-2.5 border-t border-stone-200 pt-5">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <PartnerLinkButton
                partnerId="systeme"
                label={
                  result.recommendedSystemeMonthlyUsd === 0
                    ? "Start Systeme.io Free ($0/mo)"
                    : `Try Systeme.io ${result.recommendedSystemePlan} ($${result.recommendedSystemeMonthlyUsd}/mo)`
                }
                sourcePage={sourcePage}
                annualSavingsUsd={result.annualSavingsUsd}
                variant="primary"
                className="flex-1"
              />
              {result.recommendedAutomationName ? (
                <PartnerLinkButton
                  partnerId="make"
                  label="Try Make.com Free"
                  sourcePage={sourcePage}
                  annualSavingsUsd={result.annualSavingsUsd}
                  variant="secondary"
                />
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-stone-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied shareable URL!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy shareable link
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadAuditCardPng(
                    {
                      badge: "2027 Creator Stack Cost Audit",
                      headline: `Cut Your SaaS Bill by $${result.annualSavingsUsd.toLocaleString()}/Year`,
                      contextLine: `${input.subscribers.toLocaleString()} contacts · ${input.coursesCount} courses · ${
                        input.billing === "annual" ? "Annual billing" : "Monthly billing"
                      }`,
                      currentLabel: `Current Stack (${result.currentLineItems.length} tools)`,
                      currentMonthlyUsd: result.currentMonthlyUsd,
                      winnerLabel: `Systeme.io ${result.recommendedSystemePlan}${
                        result.recommendedAutomationName ? " + Make" : ""
                      }`,
                      winnerMonthlyUsd: result.recommendedMonthlyUsd,
                      annualSavingsUsd: result.annualSavingsUsd,
                      threeYearSavingsUsd: result.threeYearSavingsUsd,
                      savingsPercent: result.savingsPercent,
                      footerUrl: "stackcut-calc.vercel.app/calculators/stack-saver",
                    },
                    `stackcut-audit-save-${result.annualSavingsUsd}.png`
                  );
                  trackEvent("audit_card_downloaded", {
                    calculator: "stack-saver",
                    annual_savings_usd: result.annualSavingsUsd,
                  });
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-100/70"
              >
                <Download className="h-3.5 w-3.5" />
                Download Audit Card (PNG)
              </button>
            </div>

            <p className="text-center text-[11px] text-slate-500">
              Affiliate disclosure: We may earn a commission if you upgrade, at $0 extra cost to you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
