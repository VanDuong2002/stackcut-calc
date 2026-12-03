import { describe, it, expect, afterEach } from "vitest";
import {
  isAdminEnabled,
  isValidGaMeasurementId,
  isValidHttpUrl,
  readAffiliates,
  resolvePartnerRedirectUrl,
} from "../src/lib/affiliates";

const originalEnv = process.env.NODE_ENV;

afterEach(() => {
  (process.env as Record<string, string | undefined>).NODE_ENV = originalEnv;
});

describe("admin guard and affiliate link safety", () => {
  it("disables admin in production and enables it in development", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    expect(isAdminEnabled()).toBe(false);

    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    expect(isAdminEnabled()).toBe(true);
  });

  it("validates HTTP URLs and GA4 IDs strictly against injection", () => {
    expect(isValidHttpUrl("https://systeme.io/?sa=sa0123456")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl("not-a-url")).toBe(false);

    expect(isValidGaMeasurementId("G-9XK2LMN8PQ")).toBe(true);
    expect(isValidGaMeasurementId("")).toBe(true);
    expect(isValidGaMeasurementId("G-123'); alert(1);//")).toBe(false);
  });

  it("resolves known partner affiliate URLs and returns null for unknown partners", () => {
    const affiliates = readAffiliates();
    expect(affiliates.systeme.name).toBe("Systeme.io");
    expect(affiliates.systeme.configured).toBe(true);
    expect(resolvePartnerRedirectUrl("systeme")).toBe(
      "https://systeme.io/?sa=sa02880103967f8b804df297315213bf7be46b69fd"
    );
    expect(resolvePartnerRedirectUrl("non-existent-partner")).toBeNull();
  });
});
