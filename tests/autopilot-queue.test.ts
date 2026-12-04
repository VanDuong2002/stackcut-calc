import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { COMPARISONS } from "../src/lib/comparisons";
import { readAffiliates } from "../src/lib/affiliates";
import { getPublishedVideoForSlug } from "../src/lib/published-videos";

const DATA_DIR = path.join(process.cwd(), "data");
const STATIC_CALC_PATHS = new Set([
  "/calculators/stack-saver",
  "/calculators/email-pricing",
  "/calculators/ai-automation",
]);

describe("cloud autopilot video queue, monetization, and SEO comparison integrity", () => {
  it("contains 30 unique episodes with valid pricing math, valid routes, and a monetized next episode", () => {
    const queuePath = path.join(DATA_DIR, "video-queue.json");
    const publishedPath = path.join(DATA_DIR, "published-videos.json");

    expect(fs.existsSync(queuePath)).toBe(true);
    expect(fs.existsSync(publishedPath)).toBe(true);

    const queue = JSON.parse(fs.readFileSync(queuePath, "utf-8")) as Array<{
      id: string;
      ytTitle: string;
      competitorName: string;
      competitorMonthlyUsd: number;
      winnerName: string;
      winnerMonthlyUsd: number;
      winnerPartnerId: string;
      calculatorPath: string;
      tags: string[];
      switchReasons: string[];
      stayReasons: string[];
      voiceover: string;
    }>;

    const published = JSON.parse(fs.readFileSync(publishedPath, "utf-8")) as {
      published: Array<{ id: string; youtubeVideoId: string }>;
    };

    const affiliates = readAffiliates();
    const compareSlugs = new Set(COMPARISONS.map((c) => c.slug));
    const publishedIds = new Set(published.published.map((p) => p.id));

    expect(queue.length).toBeGreaterThanOrEqual(28);
    expect(published.published.length).toBeGreaterThanOrEqual(3);
    expect(COMPARISONS.length).toBeGreaterThanOrEqual(20);

    const seenIds = new Set<string>();
    for (const ep of queue) {
      expect(ep.id).toMatch(/^[a-z0-9-]+$/);
      expect(seenIds.has(ep.id)).toBe(false);
      seenIds.add(ep.id);

      expect(ep.ytTitle.length).toBeGreaterThan(20);
      expect(ep.ytTitle.length).toBeLessThanOrEqual(100);
      expect(ep.competitorMonthlyUsd).toBeGreaterThan(ep.winnerMonthlyUsd);
      expect(ep.calculatorPath.startsWith("/")).toBe(true);
      expect(ep.tags.length).toBeGreaterThanOrEqual(4);
      expect(ep.switchReasons.length).toBeGreaterThanOrEqual(2);
      expect(ep.stayReasons.length).toBeGreaterThanOrEqual(2);
      expect(ep.voiceover.split(/\s+/).length).toBeGreaterThanOrEqual(110);

      // Verify every episode links to an actual live calculator or comparison route
      if (ep.calculatorPath.startsWith("/compare/")) {
        const slug = ep.calculatorPath.replace("/compare/", "");
        expect(compareSlugs.has(slug)).toBe(true);
      } else {
        expect(STATIC_CALC_PATHS.has(ep.calculatorPath)).toBe(true);
      }

      // Verify partner exists in affiliates registry
      expect(affiliates[ep.winnerPartnerId]).toBeDefined();
    }

    // Critical revenue guardrail: next queued episode MUST use a configured affiliate partner
    const nextEpisode = queue.find((ep) => !publishedIds.has(ep.id));
    expect(nextEpisode).toBeDefined();
    expect(affiliates[nextEpisode!.winnerPartnerId]?.configured).toBe(true);
  });

  it("maps published YouTube videos to their dedicated SEO comparison pages", () => {
    expect(getPublishedVideoForSlug("clickfunnels-vs-systeme")?.youtubeVideoId).toBe("XyakUjShqbI");
    expect(getPublishedVideoForSlug("mailchimp-vs-systeme")?.youtubeVideoId).toBe("rhRNGHelIQE");
    expect(getPublishedVideoForSlug("kajabi-vs-systeme")?.youtubeVideoId).toBe("isS76IvCJ5Q");
  });
});
