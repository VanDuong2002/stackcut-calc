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
