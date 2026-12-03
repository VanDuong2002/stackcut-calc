import type { Metadata } from "next";
import { readSiteConfig } from "@/lib/affiliates";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for StackCut interactive calculators.",
};

export default function PrivacyPage() {
  const config = readSiteConfig();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Privacy Policy
      </h1>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          {config.siteName} requires zero account creation and never asks for your
          email address to use any calculator. All cost calculations execute locally
          inside your browser.
        </p>
        <p>
          If Google Analytics 4 is enabled, we collect anonymized aggregate usage
          metrics (page views, calculator interactions, and outbound partner clicks)
          solely to improve our calculators and keep pricing tables accurate.
        </p>
        <p>
          When you click an outbound link to a third-party software vendor, that
          vendor&apos;s privacy policy and affiliate cookie terms apply.
        </p>
      </div>
    </div>
  );
}
