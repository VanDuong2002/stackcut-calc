"use client";

import { ArrowUpRight } from "lucide-react";
import { trackEvent } from "@/lib/client-track";

interface PartnerLinkButtonProps {
  partnerId: string;
  label: string;
  sourcePage: string;
  annualSavingsUsd?: number;
  variant?: "primary" | "secondary" | "subtle";
  className?: string;
}

export function PartnerLinkButton({
  partnerId,
  label,
  sourcePage,
  annualSavingsUsd,
  variant = "primary",
  className = "",
}: PartnerLinkButtonProps) {
  const styles = {
    primary:
      "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20",
    secondary:
      "bg-slate-900 text-white hover:bg-slate-800 shadow-sm",
    subtle:
      "border border-stone-300 bg-white text-slate-900 hover:border-emerald-600 hover:text-emerald-700",
  }[variant];

  const href = `/go/${encodeURIComponent(partnerId)}?src=${encodeURIComponent(sourcePage)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      onClick={() =>
        trackEvent("affiliate_click", {
          partner_id: partnerId,
          source_page: sourcePage,
          ...(typeof annualSavingsUsd === "number" ? { annual_savings_usd: annualSavingsUsd } : {}),
        })
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${styles} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight className="h-4 w-4 shrink-0" />
    </a>
  );
}
