"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Crosshair,
  ExternalLink,
  Megaphone,
  Save,
  Settings,
} from "lucide-react";
import type { AffiliatesMap, SiteConfig } from "@/lib/affiliates";
import type { AutopilotStatusSummary } from "@/lib/published-videos";
import { generateLaunchKit } from "@/lib/launch-kit";

interface AdminConsoleProps {
  initialConfig: SiteConfig;
  initialAffiliates: AffiliatesMap;
  autopilot?: AutopilotStatusSummary;
}

export function AdminConsole({
  initialConfig,
  initialAffiliates,
  autopilot,
}: AdminConsoleProps) {
  const [tab, setTab] = useState<"settings" | "launch" | "sniper">("settings");
  const [baseUrl, setBaseUrl] = useState(initialConfig.baseUrl);
  const [gaMeasurementId, setGaMeasurementId] = useState(
    initialConfig.gaMeasurementId
  );
  const [affiliates, setAffiliates] = useState<AffiliatesMap>(initialAffiliates);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const launchKit = useMemo(() => generateLaunchKit(baseUrl), [baseUrl]);

  async function handleSave() {
    setSaving(true);
    setStatusMsg(null);
    try {
      const affPatch: Record<string, { url: string }> = {};
      for (const [id, item] of Object.entries(affiliates)) {
        affPatch[id] = { url: item.url };
      }

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          config: { baseUrl, gaMeasurementId },
          affiliates: affPatch,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Lưu thất bại." });
      } else {
        setAffiliates(data.affiliates);
        setBaseUrl(data.config.baseUrl);
        setGaMeasurementId(data.config.gaMeasurementId);
        setStatusMsg({
          type: "ok",
          text: "Đã lưu link Affiliate & GA4 thành công! Chạy git push để cập nhật lên Vercel.",
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Lỗi kết nối API cục bộ." });
    } finally {
      setSaving(false);
    }
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  }

  const partnerList = Object.values(affiliates);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Chỉ chạy trên máy tính (tự ẩn 404 khi đưa lên Vercel)
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900">
              Quản trị StackCut &amp; Bộ Kéo Traffic Thực Chiến
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Dán link affiliate thật của bạn (ưu tiên Systeme.io duyệt ngay 60% trọn đời) và copy kịch bản đăng Reddit / YouTube / Pinterest.
            </p>
          </div>

          <div className="inline-flex self-start rounded-xl border border-stone-200 bg-stone-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTab("settings")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === "settings" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Link Affiliate &amp; GA4
            </button>
            <button
              type="button"
              onClick={() => setTab("launch")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === "launch" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              Launch Kit
            </button>
            <button
              type="button"
              onClick={() => setTab("sniper")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === "sniper" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-800 hover:text-emerald-950"
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              Săn Khách #1
            </button>
          </div>
        </div>

        {tab === "settings" ? (
          <div className="mt-6 space-y-6">
            {/* YouTube Autopilot Live Status Monitor */}
            {autopilot ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      YouTube 2027 Cloud Autopilot (Long + Shorts · 21:00 VN hàng ngày)
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      Đã đăng: <span className="font-mono text-emerald-700">{autopilot.publishedCount}</span> video · Còn lại trong hàng đợi:{" "}
                      <span className="font-mono text-slate-900">{autopilot.remainingCount}/{autopilot.totalQueued}</span> tập
                    </p>
                  </div>
                  {autopilot.nextEpisode ? (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        affiliates[autopilot.nextEpisode.winnerPartnerId]?.configured
                          ? "bg-emerald-600 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {affiliates[autopilot.nextEpisode.winnerPartnerId]?.configured
                        ? `Tập tới đã có link ăn hoa hồng (${autopilot.nextEpisode.winnerPartnerId})`
                        : `CẢNH BÁO: Tập tới chưa gắn link (${autopilot.nextEpisode.winnerPartnerId})`}
                    </span>
                  ) : null}
                </div>
                {autopilot.nextEpisode ? (
                  <p className="mt-2 text-xs text-slate-700">
                    <strong>Tập lên sóng kế tiếp:</strong> {autopilot.nextEpisode.ytTitle}{" "}
                    <span className="font-mono text-slate-500">({autopilot.nextEpisode.calculatorPath})</span>
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Site & Analytics */}
            <div className="grid gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Link web công khai trên Vercel (Base URL)
                </label>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://stackcut-calc.vercel.app"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Google Analytics 4 ID (để đo click thật)
                </label>
                <input
                  type="text"
                  value={gaMeasurementId}
                  onChange={(e) => setGaMeasurementId(e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Affiliate Partners */}
            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Danh sách Đối tác Affiliate Hoa hồng Cao (Định kỳ USD)
              </h2>
              {partnerList.map((partner) => (
                <div
                  key={partner.id}
                  className="rounded-2xl border border-stone-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{partner.name}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                        {partner.commissionNote}
                      </span>
                      {partner.configured ? (
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                          Đã gắn link riêng
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          Chưa gắn mã affiliate
                        </span>
                      )}
                    </div>
                    <a
                      href={partner.signupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Trang đăng ký đối tác <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="rounded-lg bg-stone-100 px-2.5 py-2 font-mono text-xs text-slate-600">
                      /go/{partner.id}
                    </span>
                    <input
                      type="url"
                      value={partner.url}
                      onChange={(e) =>
                        setAffiliates((prev) => ({
                          ...prev,
                          [partner.id]: { ...prev[partner.id], url: e.target.value },
                        }))
                      }
                      className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            {statusMsg ? (
              <div
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  statusMsg.type === "ok"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-800"
                }`}
              >
                {statusMsg.text}
              </div>
            ) : null}

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Đang lưu..." : "Lưu cấu hình Affiliate & GA4"}
            </button>
          </div>
        ) : tab === "sniper" ? (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <h2 className="text-base font-bold text-slate-900">
                1. Link săn trực tiếp người đang than đắt trên Reddit &amp; Quora (Mở 1-click)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Đừng chờ kênh mới tự có view — hãy trả lời đúng câu hỏi của người đang muốn bỏ Mailchimp, Kajabi, ClickFunnels, Gumroad hôm nay!
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {[
                  {
                    label: "Reddit (7 ngày qua): Than Mailchimp đắt",
                    href: "https://www.google.com/search?q=site:reddit.com+(%22mailchimp+expensive%22+OR+%22mailchimp+alternative%22+OR+%22leaving+mailchimp%22)&tbs=qdr:w",
                  },
                  {
                    label: "Reddit (30 ngày qua): Tìm thay thế Kajabi / Teachable",
                    href: "https://www.google.com/search?q=site:reddit.com+(%22kajabi+alternative%22+OR+%22kajabi+expensive%22+OR+%22teachable+alternative%22)&tbs=qdr:m",
                  },
                  {
                    label: "Reddit (30 ngày qua): ClickFunnels vs Systeme.io",
                    href: "https://www.google.com/search?q=site:reddit.com+(%22clickfunnels+alternative%22+OR+%22clickfunnels+vs+systeme%22)&tbs=qdr:m",
                  },
                  {
                    label: "Reddit (30 ngày qua): Phí Gumroad 10% / Skool $99",
                    href: "https://www.google.com/search?q=site:reddit.com+(%22gumroad+alternative%22+OR+%22skool+alternative%22)&tbs=qdr:m",
                  },
                  {
                    label: "Quora: Câu hỏi thay thế Kajabi / ClickFunnels / Mailchimp",
                    href: "https://www.google.com/search?q=site:quora.com+(%22cheapest+alternative+to+kajabi%22+OR+%22clickfunnels+vs+systeme%22)",
                  },
                  {
                    label: "Mở Quiz 30 giây để chia sẻ cho người đang phân vân",
                    href: `${baseUrl.replace(/\/+$/, "")}/quiz`,
                  },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-emerald-500 hover:text-emerald-700"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                2. Mẫu bình luận tự nhiên (Copy 1-click — tuyệt đối không dán link affiliate thô!)
              </h2>
              {[
                {
                  key: "sniper-mailchimp",
                  title: "Trả lời người than Mailchimp tăng giá",
                  body: `The big jump on Mailchimp hits right at 2,500–5,000 contacts because they also bill unsubscribed contacts if not archived.\n\nQuick 2027 math at 5,000 subs:\n• Mailchimp Standard: ~$100/mo ($1,200/yr)\n• Kit Creator: ~$79/mo (or Free up to 10k basic broadcasts)\n• Brevo: ~$39/mo (volume-based)\n• Systeme.io Startup: $17/mo ($204/yr) with unlimited sends + funnels/courses (Free up to 2,000 contacts)\n\nIf you want to plug in your exact list size, I built a free zero-signup slider here: ${baseUrl.replace(/\/+$/, "")}/calculators/email-pricing?subs=5000`,
                },
                {
                  key: "sniper-kajabi",
                  title: "Trả lời người hỏi Kajabi / Teachable / ClickFunnels quá đắt",
                  body: `If you're under 5,000 contacts and don't specifically need Kajabi's native mobile app, paying $179/mo ($2,148/yr) eats a huge chunk of margin early on.\n\nA lean alternative a lot of solo creators use is Systeme.io — Free up to 2,000 contacts (1 course + 3 funnels + 0% fees) and $17/mo up to 5,000 contacts, saving ~$1,944/year.\n\nI put together a free 2027 side-by-side calculator + 5-step zero-downtime migration checklist here (no email gate): ${baseUrl.replace(/\/+$/, "")}/compare/kajabi-vs-systeme`,
                },
                {
                  key: "sniper-quiz",
                  title: "Trả lời người mới phân vân chọn nền tảng bán khóa học / sản phẩm số",
                  body: `Depends a lot on your list size and whether you need courses/funnels or just a simple newsletter. I built a quick 30-second interactive quiz (zero signup, no email gate) that recommends the cheapest 2027 stack for your numbers: ${baseUrl.replace(/\/+$/, "")}/quiz`,
                },
              ].map((tpl) => (
                <div key={tpl.key} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{tpl.title}</p>
                    <button
                      type="button"
                      onClick={() => copyText(tpl.key, tpl.body)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-500"
                    >
                      {copiedKey === tpl.key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === tpl.key ? "Đã copy!" : "Copy mẫu trả lời"}
                    </button>
                  </div>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                    {tpl.body}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            {/* Reddit Utility Posts */}
            <section>
              <h2 className="text-base font-bold text-slate-900">
                1. Bài chia sẻ Công cụ Miễn phí lên Reddit (Kéo click ngay 24–48h đầu)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Lưu ý: Đăng tự nhiên như người làm công cụ xin góp ý, không chèn link affiliate thô trực tiếp trên Reddit — chỉ dẫn về trang công cụ miễn phí của bạn.
              </p>
              <div className="mt-3 space-y-3">
                {launchKit.redditPosts.map((post, i) => {
                  const key = `reddit-${i}`;
                  const full = `Subreddit: ${post.subreddit}\nTitle: ${post.title}\n\n${post.body}`;
                  return (
                    <div key={key} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                          {post.subreddit}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(key, full)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-500"
                        >
                          {copiedKey === key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === key ? "Đã copy!" : "Copy bài đăng"}
                        </button>
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900">{post.title}</p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                        {post.body}
                      </pre>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* YouTube Long-Form Screen Demo Scripts */}
            <section>
              <h2 className="text-base font-bold text-slate-900">
                2. Kịch bản YouTube Video Dài 3–5 Phút (Quay màn hình thật — Link bấm được trực tiếp!)
              </h2>
              <div className="mt-3 space-y-4">
                {launchKit.youtubeScripts.map((vid, i) => {
                  const key = `yt-${i}`;
                  const bundle = `TITLE: ${vid.title}\nKEYWORD: ${vid.targetKeyword}\n\n--- SCRIPT ---\n${vid.hookAndOutline}\n\n--- DESCRIPTION ---\n${vid.description}\n\n--- PINNED COMMENT ---\n${vid.pinnedComment}`;
                  return (
                    <div key={key} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-emerald-700">
                          {vid.durationLabel} · Từ khóa: {vid.targetKeyword}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(key, bundle)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-500"
                        >
                          {copiedKey === key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === key ? "Đã copy!" : "Copy trọn bộ kịch bản + mô tả"}
                        </button>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-slate-900">{vid.title}</p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                        {vid.hookAndOutline}
                      </pre>
                      <div className="mt-3 rounded-xl border border-stone-200 bg-white p-3">
                        <p className="text-[11px] font-bold uppercase text-slate-500">
                          Mô tả &amp; Bình luận ghim (Link bấm được)
                        </p>
                        <pre className="mt-1 whitespace-pre-wrap font-mono text-[11px] text-slate-700">
                          {vid.pinnedComment}
                        </pre>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Pinterest Pins */}
            <section>
              <h2 className="text-base font-bold text-slate-900">
                3. Bộ Pin Pinterest (Chụp ảnh thật giao diện máy tính — Không dùng mẫu RSS lặp spam)
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {launchKit.pinterestPins.map((pin, i) => {
                  const key = `pin-${i}`;
                  const full = `Board: ${pin.boardName}\nTitle: ${pin.title}\nLink: ${pin.targetUrl}\nDescription:\n${pin.description}`;
                  return (
                    <div key={key} className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-50 p-4">
                      <div>
                        <span className="text-[11px] font-bold text-emerald-700">
                          Board: {pin.boardName}
                        </span>
                        <p className="mt-1 text-xs font-bold text-slate-900">{pin.title}</p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {pin.description}
                        </p>
                        <p className="mt-2 rounded-lg bg-white p-2 text-[11px] text-slate-500">
                          <strong>Ý tưởng ảnh:</strong> {pin.visualBrief}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(key, full)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500"
                      >
                        {copiedKey === key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === key ? "Đã copy!" : "Copy Pin"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
