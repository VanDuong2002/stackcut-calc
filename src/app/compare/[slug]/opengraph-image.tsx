import { ImageResponse } from "next/og";
import { getComparisonBySlug } from "@/lib/comparisons";

export const alt = "StackCut 2027 SaaS Pricing Comparison";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CompareOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getComparisonBySlug(slug);

  const compName = spec?.competitorName || "Legacy SaaS";
  const winName = spec?.winnerName || "Systeme.io";
  const compMonthly = spec?.competitorMonthlyUsd ?? 149;
  const winMonthly = spec?.winnerMonthlyUsd ?? 17;
  const annualSavings = Math.max(0, (compMonthly - winMonthly) * 12);
  const savingsPct = Math.round(((compMonthly - winMonthly) / Math.max(compMonthly, 1)) * 100);
  const benchmark = spec?.benchmarkLabel || "Verified 2027 US Pricing";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0F172A",
          color: "#FFFFFF",
          padding: "46px 56px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "#059669",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 800,
              }}
            >
              SC
            </div>
            <span style={{ fontSize: "24px", fontWeight: 800 }}>StackCut 2027 Cost Audit</span>
          </div>

          <div
            style={{
              background: "#059669",
              color: "#FFFFFF",
              padding: "8px 20px",
              borderRadius: "999px",
              fontSize: "18px",
              fontWeight: 800,
              display: "flex",
            }}
          >
            {`SAVE -${savingsPct}% / YEAR`}
          </div>
        </div>

        <div style={{ display: "flex", gap: "28px", alignItems: "stretch" }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: "#2A1215",
              border: "3px solid #F43F5E",
              borderRadius: "24px",
              padding: "30px 32px",
            }}
          >
            <span style={{ fontSize: "20px", fontWeight: 700, color: "#FDA4AF" }}>
              {compName.toUpperCase()}
            </span>
            <span style={{ fontSize: "72px", fontWeight: 800, marginTop: "8px" }}>
              {`$${compMonthly}/mo`}
            </span>
            <span style={{ fontSize: "24px", fontWeight: 700, color: "#FB7185", marginTop: "8px" }}>
              {`$${(compMonthly * 12).toLocaleString()} / year`}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: "#063B2C",
              border: "3px solid #10B981",
              borderRadius: "24px",
              padding: "30px 32px",
            }}
          >
            <span style={{ fontSize: "20px", fontWeight: 700, color: "#6EE7B7" }}>
              {winName.toUpperCase()}
            </span>
            <span style={{ fontSize: "72px", fontWeight: 800, color: "#34D399", marginTop: "8px" }}>
              {`$${winMonthly}/mo`}
            </span>
            <span style={{ fontSize: "24px", fontWeight: 700, color: "#FFFFFF", marginTop: "8px" }}>
              {`Save $${annualSavings.toLocaleString()} / year`}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #1E293B",
            paddingTop: "18px",
          }}
        >
          <span style={{ fontSize: "20px", color: "#CBD5E1" }}>{benchmark}</span>
          <span style={{ fontSize: "20px", fontWeight: 700, color: "#FACC15" }}>
            Free Interactive 2027 Calculator →
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
