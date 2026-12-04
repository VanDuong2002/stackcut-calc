import { ImageResponse } from "next/og";

export const alt = "StackCut — Free 2027 Creator, Email & AI SaaS Cost Calculators";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "#059669",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 800,
              }}
            >
              SC
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 800 }}>StackCut</span>
              <span style={{ fontSize: "16px", color: "#94A3B8" }}>
                Verified 2027 SaaS Cost Calculators
              </span>
            </div>
          </div>

          <div
            style={{
              background: "#064E3B",
              border: "2px solid #10B981",
              color: "#6EE7B7",
              padding: "10px 22px",
              borderRadius: "999px",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            100% FREE · NO SIGNUP
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "14px", fontSize: "56px", fontWeight: 800, lineHeight: 1.08 }}>
            <span>Stop Overpaying</span>
            <span style={{ color: "#34D399" }}>$1,500–$3,500/Yr</span>
          </div>
          <div style={{ display: "flex", fontSize: "52px", fontWeight: 800, lineHeight: 1.08 }}>
            for Stacked SaaS &amp; Creator Tools.
          </div>
          <div style={{ display: "flex", fontSize: "24px", color: "#CBD5E1", lineHeight: 1.4, marginTop: "6px" }}>
            Compare real 2027 bills across ClickFunnels, Kajabi, Mailchimp, Kit, Teachable, Skool, Zapier, Make.com &amp; Systeme.io.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #1E293B",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "16px", fontSize: "18px", color: "#94A3B8" }}>
            <span>• 3 Interactive Calculators</span>
            <span>• 25 Head-to-Head Audits</span>
            <span>• 3-Year Savings Math</span>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 700, color: "#FACC15" }}>
            stackcut-calc.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
