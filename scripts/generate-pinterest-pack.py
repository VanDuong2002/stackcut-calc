#!/usr/bin/env python3
"""
Generate 12 crisp 1000x1500 2027 Pinterest vertical infographic pins + Bulk Upload CSV
from data/video-queue.json (prioritizing monetized Systeme.io comparison pages).
Outputs:
- marketing-kit/pinterest-2027/pin-XX-<slug>.png
- marketing-kit/PINTEREST-2027-BULK.csv
"""

import csv
import json
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_DIR = ROOT / "marketing-kit" / "pinterest-2027"
OUT_DIR.mkdir(parents=True, exist_ok=True)
CSV_PATH = ROOT / "marketing-kit" / "PINTEREST-2027-BULK.csv"

PALETTES = [
    {"bg": "#FAFAF9", "top": "#059669", "pill_bg": "#ECFDF5", "pill_fg": "#047857", "cta": "#0F172A"},
    {"bg": "#FFFFFF", "top": "#0F172A", "pill_bg": "#F0FDFA", "pill_fg": "#0F766E", "cta": "#059669"},
    {"bg": "#F8FAFC", "top": "#16A34A", "pill_bg": "#F0FDF4", "pill_fg": "#166534", "cta": "#1E293B"},
]


def load_font(size: int, bold: bool = True, mono: bool = False):
    if mono:
        cands = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
        ]
    else:
        cands = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
            r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        ]
    for c in cands:
        if os.path.exists(c):
            return ImageFont.truetype(c, size=size)
    return ImageFont.load_default()


