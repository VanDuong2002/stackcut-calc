import fs from "node:fs";
import path from "node:path";

export interface PublishedVideoRecord {
  id: string;
  ytTitle: string;
  youtubeVideoId: string;
  youtubeShortId?: string;
  compareSlug?: string;
  publishedAt: string;
}

const ALIAS_MAP: Record<string, string> = {
  "mailchimp-pricing-2026": "mailchimp-vs-systeme",
  "mailchimp-pricing-2027": "mailchimp-vs-systeme",
  "clickfunnels-vs-kajabi-vs-systeme-2026": "clickfunnels-vs-systeme",
  "clickfunnels-vs-kajabi-vs-systeme-2027": "clickfunnels-vs-systeme",
  "zapier-vs-make-50k-tasks-2026": "zapier-vs-make",
  "zapier-vs-make-50k-tasks-2027": "zapier-vs-make",
  "kajabi-pro-vs-systeme-unlimited-2026": "kajabi-vs-systeme",
  "kajabi-pro-vs-systeme-unlimited-2027": "kajabi-vs-systeme",
};

function normalizeEpisodeIdToSlug(id: string): string {
  if (ALIAS_MAP[id]) return ALIAS_MAP[id];
  return id.replace(/-(2026|2027)$/, "");
}

export function readPublishedVideos(dataDir = path.join(process.cwd(), "data")): PublishedVideoRecord[] {
  const filePath = path.join(dataDir, "published-videos.json");
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8")) as {
      published?: PublishedVideoRecord[];
    };
    return Array.isArray(parsed.published) ? parsed.published : [];
  } catch {
    return [];
  }
}

export function getPublishedVideoForSlug(
  slug: string,
  dataDir = path.join(process.cwd(), "data")
): PublishedVideoRecord | null {
  const records = readPublishedVideos(dataDir);
  for (const row of records) {
    if (!row.youtubeVideoId) continue;
    if (row.compareSlug === slug) return row;
    if (normalizeEpisodeIdToSlug(row.id) === slug) return row;
  }
  return null;
}

export interface AutopilotStatusSummary {
  totalQueued: number;
  publishedCount: number;
  remainingCount: number;
  latestPublished: PublishedVideoRecord[];
  nextEpisode: {
    id: string;
    ytTitle: string;
    winnerPartnerId: string;
    calculatorPath: string;
  } | null;
}

export function readAutopilotStatus(
  dataDir = path.join(process.cwd(), "data")
): AutopilotStatusSummary {
  const published = readPublishedVideos(dataDir);
  const publishedIds = new Set(published.map((p) => p.id));
  const queuePath = path.join(dataDir, "video-queue.json");
  let queue: Array<{
    id: string;
    ytTitle: string;
    winnerPartnerId: string;
    calculatorPath: string;
  }> = [];

  if (fs.existsSync(queuePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(queuePath, "utf-8"));
      if (Array.isArray(parsed)) queue = parsed;
    } catch {
      queue = [];
    }
  }

  const remaining = queue.filter((ep) => !publishedIds.has(ep.id));
  const next = remaining[0] || null;

  return {
    totalQueued: queue.length,
    publishedCount: published.length,
    remainingCount: remaining.length,
    latestPublished: [...published].reverse().slice(0, 6),
    nextEpisode: next
      ? {
          id: next.id,
          ytTitle: next.ytTitle,
          winnerPartnerId: next.winnerPartnerId,
          calculatorPath: next.calculatorPath,
        }
      : null,
  };
}
