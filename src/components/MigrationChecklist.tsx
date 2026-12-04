"use client";

import { useState } from "react";
import { CheckSquare, ClipboardCheck, Square } from "lucide-react";
import { PartnerLinkButton } from "./PartnerLinkButton";
import { trackEvent } from "@/lib/client-track";

interface MigrationChecklistProps {
  slug: string;
  competitorName: string;
  winnerName: string;
  winnerPartnerId: string;
  mode: "stack" | "email" | "automation";
  annualSavingsUsd: number;
}

function getSteps(
  competitorName: string,
  winnerName: string,
  mode: "stack" | "email" | "automation"
): Array<{ title: string; detail: string }> {
  if (mode === "automation") {
    return [
      {
        title: `Audit your top 3 highest-task workflows in ${competitorName}`,
        detail:
          "Sort your active workflows by monthly task consumption — usually 20% of scenarios consume 80% of your bill.",
      },
      {
        title: `Open a free ${winnerName} workspace alongside ${competitorName}`,
        detail:
          "Build and test your first visual scenario on the free tier before changing anything live (zero downtime).",
      },
      {
        title: "Replace linear polling triggers with instant Webhooks where possible",
        detail:
          "Instant webhooks cut polling operation overhead and run faster than scheduled checks.",
      },
      {
        title: "Run both workflows in parallel for 48 hours on test payloads",
        detail:
          "Confirm CRM syncs, AI prompts, and Google Sheet rows match 100% before pausing the old Zap.",
      },
      {
        title: `Downgrade or cancel ${competitorName} before your next billing date`,
        detail:
          "Keep an export of your old Zap logic as a backup while locking in 70%–85% lower monthly automation spend.",
      },
    ];
  }

  if (mode === "email") {
    return [
      {
        title: `Export ONLY engaged/active subscribers from ${competitorName} (CSV)`,
        detail:
          "Leave unsubscribed and bounced contacts behind — cleaning your list immediately boosts open rates and lowers your tier.",
      },
      {
        title: `Create your free ${winnerName} account & connect your custom domain`,
        detail:
          "Authenticate SPF, DKIM, and DMARC DNS records (takes ~5 minutes) so your campaigns land in the primary inbox.",
      },
      {
        title: "Import your CSV with existing customer & lead-magnet tags",
        detail:
          "Preserve buyer segments so welcome sequences and launch promotions never re-trigger for existing customers.",
      },
      {
        title: "Rebuild your top opt-in form & automated welcome sequence",
        detail:
          "Swap the embed URL on your website and social bio links, then send a quick test broadcast to yourself.",
      },
      {
        title: `Cancel ${competitorName} right after your first clean campaign send`,
        detail:
          "Confirm your last invoice date and archive your old CSV export locally.",
      },
    ];
  }

  return [
    {
      title: `Open your free ${winnerName} account (no credit card required)`,
      detail:
        "Keep your existing tools live while you set up — you never have to take your funnel or course offline.",
    },
    {
      title: `Export your active subscriber list & course videos from ${competitorName}`,
      detail:
        "Download your active email CSV and video lessons (on annual plans, Systeme.io even offers free hands-on migration).",
    },
    {
      title: "Rebuild your core opt-in funnel, checkout page & 1-click upsell",
      detail:
        "Connect Stripe/PayPal (0% platform transaction fees) and verify a $1 live test checkout.",
    },
    {
      title: "Point your custom domain DNS & authenticate email sending records",
      detail:
        "Update your CNAME/DKIM records once your pages look sharp — SSL activates automatically.",
    },
    {
      title: `Cancel your old ${competitorName} billing cycle and keep the margin`,
      detail:
        "Lock in your monthly savings immediately before the next renewal date hits your card.",
    },
  ];
}

export function MigrationChecklist({
  slug,
  competitorName,
  winnerName,
  winnerPartnerId,
  mode,
  annualSavingsUsd,
}: MigrationChecklistProps) {
  const steps = getSteps(competitorName, winnerName, mode);
  const [checked, setChecked] = useState<boolean[]>(() => steps.map(() => false));

  const doneCount = checked.filter(Boolean).length;
  const pct = Math.round((doneCount / steps.length) * 100);

  function toggleStep(idx: number) {
    setChecked((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      if (next[idx]) {
        trackEvent("migration_step_checked", {
          slug,
          step_index: idx + 1,
          completed_count: next.filter(Boolean).length,
        });
      }
      return next;
    });
  }

  return (
    <section className="mt-12 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Zero-Downtime Switch Playbook
          </span>
          <h2 className="mt-2.5 text-xl font-bold text-slate-900">
            5-Step Checklist: Moving from {competitorName} to {winnerName}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Afraid of losing contacts or breaking active pages? Follow these 5 safe steps
            in one afternoon to lock in ${annualSavingsUsd.toLocaleString()}/year in savings.
          </p>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <p className="font-mono text-xs font-bold text-emerald-700">
            {doneCount}/{steps.length} COMPLETED ({pct}%)
          </p>
          <div className="mt-1.5 h-2 w-40 overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <ol className="mt-5 space-y-3">
        {steps.map((step, idx) => {
          const isDone = checked[idx];
          return (
            <li key={idx}>
              <button
                type="button"
                onClick={() => toggleStep(idx)}
                className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                  isDone
                    ? "border-emerald-300 bg-emerald-50/50"
                    : "border-stone-200 bg-stone-50/50 hover:border-emerald-300 hover:bg-white"
                }`}
              >
                {isDone ? (
                  <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                )}
                <div>
                  <p
                    className={`text-sm font-bold ${
                      isDone ? "text-emerald-900 line-through" : "text-slate-900"
                    }`}
                  >
                    Step {idx + 1}: {step.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {step.detail}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Ready to start Step 1 with zero risk?
          </p>
          <p className="text-xs text-slate-600">
            Test {winnerName} on the free plan before cancelling {competitorName}.
          </p>
        </div>
        <PartnerLinkButton
          partnerId={winnerPartnerId}
          label={`Start ${winnerName} Free`}
          sourcePage={`migration-checklist:${slug}`}
          annualSavingsUsd={annualSavingsUsd}
          variant="primary"
        />
      </div>
    </section>
  );
}
