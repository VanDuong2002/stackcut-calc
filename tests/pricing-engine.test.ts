import { describe, it, expect } from "vitest";
import {
  calculateAiAutomationCosts,
  calculateEmailPlatformPrices,
  calculateStackSavings,
  buildShareableStackQuery,
  parseShareableStackQuery,
} from "../src/lib/pricing-engine";

describe("pricing-engine: email marketing calculator", () => {
  it("calculates verified 2026 monthly tiers at 5,000 subscribers", () => {
    const quotes = calculateEmailPlatformPrices({
      subscribers: 5000,
      billing: "monthly",
      needsAutomations: true,
    });

    const byId = new Map(quotes.map((q) => [q.id, q]));
    expect(byId.get("systeme")?.monthlyPriceUsd).toBe(17);
    expect(byId.get("systeme")?.planName).toBe("Startup");
    expect(byId.get("mailchimp")?.monthlyPriceUsd).toBe(100);
    expect(byId.get("kit")?.monthlyPriceUsd).toBe(79);
    expect(quotes[0].monthlyPriceUsd).toBeLessThanOrEqual(quotes[quotes.length - 1].monthlyPriceUsd);
  });

  it("offers Systeme.io $0 Free tier up to 2,000 contacts and applies annual discounts", () => {
    const monthly = calculateEmailPlatformPrices({
      subscribers: 1500,
      billing: "monthly",
      needsAutomations: true,
    });
    const annual = calculateEmailPlatformPrices({
      subscribers: 5000,
      billing: "annual",
      needsAutomations: true,
    });

    expect(monthly.find((q) => q.id === "systeme")?.monthlyPriceUsd).toBe(0);
    const systemeAnnual = annual.find((q) => q.id === "systeme")!;
    expect(systemeAnnual.monthlyPriceUsd).toBeCloseTo(14.17, 1);
  });

  it("scales cleanly up to 50,000 contacts without NaN or undefined", () => {
    const quotes = calculateEmailPlatformPrices({
      subscribers: 50000,
      billing: "monthly",
      needsAutomations: true,
    });
    expect(quotes.length).toBeGreaterThanOrEqual(5);
    for (const q of quotes) {
      expect(Number.isFinite(q.monthlyPriceUsd)).toBe(true);
      expect(q.monthlyPriceUsd).toBeGreaterThan(0);
    }
    expect(quotes.find((q) => q.id === "systeme")?.monthlyPriceUsd).toBe(97);
  });
});

describe("pricing-engine: creator stack cost saver", () => {
  it("calculates accurate monthly, annual, and 3-year savings for a bloated creator stack", () => {
    const result = calculateStackSavings({
      funnelTool: "clickfunnels-launch",
      emailTool: "mailchimp-standard",
      courseTool: "teachable-builder",
      automationTool: "zapier-pro-2k",
      subscribers: 5000,
      coursesCount: 2,
      billing: "monthly",
    });

    expect(result.currentMonthlyUsd).toBeGreaterThan(250);
    expect(result.recommendedMonthlyUsd).toBeLessThan(60);
    expect(result.annualSavingsUsd).toBe((result.currentMonthlyUsd - result.recommendedMonthlyUsd) * 12);
    expect(result.threeYearSavingsUsd).toBe(result.annualSavingsUsd * 3);
    expect(result.savingsPercent).toBeGreaterThan(70);
    expect(result.recommendedSystemePlan).toBe("Startup");
  });

  it("never produces negative savings when user is already on free tools", () => {
    const result = calculateStackSavings({
      funnelTool: "none",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 500,
      coursesCount: 0,
      billing: "monthly",
    });

    expect(result.currentMonthlyUsd).toBe(0);
    expect(result.annualSavingsUsd).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });

  it("round-trips shareable URL query state safely", () => {
    const original = {
      funnelTool: "kajabi-growth" as const,
      emailTool: "kit-creator" as const,
      courseTool: "none" as const,
      automationTool: "zapier-pro-10k" as const,
      subscribers: 10000,
      coursesCount: 4,
      billing: "annual" as const,
    };
    const qs = buildShareableStackQuery(original);
    const parsed = parseShareableStackQuery(new URLSearchParams(qs));
    expect(parsed).toEqual(original);
  });
});

describe("pricing-engine: AI voice and automation calculator", () => {
  it("picks accurate ElevenLabs tier and proves Make.com beats Zapier at 10,000 ops/mo", () => {
    const res = calculateAiAutomationCosts({
      audioMinutesPerMonth: 90,
      operationsPerMonth: 10000,
      billing: "monthly",
    });

    expect(res.elevenLabs.planName).toBe("Creator");
    expect(res.elevenLabs.monthlyPriceUsd).toBe(22);
    expect(res.make.monthlyPriceUsd).toBe(16);
    expect(res.zapier.monthlyPriceUsd).toBeGreaterThan(res.make.monthlyPriceUsd * 3);
    expect(res.automationAnnualSavingsUsd).toBeGreaterThan(500);
  });
});
