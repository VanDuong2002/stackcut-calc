import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");

describe("cloud autopilot video queue and published log integrity", () => {
  it("contains at least 12 unique high-intent episodes with valid pricing math and URLs", () => {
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

    expect(queue.length).toBeGreaterThanOrEqual(12);
    expect(published.published.length).toBeGreaterThanOrEqual(2);

    const seenIds = new Set(published.published.map((p) => p.id));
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
    }
  });
});
