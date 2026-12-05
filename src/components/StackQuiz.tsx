"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import { PartnerLinkButton } from "./PartnerLinkButton";
import { trackEvent } from "@/lib/client-track";

type BuildType = "courses" | "funnels" | "newsletter" | "automation";
type ListTier = "starter" | "growing" | "scaling" | "established";
type Priority = "lowest_cost" | "all_in_one" | "zero_fees" | "cut_zapier";

interface QuizResult {
  partnerId: string;
  partnerName: string;
  planName: string;
  monthlyUsd: number;
  legacyMonthlyUsd: number;
  annualSavingsUsd: number;
  headline: string;
  reasons: string[];
  compareHref: string;
  compareLabel: string;
  ctaLabel: string;
}

function computeRecommendation(
  build: BuildType,
  list: ListTier,
  priority: Priority
): QuizResult {
  // Automation-first path still pairs Make.com with Systeme.io (or highlights Make)
  if (build === "automation" || priority === "cut_zapier") {
    return {
      partnerId: "make",
      partnerName: "Make.com",
      planName: "Core (10,000 ops/mo)",
      monthlyUsd: 16,
      legacyMonthlyUsd: 189,
      annualSavingsUsd: (189 - 16) * 12,
      headline: "Switch your heavy workflows to Make.com Core ($16/mo) and cut Zapier bills by 91%.",
      reasons: [
        "10,000 monthly operations for $16/mo vs Zapier Pro at $189/mo ($2,076/yr saved).",
        "Visual routers, iterators, and native OpenAI/webhook modules included without Team-tier paywalls.",
        "Start on Make's 1,000 ops/mo Free tier alongside Zapier with zero downtime.",
      ],
      compareHref: "/compare/zapier-vs-make",
      compareLabel: "Open full Zapier vs Make 2027 breakdown",
      ctaLabel: "Start Make.com Free (1,000 ops/mo)",
    };
  }

  const tierMap: Record<
    ListTier,
    { plan: string; monthly: number; legacy: number; contacts: string }
  > = {
    starter: { plan: "Forever Free", monthly: 0, legacy: 119, contacts: "up to 2,000 contacts" },
    growing: { plan: "Startup", monthly: 17, legacy: 179, contacts: "up to 5,000 contacts" },
    scaling: { plan: "Webinar", monthly: 47, legacy: 249, contacts: "up to 10,000 contacts" },
    established: { plan: "Unlimited", monthly: 97, legacy: 450, contacts: "unlimited contacts" },
  };

  const t = tierMap[list];
  const annualSavingsUsd = Math.max(0, (t.legacy - t.monthly) * 12);

  if (build === "courses") {
    return {
      partnerId: "systeme",
      partnerName: "Systeme.io",
      planName: t.plan,
      monthlyUsd: t.monthly,
      legacyMonthlyUsd: t.legacy,
      annualSavingsUsd,
      headline: `Run your courses, checkout funnels & email on Systeme.io ${t.plan} ($${t.monthly}/mo).`,
      reasons: [
        `Covers ${t.contacts}, unlimited email sends, built-in course video hosting, and 0% transaction fees.`,
        `Replaces Kajabi ($179/mo) or Teachable + Mailchimp ($159/mo) — saving ~$${annualSavingsUsd.toLocaleString()}/year.`,
        "Includes native upsells, order bumps, and an affiliate program for your students.",
      ],
      compareHref: "/compare/kajabi-vs-systeme",
      compareLabel: "Compare Kajabi & Teachable vs Systeme.io",
      ctaLabel:
        t.monthly === 0
          ? "Start Systeme.io Forever Free ($0)"
          : `Try Systeme.io ${t.plan} ($${t.monthly}/mo)`,
    };
  }

  if (build === "newsletter") {
    return {
      partnerId: "systeme",
      partnerName: "Systeme.io",
      planName: t.plan,
      monthlyUsd: t.monthly,
      legacyMonthlyUsd: t.legacy,
      annualSavingsUsd,
      headline: `Grow & monetize your newsletter on Systeme.io ${t.plan} ($${t.monthly}/mo) with 0% product fees.`,
      reasons: [
        `Unlimited monthly email sends for ${t.contacts} — no Mailchimp overage billing or send multipliers.`,
        "Sell ebooks, templates, or paid memberships directly on your own domain with 0% platform cut.",
        `Saves ~$${annualSavingsUsd.toLocaleString()}/year vs stacking Mailchimp/Kit + Gumroad/landing pages.`,
      ],
      compareHref: "/compare/mailchimp-vs-systeme",
      compareLabel: "Compare Mailchimp & Kit vs Systeme.io",
      ctaLabel:
        t.monthly === 0
          ? "Start Systeme.io Forever Free ($0)"
          : `Try Systeme.io ${t.plan} ($${t.monthly}/mo)`,
    };
  }

  // Funnels & digital products
  return {
    partnerId: "systeme",
    partnerName: "Systeme.io",
    planName: t.plan,
    monthlyUsd: t.monthly,
    legacyMonthlyUsd: t.legacy,
    annualSavingsUsd,
    headline: `Replace ClickFunnels/Gumroad with Systeme.io ${t.plan} ($${t.monthly}/mo) and keep 100% of sales.`,
    reasons: [
      `Full drag-and-drop sales funnels, 1-click upsells, order bumps, and email automation (${t.contacts}).`,
      "0% platform transaction fees (stop losing 5%–10% per sale to Gumroad or Podia).",
      `Saves ~$${annualSavingsUsd.toLocaleString()}/year ($${(annualSavingsUsd * 3).toLocaleString()} over 3 years).`,
    ],
    compareHref:
      priority === "zero_fees" ? "/compare/gumroad-vs-systeme" : "/compare/clickfunnels-vs-systeme",
    compareLabel:
      priority === "zero_fees"
        ? "See Gumroad 10% vs Systeme.io 0% math"
        : "See ClickFunnels vs Systeme.io math",
    ctaLabel:
      t.monthly === 0
        ? "Start Systeme.io Forever Free ($0)"
        : `Try Systeme.io ${t.plan} ($${t.monthly}/mo)`,
  };
}

