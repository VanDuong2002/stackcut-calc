import { NextResponse } from "next/server";
import { resolvePartnerRedirectUrl } from "@/lib/affiliates";

export async function GET(
  _req: Request,
  context: { params: Promise<{ partner: string }> }
) {
  const { partner } = await context.params;
  const targetUrl = resolvePartnerRedirectUrl(partner);

  if (!targetUrl) {
    return NextResponse.json({ error: "Partner link not found" }, { status: 404 });
  }

  return NextResponse.redirect(targetUrl, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
