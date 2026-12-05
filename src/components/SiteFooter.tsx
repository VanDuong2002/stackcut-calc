import Link from "next/link";
import type { SiteConfig } from "@/lib/affiliates";

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <p className="text-base font-bold text-slate-900">{config.siteName}</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Independent, zero-signup software pricing calculators helping solo
              creators, coaches, and small businesses stop overpaying for stacked
              monthly subscriptions.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              {config.disclosureShort}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Calculators
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/calculators/stack-saver" className="hover:text-emerald-700">
                  Creator Stack Cost Saver
                </Link>
              </li>
              <li>
                <Link href="/calculators/email-pricing" className="hover:text-emerald-700">
                  Email Pricing Calculator
                </Link>
              </li>
              <li>
                <Link href="/calculators/ai-automation" className="hover:text-emerald-700">
                  AI &amp; Automation Calculator
                </Link>
              </li>
              <li>
                <Link href="/pricing-table" className="hover:text-emerald-700">
                  2027 Master Pricing Table
                </Link>
              </li>
              <li>
                <Link href="/quiz" className="hover:text-emerald-700">
                  30-Second Stack Quiz
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Comparisons &amp; Info
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/compare/clickfunnels-vs-systeme" className="hover:text-emerald-700">
                  ClickFunnels vs Systeme.io
                </Link>
              </li>
              <li>
                <Link href="/compare/kajabi-vs-systeme" className="hover:text-emerald-700">
                  Kajabi vs Systeme.io
                </Link>
              </li>
              <li>
                <Link href="/compare/zapier-vs-make" className="hover:text-emerald-700">
                  Zapier vs Make.com
                </Link>
              </li>
              <li>
                <Link href="/methodology" className="hover:text-emerald-700">
                  Pricing Methodology ({config.pricingVerifiedLabel})
                </Link>
              </li>
              <li>
                <Link href="/disclosure" className="hover:text-emerald-700">
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-emerald-700">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-stone-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {config.siteName}. Pricing data last verified {config.pricingVerifiedLabel}.</p>
          <p>Zero login required · Calculations run locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
