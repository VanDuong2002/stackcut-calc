import type { Metadata } from "next";
import { EmailPricingCalculator } from "@/components/EmailPricingCalculator";

export const metadata: Metadata = {
  title: "Email Marketing Pricing Calculator 2027 (500 to 50,000 Subscribers)",
  description:
    "Slide to your exact subscriber count and compare verified 2027 monthly & annual pricing for Mailchimp, Kit (ConvertKit), Brevo, GetResponse, and Systeme.io.",
  alternates: { canonical: "/calculators/email-pricing" },
};

export default function EmailPricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          500 – 50,000 Contacts · Updated 2027
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Email Marketing Pricing Calculator (2027)
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Most email tools advertise a low starter price that jumps 3x–5x once your
          list passes 2,500 contacts. Compare real tier prices side-by-side below.
        </p>
      </div>

      <div className="mt-8">
        <EmailPricingCalculator sourcePage="calculator:email-pricing" />
      </div>
    </div>
  );
}
