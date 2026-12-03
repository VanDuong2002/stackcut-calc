import fs from "node:fs";
import path from "node:path";

export interface SiteConfig {
  siteName: string;
  tagline: string;
  baseUrl: string;
  gaMeasurementId: string;
  pricingVerifiedLabel: string;
  disclosureShort: string;
}

export interface AffiliatePartner {
  id: string;
  name: string;
  category: string;
  url: string;
  affiliateIdParam?: string;
  commissionNote: string;
  signupUrl: string;
  configured: boolean;
}

export type AffiliatesMap = Record<string, AffiliatePartner>;

const DATA_DIR = path.join(process.cwd(), "data");

const DEFAULT_CONFIG: SiteConfig = {
  siteName: "StackCut",
  tagline: "Free Creator, Email & AI Software Cost Calculators (2026)",
  baseUrl: "http://localhost:3000",
  gaMeasurementId: "",
  pricingVerifiedLabel: "December 2026",
  disclosureShort:
    "StackCut is reader-supported. Some links on this site are affiliate links, meaning we may earn a commission at no extra cost to you if you choose to upgrade.",
};

export function isAdminEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidGaMeasurementId(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^(G|GT|AW|UA)-[A-Z0-9-]+$/i.test(trimmed);
}

function readJson<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
}

function writeJson<T>(filePath: string, payload: T): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2) + "\n", "utf-8");
}

export function readSiteConfig(dataDir = DATA_DIR): SiteConfig {
  return {
    ...DEFAULT_CONFIG,
    ...readJson<Partial<SiteConfig>>(path.join(dataDir, "site-config.json"), {}),
  };
}

export function writeSiteConfig(config: SiteConfig, dataDir = DATA_DIR): void {
  writeJson(path.join(dataDir, "site-config.json"), config);
}

export function readAffiliates(dataDir = DATA_DIR): AffiliatesMap {
  return readJson<AffiliatesMap>(path.join(dataDir, "affiliates.json"), {});
}

export function writeAffiliates(affiliates: AffiliatesMap, dataDir = DATA_DIR): void {
  writeJson(path.join(dataDir, "affiliates.json"), affiliates);
}

export function resolvePartnerRedirectUrl(
  partnerId: string,
  dataDir = DATA_DIR
): string | null {
  const cleanId = partnerId.trim().toLowerCase();
  const affiliates = readAffiliates(dataDir);
  const partner = affiliates[cleanId];
  if (!partner || !isValidHttpUrl(partner.url)) {
    return null;
  }
  return partner.url.trim();
}