def wrap_lines(text: str, max_chars: int) -> list[str]:
    words = text.split()
    lines, cur = [], ""
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) <= max_chars:
            cur = f"{cur} {w}".strip()
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def render_pin(ep: dict, idx: int, base_url: str, out_png: Path):
    W, H = 1000, 1500
    pal = PALETTES[idx % len(PALETTES)]
    img = Image.new("RGB", (W, H), pal["bg"])
    d = ImageDraw.Draw(img)

    comp_p = int(round(ep["competitorMonthlyUsd"]))
    win_p = int(round(ep["winnerMonthlyUsd"]))
    ann_sav = max(0, (comp_p - win_p) * 12)
    yr3_sav = ann_sav * 3
    pct_sav = int(round(((comp_p - win_p) / max(comp_p, 1)) * 100))

    # Top bar + pill
    d.rectangle([0, 0, W, 18], fill=pal["top"])
    pill = "2027 VERIFIED SAAS COST AUDIT"
    f_pill = load_font(26, True)
    bb = d.textbbox((0, 0), pill, font=f_pill)
    pw = (bb[2] - bb[0]) + 64
    d.rounded_rectangle([(W - pw) // 2, 62, (W + pw) // 2, 118], radius=28, fill=pal["pill_bg"])
    d.text((W // 2, 90), pill, font=f_pill, fill=pal["pill_fg"], anchor="mm")

    # Headline
    title_lines = wrap_lines(f"{ep['competitorName']} vs {ep['winnerName']}", 22)[:2]
    ty = 185
    for ln in title_lines:
        d.text((W // 2, ty), ln, font=load_font(62, True), fill="#0F172A", anchor="mm")
        ty += 76
    d.text((W // 2, ty + 16), f"Save ${ann_sav:,}/Year in 2027 (-{pct_sav}% Bill)", font=load_font(38, True), fill="#059669", anchor="mm")

    # Competitor card
    d.rounded_rectangle([64, 410, W - 64, 710], radius=32, fill="#FFFFFF", outline="#FECDD3", width=4)
    d.rounded_rectangle([96, 444, 440, 492], radius=24, fill="#FFE4E6")
    d.text((268, 468), ep["competitorName"].upper()[:22], font=load_font(22, True), fill="#BE123C", anchor="mm")
    d.text((W - 96, 468), f"${comp_p * 12:,}/yr", font=load_font(34, True, mono=True), fill="#BE123C", anchor="rm")
    d.text((96, 566), f"${comp_p}/mo", font=load_font(84, True, mono=True), fill="#0F172A", anchor="lm")
    d.text((96, 650), ep["competitorNote"][:52], font=load_font(26, False), fill="#475569", anchor="lm")

    # VS badge
    d.ellipse([W // 2 - 38, 678, W // 2 + 38, 754], fill="#0F172A")
    d.text((W // 2, 716), "VS", font=load_font(26, True), fill="#FFFFFF", anchor="mm")

    # Winner card
    d.rounded_rectangle([64, 744, W - 64, 1170], radius=32, fill="#ECFDF5", outline="#10B981", width=4)
    d.rounded_rectangle([96, 778, 450, 826], radius=24, fill="#059669")
    d.text((273, 802), ep["winnerName"].upper()[:22], font=load_font(22, True), fill="#FFFFFF", anchor="mm")
    d.text((W - 96, 802), f"${win_p * 12:,}/yr", font=load_font(34, True, mono=True), fill="#047857", anchor="rm")
    d.text((96, 900), f"${win_p}/mo", font=load_font(86, True, mono=True), fill="#047857", anchor="lm")
    d.text((96, 982), ep["winnerNote"][:52], font=load_font(26, True), fill="#065F46", anchor="lm")

    d.rounded_rectangle([96, 1038, W - 96, 1132], radius=22, fill="#065F46")
    d.text((W // 2, 1085), f"3-YEAR SAVINGS: ${yr3_sav:,} KEPT IN MARGIN", font=load_font(30, True, mono=True), fill="#FFFFFF", anchor="mm")

    # Footer CTA
    d.rounded_rectangle([96, 1235, W - 96, 1345], radius=55, fill=pal["cta"])
    d.text((W // 2, 1290), "TRY FREE 2027 CALCULATOR →", font=load_font(36, True), fill="#FFFFFF", anchor="mm")

    host = base_url.replace("https://", "").replace("http://", "").rstrip("/")
    d.text((W // 2, 1420), f"Zero signup  •  {host}{ep['calculatorPath']}", font=load_font(24, True, mono=True), fill="#475569", anchor="mm")

    img.save(out_png, "PNG")


def main():
    config = json.loads((DATA_DIR / "site-config.json").read_text(encoding="utf-8"))
    base_url = (config.get("baseUrl") or "https://stackcut-calc.vercel.app").rstrip("/")
    queue = json.loads((DATA_DIR / "video-queue.json").read_text(encoding="utf-8"))
    aff = json.loads((DATA_DIR / "affiliates.json").read_text(encoding="utf-8"))

    # Prioritize 12 monetized episodes with dedicated /compare/ landing pages
    selected = [
        ep for ep in queue
        if aff.get(ep["winnerPartnerId"], {}).get("configured") and ep["calculatorPath"].startswith("/compare/")
    ][:12]

    rows = []
    for idx, ep in enumerate(selected, 1):
        slug = ep["calculatorPath"].replace("/compare/", "")
        fname = f"pin-{idx:02d}-{slug}-2027.png"
        out_png = OUT_DIR / fname
        render_pin(ep, idx - 1, base_url, out_png)

        comp_p = int(round(ep["competitorMonthlyUsd"]))
        win_p = int(round(ep["winnerMonthlyUsd"]))
        ann_sav = max(0, (comp_p - win_p) * 12)
        link = f"{base_url}{ep['calculatorPath']}?utm_source=pinterest&utm_medium=pin&utm_campaign={slug}"
        pin_title = f"{ep['competitorName']} vs {ep['winnerName']} (2027): Save ${ann_sav:,}/Year"
        pin_desc = (
            f"Still paying ${comp_p}/mo for {ep['competitorName']}? Compare real 2027 pricing side-by-side against "
            f"{ep['winnerName']} (${win_p}/mo) with our free zero-signup interactive calculator and see your 3-year savings! "
            f"#onlinebusinesstools #creatorbusiness #solopreneur #saaspricing2027 #sidehustle2027"
        )
        rows.append(
            {
                "Title": pin_title[:100],
                "Media File": str(out_png),
                "Pinterest Board": "Online Business Tools & 2027 Cost Savings",
                "Description": pin_desc[:500],
                "Link": link,
                "Keywords": ", ".join(ep.get("tags", [])[:6]),
            }
        )

    with open(CSV_PATH, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["Title", "Media File", "Pinterest Board", "Description", "Link", "Keywords"],
        )
        writer.writeheader()
        writer.writerows(rows)

    print(f"[pinterest] Generated {len(rows)} 1000x1500 PNG pins in {OUT_DIR} + CSV at {CSV_PATH}")


if __name__ == "__main__":
    main()
