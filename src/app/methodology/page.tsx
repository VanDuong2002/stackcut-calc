import type { Metadata } from "next";
import { readSiteConfig } from "@/lib/affiliates";

export const metadata: Metadata = {
  title: "Pricing Methodology & Verification",
  description:
    "How StackCut collects, verifies, and models 2026 SaaS pricing tiers for creator, email, and automation platforms.",
};

export default function MethodologyPage() {
  const config = readSiteConfig();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Pricing Methodology
      </h1>
      <p className="mt-3 text-sm text-slate-500">
        Last verified: {config.pricingVerifiedLabel}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-lg font-bold text-slate-900">1. Published US List Prices</h2>
          <p className="mt-2">
            Every calculator uses publicly published US dollar list pricing directly
            from each vendor&apos;s official pricing page (excluding temporary promo
            coupons or custom enterprise contracts).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">2. Annual Billing Normalization</h2>
          <p className="mt-2">
            When you toggle <strong>Annual Billing</strong>, StackCut displays the
            effective monthly rate (annual upfront total divided by 12) based on each
            vendor&apos;s published annual discount (for example, ~17% / 2 months free on
            Systeme.io, Kit, and ElevenLabs; ~20% on Kajabi; 10% on Brevo).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">3. Honest Trade-Offs</h2>
          <p className="mt-2">
            Cheaper does not always mean better for every workflow. Every comparison
            page explicitly includes a <em>&ldquo;Stay if...&rdquo;</em> section noting
            where higher-priced tools like Kajabi, ClickFunnels, Mailchimp, or Zapier
            still make sense.
          </p>
        </section>
      </div>
    </div>
  );
}