export function StackQuiz() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [build, setBuild] = useState<BuildType | null>(null);
  const [list, setList] = useState<ListTier | null>(null);
  const [priority, setPriority] = useState<Priority | null>(null);

  const result =
    step === 4 && build && list && priority
      ? computeRecommendation(build, list, priority)
      : null;

  function reset() {
    setStep(1);
    setBuild(null);
    setList(null);
    setPriority(null);
  }

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
      {/* Progress */}
      <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5" />
          30-Second 2027 Stack Recommender
        </span>
        <span className="font-mono text-xs font-bold text-slate-500">
          {step < 4 ? `STEP ${step} OF 3` : "YOUR PERSONALIZED MATCH"}
        </span>
      </div>

      {step === 1 ? (
        <div className="mt-7">
          <h2 className="text-2xl font-extrabold text-slate-900">
            1. What are you primarily building in 2027?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Pick the closest fit — we&apos;ll eliminate bloated tools you don&apos;t need.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { id: "courses" as const, title: "Online Courses & Coaching", desc: "Course videos, coaching packages, or a paid community" },
              { id: "funnels" as const, title: "Sales Funnels & Digital Products", desc: "Landing pages, templates, ebooks, checkouts & upsells" },
              { id: "newsletter" as const, title: "Newsletter & Email Audience", desc: "Weekly broadcasts, lead magnets & automated sequences" },
              { id: "automation" as const, title: "AI & No-Code Workflows", desc: "Automating content, CRM syncs, webhooks & Zapier tasks" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setBuild(opt.id);
                  setStep(2);
                }}
                className="group rounded-2xl border border-stone-200 bg-stone-50/60 p-5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"
              >
                <p className="text-base font-bold text-slate-900 group-hover:text-emerald-800">
                  {opt.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-7">
          <h2 className="text-2xl font-extrabold text-slate-900">
            2. How many email subscribers do you have today?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Email tier jumps are the #1 hidden SaaS tax for growing creators.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { id: "starter" as const, title: "0 – 2,000 contacts", desc: "Just launching or validating my first offer" },
              { id: "growing" as const, title: "2,001 – 5,000 contacts", desc: "Active list where Mailchimp/Kajabi bills start spiking" },
              { id: "scaling" as const, title: "5,001 – 10,000 contacts", desc: "Scaling launches, courses, and automated funnels" },
              { id: "established" as const, title: "10,000+ contacts", desc: "Established audience paying $250–$500+/mo right now" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setList(opt.id);
                  setStep(3);
                }}
                className="group rounded-2xl border border-stone-200 bg-stone-50/60 p-5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"
              >
                <p className="font-mono text-base font-bold text-slate-900 group-hover:text-emerald-800">
                  {opt.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="mt-7">
          <h2 className="text-2xl font-extrabold text-slate-900">
            3. What&apos;s your #1 priority when switching?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            We&apos;ll tailor your exact 2027 plan and annual savings estimate.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { id: "lowest_cost" as const, title: "Lowest possible bill ($0–$17/mo)", desc: "Maximize profit margin and stop fixed monthly bleed" },
              { id: "all_in_one" as const, title: "Replace 3–4 tools with 1 login", desc: "Stop paying Zapier just to glue funnels, email & courses" },
              { id: "zero_fees" as const, title: "Escape 5%–10% transaction fees", desc: "Stop giving away a cut of every sale on Gumroad/Podia" },
              { id: "cut_zapier" as const, title: "Slash Zapier automation bills", desc: "Cut 10k+ task automation costs by 70%–90%" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPriority(opt.id);
                  setStep(4);
                  trackEvent("stack_quiz_completed", {
                    build: build || "unknown",
                    list: list || "unknown",
                    priority: opt.id,
                  });
                }}
                className="group rounded-2xl border border-stone-200 bg-stone-50/60 p-5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"
              >
                <p className="text-base font-bold text-slate-900 group-hover:text-emerald-800">
                  {opt.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="mt-7">
          <div className="rounded-2xl border-2 border-emerald-500 bg-gradient-to-b from-emerald-50/80 to-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                #1 RECOMMENDED 2027 STACK
              </span>
              <span className="font-mono text-sm font-extrabold text-emerald-700">
                SAVE ~${result.annualSavingsUsd.toLocaleString()}/YEAR
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
              {result.partnerName} — {result.planName}{" "}
              <span className="font-mono text-emerald-700">(${result.monthlyUsd}/mo)</span>
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-700">{result.headline}</p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
              {result.reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PartnerLinkButton
                partnerId={result.partnerId}
                label={result.ctaLabel}
                sourcePage={`quiz-result:${result.partnerId}`}
                annualSavingsUsd={result.annualSavingsUsd}
                variant="primary"
                className="flex-1 py-3 text-base"
              />
              <Link
                href={result.compareHref}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
              >
                {result.compareLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-emerald-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake quiz
            </button>
            <span>No credit card required · Affiliate disclosure applies</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
