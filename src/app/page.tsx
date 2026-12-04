import Link from "next/link";
import { ArrowRight, Calculator, Mail, PlayCircle, Scale, ShieldCheck, Workflow } from "lucide-react";
import { StackSaverCalculator } from "@/components/StackSaverCalculator";
import { COMPARISONS } from "@/lib/comparisons";
import { readSiteConfig } from "@/lib/affiliates";
import { readPublishedVideos } from "@/lib/published-videos";

export default function HomePage() {
  const config = readSiteConfig();
  const latestVideos = [...readPublishedVideos()].reverse().slice(0, 3);
  const baseUrl = config.baseUrl.replace(/\/+$/, "");

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "StackCut 2027 SaaS & Creator Cost Calculator",
    url: baseUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Free interactive 2027 cost calculator comparing ClickFunnels, Kajabi, Mailchimp, Kit, Teachable, Skool, Zapier, Make.com & Systeme.io.",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      {/* Compact High-Trust Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          Verified {config.pricingVerifiedLabel} Pricing · 100% Free · No Email Gate
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08]">
          Stop overpaying{" "}
          <span className="text-emerald-700">$1,500–$3,000/yr</span> for stacked
          creator &amp; SaaS subscriptions.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Select the funnel, email, course, and automation tools you pay for today.
          See your exact 1-year and 3-year software bill side-by-side against lean
          2027 alternatives in 10 seconds.
        </p>
      </section>

      {/* Flagship Interactive Calculator Above The Fold */}
      <section className="mt-8 sm:mt-10">
        <StackSaverCalculator sourcePage="home" />
      </section>

      {/* 3 Core Tools Directory */}
      <section className="mt-16">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              All Free 2027 Cost Calculators
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Zero login walls, zero sales popups — just transparent pricing math.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Link
            href="/calculators/stack-saver"
            className="group rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-emerald-400 hover:shadow-md"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Calculator className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-emerald-700">
              Creator Stack Cost Saver
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Audit ClickFunnels, Kajabi, Mailchimp, Teachable, Skool &amp; Zapier
              together and get a shareable breakdown link.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Open calculator <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/calculators/email-pricing"
            className="group rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-emerald-400 hover:shadow-md"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Mail className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-emerald-700">
              Email Pricing Calculator (500–50k)
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Slide to your exact list size and compare Mailchimp, Kit, Brevo,
              GetResponse &amp; Systeme.io monthly vs. annual.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Compare email tiers <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/calculators/ai-automation"
            className="group rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-emerald-400 hover:shadow-md"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Workflow className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-emerald-700">
              AI Voice &amp; Automation Estimator
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Calculate Zapier vs. Make.com monthly task bills (up to 50k ops) and
              exact ElevenLabs voice plan tiers.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Estimate automation bill <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* High-Intent Head-to-Head Comparisons */}
      <section className="mt-16">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Head-to-Head 2027 Pricing Breakdowns
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Honest comparisons — including who should <strong>not</strong> switch.
            </p>
          </div>
          <Link
            href="/compare"
            className="hidden text-sm font-semibold text-emerald-700 hover:underline sm:inline-flex sm:items-center sm:gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COMPARISONS.slice(0, 9).map((cmp) => (
            <Link
              key={cmp.slug}
              href={`/compare/${cmp.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-emerald-400 hover:shadow-sm"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  <Scale className="h-3 w-3 text-emerald-600" />
                  {cmp.competitorName} vs {cmp.winnerName}
                </span>
                <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 group-hover:text-emerald-700">
                  {cmp.headline}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {cmp.quickVerdict}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                Run live comparison <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Published YouTube Video Breakdowns (Auto-synced from Cloud Autopilot) */}
      {latestVideos.length > 0 ? (
        <section className="mt-16">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Latest Video Cost Audits
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                2-minute visual breakdowns updated daily from the StackCut YouTube channel.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {latestVideos.map((vid) => (
              <a
                key={vid.youtubeVideoId}
                href={`https://youtu.be/${vid.youtubeVideoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:border-emerald-400 hover:shadow-md"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${vid.youtubeVideoId}/hqdefault.jpg`}
                    alt={vid.ytTitle}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                    <PlayCircle className="h-3.5 w-3.5 text-emerald-400" />
                    Watch on YouTube
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-emerald-700">
                    {vid.ytTitle}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
