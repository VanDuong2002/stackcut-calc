import type { Metadata } from "next";
import { readSiteConfig } from "@/lib/affiliates";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: "FTC affiliate disclosure for StackCut free software cost calculators.",
};

export default function DisclosurePage() {
  const config = readSiteConfig();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Affiliate Disclosure
      </h1>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>{config.disclosureShort}</p>
        <p>
          In accordance with FTC guidelines, please assume that outbound links going
          through <code>/go/...</code> to software providers such as Systeme.io, Kit
          (ConvertKit), Brevo, GetResponse, Make.com, ElevenLabs, and Hostinger are
          affiliate links.
        </p>
        <p>
          Our pricing calculators run on deterministic, publicly verifiable tier
          tables — affiliate partnerships never change a platform&apos;s calculated
          monthly or annual price. Using our links costs you nothing extra and keeps
          all {config.siteName} calculators 100% free and ad-free.
        </p>
      </div>
    </div>
  );
}
