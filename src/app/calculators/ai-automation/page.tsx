import type { Metadata } from "next";
import { AiAutomationCalculator } from "@/components/AiAutomationCalculator";

export const metadata: Metadata = {
  title: "Zapier vs Make.com & ElevenLabs AI Cost Calculator (2027)",
  description:
    "Estimate your monthly no-code automation bill (Zapier vs Make.com from 500 to 50,000 operations) and exact ElevenLabs AI voice tier in seconds.",
  alternates: { canonical: "/calculators/ai-automation" },
};

export default function AiAutomationPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          No-Code &amp; AI Production · 2027 Tiers
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          AI Voice &amp; Automation Cost Calculator
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Dial in your monthly automation operations and AI voice minutes to see how
          Make.com stacks up against Zapier — plus which ElevenLabs plan avoids wasted
          unused credits.
        </p>
      </div>

      <div className="mt-8">
        <AiAutomationCalculator sourcePage="calculator:ai-automation" />
      </div>
    </div>
  );
}
