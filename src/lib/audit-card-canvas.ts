"use client";

export interface AuditCardPayload {
  badge: string;
  headline: string;
  contextLine: string;
  currentLabel: string;
  currentMonthlyUsd: number;
  winnerLabel: string;
  winnerMonthlyUsd: number;
  annualSavingsUsd: number;
  threeYearSavingsUsd: number;
  savingsPercent: number;
  footerUrl: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function downloadAuditCardPng(payload: AuditCardPayload, filename: string): boolean {
  if (typeof document === "undefined") return false;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  // Dark fintech canvas
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 1200, 675);

  // Top emerald accent bar
  ctx.fillStyle = "#059669";
  ctx.fillRect(0, 0, 1200, 10);

  // Brand + pill
  drawRoundedRect(ctx, 56, 44, 46, 46, 12);
  ctx.fillStyle = "#059669";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 20px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SC", 79, 68);

  ctx.textAlign = "left";
  ctx.font = "800 26px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("StackCut", 116, 62);
  ctx.font = "500 16px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#94A3B8";
  ctx.fillText(payload.badge, 116, 84);

  // Savings % pill
  drawRoundedRect(ctx, 930, 46, 214, 42, 21);
  ctx.fillStyle = "#064E3B";
  ctx.fill();
  ctx.strokeStyle = "#10B981";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#6EE7B7";
  ctx.font = "800 18px ui-monospace, SFMono-Regular, monospace";
  ctx.textAlign = "center";
  ctx.fillText(`-${payload.savingsPercent}% LOWER BILL`, 1037, 68);

  // Headline + Context
  ctx.textAlign = "left";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 38px system-ui, -apple-system, sans-serif";
  ctx.fillText(payload.headline.slice(0, 52), 56, 146);
  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(payload.contextLine.slice(0, 74), 56, 184);

  // Left card: Current Spend
  drawRoundedRect(ctx, 56, 224, 524, 210, 24);
  ctx.fillStyle = "#2A1215";
  ctx.fill();
  ctx.strokeStyle = "#F43F5E";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#FDA4AF";
  ctx.font = "700 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(payload.currentLabel.toUpperCase().slice(0, 34), 88, 266);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 66px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`$${Math.round(payload.currentMonthlyUsd).toLocaleString()}/mo`, 88, 342);
  ctx.fillStyle = "#FB7185";
  ctx.font = "700 22px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`$${Math.round(payload.currentMonthlyUsd * 12).toLocaleString()} / year`, 88, 398);

  // Right card: Recommended Lean Stack
  drawRoundedRect(ctx, 620, 224, 524, 210, 24);
  ctx.fillStyle = "#063B2C";
  ctx.fill();
  ctx.strokeStyle = "#10B981";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#6EE7B7";
  ctx.font = "700 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(payload.winnerLabel.toUpperCase().slice(0, 34), 652, 266);
  ctx.fillStyle = "#34D399";
  ctx.font = "800 66px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`$${Math.round(payload.winnerMonthlyUsd).toLocaleString()}/mo`, 652, 342);
  ctx.fillStyle = "#D1FAE5";
  ctx.font = "700 22px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`$${Math.round(payload.winnerMonthlyUsd * 12).toLocaleString()} / year`, 652, 398);

  // Bottom Savings Banner
  drawRoundedRect(ctx, 56, 462, 1088, 126, 24);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 16px system-ui, -apple-system, sans-serif";
  ctx.fillText("ANNUAL SAVINGS KEPT IN MARGIN", 92, 502);
  ctx.fillStyle = "#34D399";
  ctx.font = "800 50px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`$${Math.round(payload.annualSavingsUsd).toLocaleString()} / yr`, 92, 552);

  ctx.textAlign = "right";
  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 16px system-ui, -apple-system, sans-serif";
  ctx.fillText("3-YEAR COMPOUNDED SAVINGS", 1108, 502);
  ctx.fillStyle = "#FACC15";
  ctx.font = "800 44px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(`$${Math.round(payload.threeYearSavingsUsd).toLocaleString()}`, 1108, 552);

  // Footer
  ctx.textAlign = "left";
  ctx.fillStyle = "#64748B";
  ctx.font = "600 17px system-ui, -apple-system, sans-serif";
  ctx.fillText("Verified 2027 US SaaS Pricing · Zero login required", 56, 632);
  ctx.textAlign = "right";
  ctx.fillStyle = "#34D399";
  ctx.font = "700 18px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(payload.footerUrl, 1144, 632);

  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
  return true;
}
