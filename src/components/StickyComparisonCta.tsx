"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PartnerLinkButton } from "./PartnerLinkButton";

interface StickyComparisonCtaProps {
  slug: string;
  competitorName: string;
  winnerName: string;
  winnerPartnerId: string;
  annualSavingsUsd: number;
}

export function StickyComparisonCta({
  slug,
  competitorName,
  winnerName,
  winnerPartnerId,
  annualSavingsUsd,
}: StickyComparisonCtaProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 420);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible || dismissed || annualSavingsUsd <= 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-emerald-700 sm:text-sm">
            Save ${annualSavingsUsd.toLocaleString()}/year switching from {competitorName}
          </p>
          <p className="hidden text-xs text-slate-500 sm:block">
            Test {winnerName} free first with zero downtime — affiliate link ($0 extra cost).
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <PartnerLinkButton
            partnerId={winnerPartnerId}
            label={`Try ${winnerName} Free`}
            sourcePage={`sticky-cta:${slug}`}
            annualSavingsUsd={annualSavingsUsd}
            variant="primary"
            className="px-3.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss savings bar"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
