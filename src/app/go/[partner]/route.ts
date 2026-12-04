import { NextResponse } from "next/server";
import { readSiteConfig, resolvePartnerRedirectUrl } from "@/lib/affiliates";

async function sendGa4MeasurementEvent(params: {
  measurementId: string;
  apiSecret: string;
  partner: string;
  src: string;
  referer: string;
  country: string;
}) {
  const endpoint = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(
    params.measurementId
  )}&api_secret=${encodeURIComponent(params.apiSecret)}`;

  const clientId = `${Date.now()}.${Math.floor(Math.random() * 1_000_000_000)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 600);

  try {
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        client_id: clientId,
        events: [
          {
            name: "affiliate_redirect",
            params: {
              partner_id: params.partner,
              source_page: params.src || "direct",
              traffic_referer: params.referer || "none",
              visitor_country: params.country || "unknown",
              engagement_time_msec: 1,
            },
          },
        ],
      }),
    });
  } catch {
    // Never block or fail a redirect because of analytics latency
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(
  req: Request,
  context: { params: Promise<{ partner: string }> }
) {
  const { partner } = await context.params;
  const cleanPartner = partner.trim().toLowerCase();
  const targetUrl = resolvePartnerRedirectUrl(cleanPartner);

  if (!targetUrl) {
    return NextResponse.json({ error: "Partner link not found" }, { status: 404 });
  }

  const reqUrl = new URL(req.url);
  const src = (reqUrl.searchParams.get("src") || reqUrl.searchParams.get("utm_campaign") || "direct").slice(0, 120);
  const referer = (req.headers.get("referer") || "").slice(0, 200);
  const country = (req.headers.get("x-vercel-ip-country") || "unknown").slice(0, 16);

  // Structured server telemetry visible in Vercel Runtime Logs even for direct YouTube/Reddit clicks
  console.log(
    JSON.stringify({
      event: "affiliate_redirect",
      partner: cleanPartner,
      src,
      referer,
      country,
      ts: new Date().toISOString(),
    })
  );

  // Optional GA4 Measurement Protocol hit when GA4_API_SECRET is configured in Vercel env
  const apiSecret = process.env.GA4_API_SECRET?.trim() || "";
  const measurementId = readSiteConfig().gaMeasurementId?.trim() || "";
  if (apiSecret && measurementId) {
    await sendGa4MeasurementEvent({
      measurementId,
      apiSecret,
      partner: cleanPartner,
      src,
      referer,
      country,
    });
  }

  return NextResponse.redirect(targetUrl, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
