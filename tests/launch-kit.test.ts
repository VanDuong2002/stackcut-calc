import { describe, it, expect } from "vitest";
import { generateLaunchKit } from "../src/lib/launch-kit";

describe("launch-kit generator", () => {
  it("injects the live production baseUrl across Reddit, YouTube, and Pinterest packs", () => {
    const kit = generateLaunchKit("https://stackcut-calc.vercel.app/");
    expect(kit.redditPosts.length).toBeGreaterThanOrEqual(3);
    expect(kit.youtubeScripts.length).toBeGreaterThanOrEqual(3);
    expect(kit.pinterestPins.length).toBeGreaterThanOrEqual(3);

    for (const post of kit.redditPosts) {
      expect(post.body).toContain("https://stackcut-calc.vercel.app");
      expect(post.body).not.toContain("undefined");
      expect(post.body).not.toContain("//calculators");
    }

    for (const video of kit.youtubeScripts) {
      expect(video.description).toContain("https://stackcut-calc.vercel.app");
      expect(video.pinnedComment).toContain("https://stackcut-calc.vercel.app");
    }
  });
});
