import Link from "next/link";
import { Calculator } from "lucide-react";

export function SiteHeader({ siteName }: { siteName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              {siteName}
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              2027 SaaS Cost Calculators
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 text-sm font-medium text-slate-600 sm:gap-2">
          <Link
            href="/calculators/stack-saver"
            className="rounded-lg px-2.5 py-1.5 transition hover:bg-stone-100 hover:text-slate-900"
          >
            Stack Saver
          </Link>
          <Link
            href="/calculators/email-pricing"
            className="rounded-lg px-2.5 py-1.5 transition hover:bg-stone-100 hover:text-slate-900"
          >
            Email Pricing
          </Link>
          <Link
            href="/calculators/ai-automation"
            className="hidden rounded-lg px-2.5 py-1.5 transition hover:bg-stone-100 hover:text-slate-900 sm:inline-block"
          >
            AI &amp; Automation
          </Link>
          <Link
            href="/pricing-table"
            className="hidden rounded-lg px-2.5 py-1.5 transition hover:bg-stone-100 hover:text-slate-900 md:inline-block"
          >
            2027 Table
          </Link>
          <Link
            href="/compare"
            className="rounded-lg px-2.5 py-1.5 transition hover:bg-stone-100 hover:text-slate-900"
          >
            Compare
          </Link>
          <Link
            href="/quiz"
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            30s Quiz
          </Link>
        </nav>
      </div>
    </header>
  );
}
