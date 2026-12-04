import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, PlayCircle, Scale, XCircle } from "lucide-react";
import { COMPARISONS, getComparisonBySlug, getRelatedComparisons } from "@/lib/comparisons";
import { getPublishedVideoForSlug } from "@/lib/published-videos";
import { StackSaverCalculator } from "@/components/StackSaverCalculator";
import { EmailPricingCalculator } from "@/components/EmailPricingCalculator";
import { AiAutomationCalculator } from "@/components/AiAutomationCalculator";
import { PartnerLinkButton } from "@/components/PartnerLinkButton";
import { MigrationChecklist } from "@/components/MigrationChecklist";
import { StickyComparisonCta } from "@/components/StickyComparisonCta";
import { readSiteConfig } from "@/lib/affiliates";

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getComparisonBySlug(slug);
  if (!spec) return { title: "Comparison Not Found" };

  return {
    title: spec.title,
    description: spec.subtitle,
    alternates: {
      canonical: `/compare/${spec.slug}`,
    },
    openGraph: {
      title: spec.title,
      description: spec.quickVerdict,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: spec.title,
      description: spec.quickVerdict,
    },
  };
}

export default async function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getComparisonBySlug(slug);
  if (!spec) notFound();

  const publishedVideo = getPublishedVideoForSlug(slug);
  const related = getRelatedComparisons(slug, 4);

  const compAnnual = spec.competitorMonthlyUsd * 12;
  const winAnnual = spec.winnerMonthlyUsd * 12;
  const annualSavings = Math.max(0, compAnnual - winAnnual);
  const threeYearSavings = annualSavings * 3;
  const savingsPct = Math.round(
    ((spec.competitorMonthlyUsd - spec.winnerMonthlyUsd) / Math.max(spec.competitorMonthlyUsd, 1)) * 100
  );

  const baseUrl = readSiteConfig().baseUrl.replace(/\/+$/, "");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: spec.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "2027 Comparisons",
        item: `${baseUrl}/compare`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${spec.competitorName} vs ${spec.winnerName}`,
        item: `${baseUrl}/compare/${spec.slug}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Link
        href="/compare"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        All {COMPARISONS.length} 2027 comparisons
      </Link>

      <header className="mt-5 max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          2027 Interactive Cost Breakdown · {spec.category}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {spec.headline}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {spec.subtitle}
        </p>
      </header>

      {/* Bottom-Line Quick Verdict Box */}
      <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Quick 2027 Verdict · {spec.benchmarkLabel}
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-slate-900">
            {spec.quickVerdict}
          </p>
        </div>
        <div className="mt-4 shrink-0 sm:mt-0">
          <PartnerLinkButton
            partnerId={spec.winnerPartnerId}
            label={`Try ${spec.winnerName} Free`}
            sourcePage={`compare-hero:${spec.slug}`}
            annualSavingsUsd={annualSavings}
            variant="primary"
          />
        </div>
      </div>

      {/* Side-by-Side Verified 2027 Pricing Table */}
      <section className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="border-b border-stone-200 bg-stone-50 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            At-a-Glance 2027 Cost Comparison ({spec.benchmarkLabel})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Platform</th>
                <th className="px-5 py-3 font-semibold">Monthly Bill</th>
                <th className="px-5 py-3 font-semibold">1-Year Total</th>
                <th className="px-5 py-3 font-semibold">3-Year Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">{spec.competitorName}</td>
                <td className="px-5 py-3.5 font-mono font-bold text-rose-700">
                  ${spec.competitorMonthlyUsd.toLocaleString()}/mo
                </td>
                <td className="px-5 py-3.5 font-mono text-slate-700">${compAnnual.toLocaleString()}/yr</td>
                <td className="px-5 py-3.5 font-mono text-slate-700">
                  ${(compAnnual * 3).toLocaleString()}
                </td>
              </tr>
              <tr className="bg-emerald-50/40">
                <td className="px-5 py-3.5 font-bold text-emerald-900">
                  {spec.winnerName}{" "}
                  <span className="ml-1.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    -{savingsPct}% BILL
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono font-bold text-emerald-700">
                  ${spec.winnerMonthlyUsd.toLocaleString()}/mo
                </td>
                <td className="px-5 py-3.5 font-mono font-semibold text-emerald-800">
                  ${winAnnual.toLocaleString()}/yr
                </td>
                <td className="px-5 py-3.5 font-mono font-semibold text-emerald-800">
                  ${(winAnnual * 3).toLocaleString()}
                </td>
              </tr>
              <tr className="bg-slate-900 text-white">
                <td className="px-5 py-3.5 font-bold">Total Savings Kept in Margin</td>
                <td className="px-5 py-3.5 font-mono font-bold text-emerald-400">
                  +${Math.max(0, spec.competitorMonthlyUsd - spec.winnerMonthlyUsd).toLocaleString()}/mo
                </td>
                <td className="px-5 py-3.5 font-mono font-bold text-emerald-400">
                  +${annualSavings.toLocaleString()}/yr
                </td>
                <td className="px-5 py-3.5 font-mono font-bold text-emerald-400">
                  +${threeYearSavings.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Embedded Pre-Configured Live Calculator */}
      <section className="mt-8">
        {spec.mode === "stack" ? (
          <StackSaverCalculator
            initialInput={spec.presetStack}
            sourcePage={`compare:${spec.slug}`}
            readUrlParams={false}
          />
        ) : spec.mode === "email" ? (
          <EmailPricingCalculator
            initialSubscribers={spec.presetSubscribers ?? 5000}
            sourcePage={`compare:${spec.slug}`}
          />
        ) : (
          <AiAutomationCalculator
            initialOps={spec.presetOps ?? 10000}
            sourcePage={`compare:${spec.slug}`}
          />
        )}
      </section>

      {/* Embedded YouTube Breakdown (Auto-populated when episode is published) */}
      {publishedVideo ? (
        <section className="mt-12 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <PlayCircle className="h-5 w-5 text-emerald-600" />
              Watch the 2-Minute Video Cost Breakdown
            </h2>
            <a
              href={`https://youtu.be/${publishedVideo.youtubeVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Open on YouTube ↗
            </a>
          </div>
          <div className="mt-4 aspect-video w-full overflow-hidden rounded-xl border border-stone-200 bg-slate-950">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${publishedVideo.youtubeVideoId}`}
              title={publishedVideo.ytTitle}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      ) : null}

      {/* Honest Switch vs Stay Matrix */}
      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Switch to {spec.winnerName} if...
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
            {spec.switchReasons.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <XCircle className="h-5 w-5 text-slate-500" />
            Stay on {spec.competitorName} if...
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
            {spec.stayReasons.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Zero-Downtime 5-Step Migration Checklist */}
      <MigrationChecklist
        slug={spec.slug}
        competitorName={spec.competitorName}
        winnerName={spec.winnerName}
        winnerPartnerId={spec.winnerPartnerId}
        mode={spec.mode}
        annualSavingsUsd={annualSavings}
      />

      {/* FAQs */}
      <section className="mt-12 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <HelpCircle className="h-5 w-5 text-emerald-600" />
          Frequently Asked Questions
        </h2>
        <div className="mt-5 divide-y divide-stone-200">
          {spec.faqs.map((faq, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-sm font-bold text-slate-900">{faq.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal Linking — Related 2027 Comparisons */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Related 2027 Pricing Audits</h2>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            View all {COMPARISONS.length} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/compare/${item.slug}`}
              className="group rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-sm"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                <Scale className="h-2.5 w-2.5 text-emerald-600" />
                {item.competitorName} vs {item.winnerName}
              </span>
              <p className="mt-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-emerald-700">
                {item.headline}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <StickyComparisonCta
        slug={spec.slug}
        competitorName={spec.competitorName}
        winnerName={spec.winnerName}
        winnerPartnerId={spec.winnerPartnerId}
        annualSavingsUsd={annualSavings}
      />
    </div>
  );
}
