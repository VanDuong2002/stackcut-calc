import { NextRequest, NextResponse } from "next/server";
import {
  isAdminEnabled,
  isValidGaMeasurementId,
  isValidHttpUrl,
  readAffiliates,
  readSiteConfig,
  writeAffiliates,
  writeSiteConfig,
  type AffiliatesMap,
  type SiteConfig,
} from "@/lib/affiliates";

function guard() {
  if (!isAdminEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return null;
}

export async function GET() {
  const blocked = guard();
  if (blocked) return blocked;
  return NextResponse.json({
    config: readSiteConfig(),
    affiliates: readAffiliates(),
  });
}

export async function PUT(req: NextRequest) {
  const blocked = guard();
  if (blocked) return blocked;

  const body = (await req.json()) as {
    config?: Partial<SiteConfig>;
    affiliates?: Record<string, { url?: string }>;
  };

  const currentConfig = readSiteConfig();
  const nextConfig: SiteConfig = { ...currentConfig };

  if (body.config) {
    if (body.config.baseUrl !== undefined) {
      const cleanBase = body.config.baseUrl.trim();
      if (!isValidHttpUrl(cleanBase)) {
        return NextResponse.json(
          { error: "Base URL phải bắt đầu bằng https:// hoặc http://" },
          { status: 400 }
        );
      }
      nextConfig.baseUrl = cleanBase.replace(/\/+$/, "");
    }

    if (body.config.gaMeasurementId !== undefined) {
      const cleanGa = body.config.gaMeasurementId.trim();
      if (!isValidGaMeasurementId(cleanGa)) {
        return NextResponse.json(
          { error: "GA4 Measurement ID không hợp lệ (ví dụ: G-XXXXXXXXXX)" },
          { status: 400 }
        );
      }
      nextConfig.gaMeasurementId = cleanGa;
    }

    if (body.config.siteName?.trim()) {
      nextConfig.siteName = body.config.siteName.trim();
    }
  }

  const currentAffiliates = readAffiliates();
  const nextAffiliates: AffiliatesMap = { ...currentAffiliates };

  if (body.affiliates) {
    for (const [id, patch] of Object.entries(body.affiliates)) {
      if (!nextAffiliates[id] || patch.url === undefined) continue;
      const cleanUrl = patch.url.trim();
      if (!isValidHttpUrl(cleanUrl)) {
        return NextResponse.json(
          { error: `Link affiliate của ${nextAffiliates[id].name} không hợp lệ.` },
          { status: 400 }
        );
      }
      const isCustomized =
        cleanUrl.includes("?") ||
        cleanUrl.includes("/ref") ||
        cleanUrl.includes("partnerstack") ||
        cleanUrl.includes("sjv.io") ||
        cleanUrl.includes("pxf.io") ||
        cleanUrl !== currentAffiliates[id].url;

      nextAffiliates[id] = {
        ...nextAffiliates[id],
        url: cleanUrl,
        configured: Boolean(isCustomized && cleanUrl.length > 15),
      };
    }
  }

  writeSiteConfig(nextConfig);
  writeAffiliates(nextAffiliates);

  return NextResponse.json({
    config: nextConfig,
    affiliates: nextAffiliates,
  });
}
