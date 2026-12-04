import type { Metadata } from "next";
import { StackSaverCalculator } from "@/components/StackSaverCalculator";

export const metadata: Metadata = {
  title: "Creator & Funnel Stack Cost Calculator (2027)",
  description:
    "Calculate your exact monthly, annual, and 3-year SaaS software bill across ClickFunnels, Kajabi, Mailchimp, Kit, Teachable & Zapier vs. lean all-in-one alternatives.",
  alternates: { canonical: "/calculators/stack-saver" },
};

export default function StackSaverPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          Free Interactive Tool · 2027 Verified Pricing
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Creator &amp; Funnel Stack Cost Saver Calculator
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Select the separate tools you currently pay for, set your subscriber count,
          and instantly see how much consolidating saves over 12 and 36 months.
        </p>
      </div>

      <div className="mt-8">
        <StackSaverCalculator sourcePage="calculator:stack-saver" />
      </div>
    </div>
  );
}
