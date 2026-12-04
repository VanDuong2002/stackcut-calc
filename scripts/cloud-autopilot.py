#!/usr/bin/env python3
"""
StackCut — 24/7 Cloud YouTube 2027 Long-Form + Shorts Autopilot (GitHub Actions)
Runs daily at 14:00 UTC (21:00 Vietnam / 9:00 AM US Eastern):
1. Picks the next unpublished high-intent SaaS cost comparison episode from data/video-queue.json.
2. Rotates visual color themes, thumbnail layouts, and US neural voices so every episode feels fresh.
3. Renders a high-CTR 1280x720 custom thumbnail PNG.
4. Renders a 1920x1080 30fps 5-scene fintech explainer video (Hook, 2027 Cost Bars, 3-Year Spend Curve,
   Honest Switch-vs-Stay Verdict, Free Calculator CTA) with synced captions and ambient audio bed.
5. Renders a punchy companion 1080x1920 30fps vertical YouTube Short (#Shorts) to drive cold-start
   algorithmic discovery back to the channel and calculator.
6. Uploads both Public to YouTube via Data API v3 (~3,350 units vs 10,000/day free quota), attaches
   the custom thumbnail, posts UTM-tagged conversion comments, and logs to data/published-videos.json.
"""

import argparse
import asyncio
import hashlib
import json
import math
import os
import struct
import subprocess
import urllib.error
import urllib.parse
import urllib.request
import wave
from datetime import datetime, timezone
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
WORK_DIR = ROOT / ".video_tmp" / "cloud_run"
WORK_DIR.mkdir(parents=True, exist_ok=True)

QUEUE_PATH = DATA_DIR / "video-queue.json"
PUBLISHED_PATH = DATA_DIR / "published-videos.json"
CONFIG_PATH = DATA_DIR / "site-config.json"

YT_CLIENT_ID = os.environ.get("YOUTUBE_CLIENT_ID", "").strip()
YT_CLIENT_SECRET = os.environ.get("YOUTUBE_CLIENT_SECRET", "").strip()
YT_REFRESH_TOKEN = os.environ.get("YOUTUBE_REFRESH_TOKEN", "").strip()

W, H = 1920, 1080
SW, SH = 1080, 1920
FPS = 30

# Rotating visual themes & voices to keep the channel fresh and avoid repetitive-template look
THEMES = [
    {
        "name": "emerald-navy",
        "dark_bg": "#0F172A",
        "dark_card": "#1E293B",
        "dark_border": "#334155",
        "accent": "#059669",
        "accent_bright": "#34D399",
        "accent_soft": "#ECFDF5",
        "accent_ink": "#065F46",
        "danger": "#F43F5E",
        "danger_bg": "#2A1215",
        "danger_text": "#FDA4AF",
        "badge_gold": "#FACC15",
        "chords": [
            [293.66, 369.99, 440.00, 554.37],
            [246.94, 293.66, 369.99, 440.00],
            [196.00, 246.94, 293.66, 369.99],
            [220.00, 277.18, 329.63, 440.00],
        ],
    },
    {
        "name": "teal-carbon",
        "dark_bg": "#111827",
        "dark_card": "#1F2937",
        "dark_border": "#374151",
        "accent": "#0D9488",
        "accent_bright": "#2DD4BF",
        "accent_soft": "#F0FDFA",
        "accent_ink": "#115E59",
        "danger": "#F97316",
        "danger_bg": "#2C1810",
        "danger_text": "#FDBA74",
        "badge_gold": "#FDE047",
        "chords": [
            [261.63, 329.63, 392.00, 493.88],
            [220.00, 261.63, 329.63, 392.00],
            [174.61, 220.00, 261.63, 329.63],
            [196.00, 246.94, 293.66, 392.00],
        ],
    },
    {
        "name": "mint-indigo",
        "dark_bg": "#13162B",
        "dark_card": "#1E2240",
        "dark_border": "#363D68",
        "accent": "#16A34A",
        "accent_bright": "#4ADE80",
        "accent_soft": "#F0FDF4",
        "accent_ink": "#166534",
        "danger": "#EF4444",
        "danger_bg": "#2D1216",
        "danger_text": "#FCA5A5",
        "badge_gold": "#FACC15",
        "chords": [
            [329.63, 415.30, 493.88, 622.25],
            [277.18, 329.63, 415.30, 493.88],
            [220.00, 277.18, 329.63, 415.30],
            [246.94, 311.13, 369.99, 493.88],
        ],
    },
    {
        "name": "emerald-obsidian",
        "dark_bg": "#18181B",
        "dark_card": "#27272A",
        "dark_border": "#3F3F46",
        "accent": "#10B981",
        "accent_bright": "#6EE7B7",
        "accent_soft": "#ECFDF5",
        "accent_ink": "#047857",
        "danger": "#E11D48",
        "danger_bg": "#2B1019",
        "danger_text": "#FDA4AF",
        "badge_gold": "#FBBF24",
        "chords": [
            [293.66, 349.23, 440.00, 523.25],
            [233.08, 293.66, 349.23, 440.00],
            [196.00, 233.08, 293.66, 349.23],
            [220.00, 261.63, 329.63, 440.00],
        ],
    },
]

VOICES = [
    "en-US-AndrewNeural",
    "en-US-BrianNeural",
    "en-US-AvaNeural",
]


def pick_episode_style(ep_id: str) -> tuple[dict, str, int]:
    h = int(hashlib.sha256(ep_id.encode("utf-8")).hexdigest()[:8], 16)
    theme = THEMES[h % len(THEMES)]
    voice = VOICES[(h // 4) % len(VOICES)]
    thumb_variant = (h // 12) % 2
    return theme, voice, thumb_variant


def get_ffmpeg() -> str:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


FFMPEG = get_ffmpeg()


def ease(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


def load_font(size: int, bold: bool = True, mono: bool = False):
    if mono:
        cands = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
            if bold
            else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
        ]
    else:
        cands = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
            if bold
            else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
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


def generate_ambient_bed(out_wav: Path, duration_sec: float, chords: list[list[float]]):
    sr = 44100
    total = int(sr * duration_sec)
    bar = 4.5
    buf = bytearray()
    for n in range(total):
        t = n / sr
        chord = chords[int(t // bar) % len(chords)]
        bt = t % bar
        env = min(1.0, bt / 0.35) * min(1.0, (bar - bt) / 0.45)
        pulse = 0.84 + 0.16 * math.sin(2.0 * math.pi * 1.4 * t)
        val = sum(math.sin(2.0 * math.pi * f * t) * 0.13 for f in chord)
        val += math.sin(2.0 * math.pi * (chord[0] * 0.5) * t) * 0.16
        s = max(-1.0, min(1.0, val * env * pulse))
        buf += struct.pack("<h", int(s * 22000))
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(buf))


async def synth_voice(text: str, out_mp3: Path, voice: str = "en-US-AndrewNeural", rate: str = "+3%"):
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                st = chunk["offset"] / 10_000_000.0
                dur = chunk["duration"] / 10_000_000.0
                words.append((st, st + dur, chunk["text"]))
    return words


def fmt_ass_time(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_clean_subs(word_events, out_ass: Path, res_x: int = 1920, res_y: int = 1080, font_size: int = 40, margin_v: int = 36, chunk: int = 8):
    font_name = "DejaVu Sans" if os.name != "nt" else "Segoe UI"
    margin_lr = 180 if res_x >= res_y else 70
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {res_x}
PlayResY: {res_y}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{font_name},{font_size},&H00FFFFFF,&H0034D399,&H000F172A,&HC00F172A,-1,0,0,0,100,100,0,0,3,10,0,2,{margin_lr},{margin_lr},{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for i in range(0, len(word_events), chunk):
        grp = word_events[i : i + chunk]
        st = grp[0][0]
        en = word_events[i + chunk][0] if i + chunk < len(word_events) else grp[-1][1] + 0.4
        txt = " ".join(w[2].replace("{", "").replace("}", "") for w in grp)
        lines.append(f"Dialogue: 0,{fmt_ass_time(st)},{fmt_ass_time(en)},Sub,,0,0,0,,{txt}\n")
    out_ass.write_text("".join(lines), encoding="utf-8")


def render_thumbnail(ep: dict, theme: dict, variant: int, out_png: Path):
    TW, TH = 1280, 720
    img = Image.new("RGB", (TW, TH), theme["dark_bg"])
    d = ImageDraw.Draw(img)

    comp_name = ep["competitorName"].upper()[:26]
    win_name = ep["winnerName"].upper()[:26]
    comp_price = int(round(ep["competitorMonthlyUsd"]))
    win_price = int(round(ep["winnerMonthlyUsd"]))
    annual_sav = max(0, (comp_price - win_price) * 12)
    pct_sav = int(round(((comp_price - win_price) / max(comp_price, 1)) * 100))

    if variant == 0:
        # Layout A: Classic High-Contrast Split VS Cards
        d.rounded_rectangle([40, 145, 615, 585], radius=32, fill=theme["danger_bg"], outline=theme["danger"], width=6)
        d.rounded_rectangle([665, 145, 1240, 585], radius=32, fill="#063B2C", outline=theme["accent_bright"], width=6)

        d.text((TW // 2, 74), ep["thumbTopBadge"][:38], font=load_font(46, True), fill="#FFFFFF", anchor="mm")

        d.text((327, 224), comp_name, font=load_font(30 if len(comp_name) > 18 else 36, True), fill=theme["danger_text"], anchor="mm")
        d.text((327, 352), f"${comp_price}/mo", font=load_font(104, True, mono=True), fill="#FFFFFF", anchor="mm")
        d.text((327, 462), f"${comp_price * 12:,} / YEAR", font=load_font(34, True, mono=True), fill=theme["danger"], anchor="mm")
        d.text((327, 528), ep["competitorNote"][:38], font=load_font(22, False), fill="#E2E8F0", anchor="mm")

        d.text((952, 224), win_name, font=load_font(30 if len(win_name) > 18 else 36, True), fill=theme["accent_bright"], anchor="mm")
        d.text((952, 352), f"${win_price}/mo", font=load_font(108, True, mono=True), fill=theme["accent_bright"], anchor="mm")
        d.text((952, 462), f"SAVE ${annual_sav:,}/YR", font=load_font(36, True, mono=True), fill="#FFFFFF", anchor="mm")
        d.text((952, 528), ep["winnerNote"][:38], font=load_font(22, True), fill="#D1FAE5", anchor="mm")

        d.ellipse([TW // 2 - 56, 308, TW // 2 + 56, 420], fill=theme["badge_gold"], outline=theme["dark_bg"], width=8)
        d.text((TW // 2, 364), "VS", font=load_font(44, True), fill=theme["dark_bg"], anchor="mm")
        d.text((TW // 2, 654), "FREE 2027 INTERACTIVE CALCULATOR IN DESCRIPTION", font=load_font(30, True), fill=theme["badge_gold"], anchor="mm")
    else:
        # Layout B: Big Savings Callout + Stacked Price Comparison Bars
        d.rounded_rectangle([40, 40, TW - 40, 148], radius=24, fill=theme["dark_card"], outline=theme["dark_border"], width=3)
        header_txt = f"{comp_name} vs {win_name}"
        header_fs = 28 if len(header_txt) > 36 else (34 if len(header_txt) > 28 else 40)
        d.text((78, 94), header_txt[:46], font=load_font(header_fs, True), fill="#FFFFFF", anchor="lm")
        d.rounded_rectangle([TW - 325, 62, TW - 64, 126], radius=18, fill=theme["accent"])
        d.text((TW - 195, 94), f"2027 · -{pct_sav}%", font=load_font(30, True, mono=True), fill="#FFFFFF", anchor="mm")

        # Left huge savings hero
        d.rounded_rectangle([40, 176, 635, 610], radius=32, fill="#063B2C", outline=theme["accent_bright"], width=6)
        d.text((337, 250), "ANNUAL OVERPAYMENT", font=load_font(32, True), fill=theme["accent_bright"], anchor="mm")
        d.text((337, 382), f"${annual_sav:,}", font=load_font(124, True, mono=True), fill="#FFFFFF", anchor="mm")
        d.text((337, 492), f"PER YEAR (${annual_sav * 3:,} / 3 YRS)", font=load_font(28, True, mono=True), fill=theme["badge_gold"], anchor="mm")
        d.text((337, 558), "VERIFIED 2027 US PRICING", font=load_font(24, True), fill="#D1FAE5", anchor="mm")

        # Right stacked price blocks
        d.rounded_rectangle([668, 176, TW - 40, 380], radius=28, fill=theme["danger_bg"], outline=theme["danger"], width=5)
        d.text((706, 224), comp_name, font=load_font(28, True), fill=theme["danger_text"], anchor="lm")
        d.text((706, 308), f"${comp_price}/mo", font=load_font(68, True, mono=True), fill="#FFFFFF", anchor="lm")
        d.text((TW - 72, 312), f"${comp_price * 12:,}/yr", font=load_font(26, True, mono=True), fill=theme["danger_text"], anchor="rm")

        d.rounded_rectangle([668, 406, TW - 40, 610], radius=28, fill=theme["dark_card"], outline=theme["accent_bright"], width=5)
        d.text((706, 454), win_name, font=load_font(28, True), fill=theme["accent_bright"], anchor="lm")
        d.text((706, 538), f"${win_price}/mo", font=load_font(68, True, mono=True), fill=theme["accent_bright"], anchor="lm")
        d.text((TW - 72, 542), f"${win_price * 12:,}/yr", font=load_font(26, True, mono=True), fill="#D1FAE5", anchor="rm")

        d.text((TW // 2, 666), "TEST YOUR OWN NUMBERS FREE · STACKCUT 2027 AUDIT", font=load_font(30, True), fill=theme["badge_gold"], anchor="mm")

    img.save(out_png, "PNG")
    print(f"[thumb] Built 1280x720 thumbnail ({theme['name']}/v{variant}): {out_png} ({out_png.stat().st_size:,} bytes)")


def render_episode_video(ep: dict, theme: dict, voice: str, base_url: str, out_mp4: Path, save_preview: bool = False):
    F_BRAND = load_font(26, True)
    F_CHAP = load_font(22, True)
    F_H1 = load_font(68, True)
    F_H2 = load_font(36, True)
    F_SUB = load_font(28, False)
    F_BODY = load_font(26, False)
    F_BODY_B = load_font(26, True)
    F_SMALL = load_font(22, False)
    F_MONO_XL = load_font(86, True, mono=True)
    F_MONO_LG = load_font(54, True, mono=True)
    F_MONO_MD = load_font(34, True, mono=True)
    F_MONO_SM = load_font(22, True, mono=True)

    vo = WORK_DIR / f"{ep['id']}_vo.mp3"
    ass = WORK_DIR / f"{ep['id']}.ass"
    bed = WORK_DIR / f"{ep['id']}_bed.wav"
    raw = WORK_DIR / f"{ep['id']}_raw.mp4"

    words = asyncio.run(synth_voice(ep["voiceover"], vo, voice=voice, rate="+2%"))
    write_clean_subs(words, ass, res_x=W, res_y=H, font_size=40, margin_v=36, chunk=8)
    dur = (words[-1][1] + 1.2) if words else 95.0
    generate_ambient_bed(bed, dur + 1.0, theme["chords"])
    total_frames = int(math.ceil(dur * FPS))

    comp_p = int(round(ep["competitorMonthlyUsd"]))
    win_p = int(round(ep["winnerMonthlyUsd"]))
    ann_sav = max(0, (comp_p - win_p) * 12)
    yr3_sav = ann_sav * 3
    pct_sav = int(round(((comp_p - win_p) / max(comp_p, 1)) * 100))
    host = base_url.replace("https://", "").replace("http://", "").rstrip("/")
    calc_short = f"{host}{ep['calculatorPath']}"
    go_short = f"{host}/go/{ep['winnerPartnerId']}"

    # 5-scene pacing for higher visual retention
    s1 = dur * 0.16  # 01: Hook + Savings Counter
    s2 = dur * 0.44  # 02: Monthly Cost Comparison Bars
    s3 = dur * 0.66  # 03: 3-Year Compounded Spend Growth Curve
    s4 = dur * 0.86  # 04: Honest Switch vs Stay Matrix
    # s4 -> dur: 05: CTA

    def draw_chrome(d: ImageDraw.ImageDraw, chapter: str, progress: float, dark: bool = False):
        bg = theme["dark_bg"] if dark else "#FAFAF9"
        bar_bg = theme["dark_card"] if dark else "#FFFFFF"
        border = theme["dark_border"] if dark else "#E7E5E4"
        ink = "#F8FAFC" if dark else "#0F172A"
        sub = "#94A3B8" if dark else "#64748B"

        d.rectangle([0, 0, W, H], fill=bg)
        d.rectangle([0, 0, W, 86], fill=bar_bg)
        d.line([0, 86, W, 86], fill=border, width=2)
        d.rounded_rectangle([60, 21, 104, 65], radius=12, fill=theme["accent"])
        d.text((82, 43), "SC", font=F_CHAP, fill="#FFFFFF", anchor="mm")
        d.text((120, 43), "StackCut", font=F_BRAND, fill=ink, anchor="lm")
        d.text((260, 43), "2027 Verified SaaS Cost Audit", font=F_SMALL, fill=sub, anchor="lm")

        d.rounded_rectangle([W - 540, 22, W - 60, 64], radius=21, fill=theme["accent_soft"] if not dark else "#064E3B")
        d.text((W - 300, 43), chapter, font=F_CHAP, fill=theme["accent_ink"] if not dark else theme["accent_bright"], anchor="mm")
        d.rectangle([0, 84, max(20, int(W * progress)), 88], fill=theme["accent"])

    proc = subprocess.Popen(
        [
            FFMPEG, "-y",
            "-f", "rawvideo", "-vcodec", "rawvideo",
            "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
            "-i", "-",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
            str(raw),
        ],
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    bar_rows = ep["barRows"][:4]
    max_bar_price = max((int(r["price"]) for r in bar_rows), default=100) or 1
    preview_done = False

    for fi in range(total_frames):
        t = fi / FPS
        p_all = t / dur
        img = Image.new("RGB", (W, H), "#FAFAF9")
        d = ImageDraw.Draw(img)

        if t < s1:
            draw_chrome(d, "01 / 2027 PRICING REALITY", p_all, dark=True)
            e = ease(t / 1.1)
            cy = int(285 + (1 - e) * 50)
            headline_lines = wrap_lines(f"{ep['competitorName']} vs. {ep['winnerName']}", 34)[:2]
            for idx_l, ln in enumerate(headline_lines):
                d.text((W // 2, cy + idx_l * 84), ln, font=F_H1, fill="#FFFFFF", anchor="mm")
            d.text((W // 2, cy + len(headline_lines) * 84 + 28), ep["contextLabel"], font=F_H2, fill=theme["accent_bright"], anchor="mm")

            cur_sav = int(ann_sav * ease(min(1.0, max(0.0, (t - 1.0) / 2.2))))
            d.rounded_rectangle([500, 540, W - 500, 755], radius=34, fill=theme["dark_card"], outline=theme["dark_border"], width=3)
            d.text((W // 2, 595), "POTENTIAL ANNUAL SAVINGS (2027 TIERS)", font=F_CHAP, fill="#94A3B8", anchor="mm")
            d.text((W // 2, 682), f"${cur_sav:,} / year", font=F_MONO_XL, fill=theme["accent_bright"], anchor="mm")

        elif t < s2:
            lt = t - s1
            draw_chrome(d, "02 / LIVE 2027 COST BREAKDOWN", p_all, dark=False)
            d.text((90, 142), f"Verified 2027 Monthly Cost — {ep['contextLabel']}", font=F_H2, fill="#0F172A", anchor="lm")

            d.rounded_rectangle([90, 205, 1185, 830], radius=30, fill="#FFFFFF", outline="#E7E5E4", width=3)
            bar_e = ease(min(1.0, lt / 1.6))
            row_h = 140 if len(bar_rows) <= 3 else 128
            y = 248
            for r in bar_rows:
                price = int(r["price"])
                col = r.get("color", "#475569")
                d.text((135, y + 18), r["name"][:44], font=F_BODY_B, fill="#0F172A", anchor="lm")
                d.text((1140, y + 18), f"${price}/mo", font=F_MONO_MD, fill=col, anchor="rm")
                d.rounded_rectangle([135, y + 48, 1140, y + 92], radius=16, fill="#F1F5F9")
                bw = max(48, int(1005 * (price / max_bar_price) * bar_e))
                d.rounded_rectangle([135, y + 48, 135 + bw, y + 92], radius=16, fill=col)
                d.text((135, y + 114), r["note"][:68], font=F_SMALL, fill="#475569", anchor="lm")
                y += row_h + 24

            sav_e = ease(min(1.0, max(0.0, (lt - 0.8) / 2.0)))
            d.rounded_rectangle([1225, 205, W - 90, 830], radius=30, fill=theme["accent_soft"], outline=theme["accent"], width=4)
            d.rounded_rectangle([1270, 252, 1550, 300], radius=24, fill=theme["accent"])
            d.text((1410, 276), f"-{pct_sav}% LOWER BILL", font=F_CHAP, fill="#FFFFFF", anchor="mm")

            d.text((1270, 360), "ANNUAL SAVINGS", font=F_CHAP, fill=theme["accent_ink"], anchor="lm")
            d.text((1270, 448), f"${int(ann_sav * sav_e):,}", font=F_MONO_XL, fill=theme["accent"], anchor="lm")
            d.text((1270, 512), f"${comp_p - win_p}/month kept in margin", font=F_BODY, fill=theme["accent_ink"], anchor="lm")

            d.line([1270, 570, W - 135, 570], fill="#A7F3D0", width=3)
            d.text((1270, 628), "3-YEAR COMPOUNDED SAVINGS", font=F_CHAP, fill=theme["accent_ink"], anchor="lm")
            d.text((1270, 706), f"${int(yr3_sav * sav_e):,}", font=F_MONO_LG, fill="#0F172A", anchor="lm")
            d.text((1270, 772), f"{ep['winnerName']}: ${win_p}/mo", font=F_SMALL, fill=theme["accent"], anchor="lm")

            if save_preview and not preview_done and lt > 3.0:
                img.save(WORK_DIR / f"preview_{ep['id']}_chart.png", "PNG")
                preview_done = True

        elif t < s3:
            lt = t - s2
            draw_chrome(d, "03 / 3-YEAR COMPOUNDED SPEND", p_all, dark=True)
            d.text((90, 142), "Cumulative Out-of-Pocket Software Cost (Year 1 → Year 3)", font=F_H2, fill="#FFFFFF", anchor="lm")

            ce = ease(min(1.0, lt / 1.8))
            years = [1, 2, 3]
            max_y3 = max(comp_p * 36, 1)
            card_w = 530
            gap = 75
            start_x = 90
            for idx_y, yr in enumerate(years):
                cx = start_x + idx_y * (card_w + gap)
                comp_tot = comp_p * 12 * yr
                win_tot = win_p * 12 * yr
                sav_tot = max(0, comp_tot - win_tot)

                d.rounded_rectangle([cx, 210, cx + card_w, 845], radius=28, fill=theme["dark_card"], outline=theme["dark_border"], width=3)
                d.text((cx + 36, 260), f"YEAR {yr} TOTAL SPEND", font=F_CHAP, fill="#94A3B8", anchor="lm")

                # Competitor bar
                d.text((cx + 36, 330), ep["competitorName"][:24], font=F_BODY_B, fill=theme["danger_text"], anchor="lm")
                d.text((cx + card_w - 36, 330), f"${int(comp_tot * ce):,}", font=F_MONO_MD, fill="#FFFFFF", anchor="rm")
                d.rounded_rectangle([cx + 36, 362, cx + card_w - 36, 408], radius=14, fill="#0F172A")
                bw_c = max(36, int((card_w - 72) * (comp_tot / max_y3) * ce))
                d.rounded_rectangle([cx + 36, 362, cx + 36 + bw_c, 408], radius=14, fill=theme["danger"])

                # Winner bar
                d.text((cx + 36, 470), ep["winnerName"][:24], font=F_BODY_B, fill=theme["accent_bright"], anchor="lm")
                d.text((cx + card_w - 36, 470), f"${int(win_tot * ce):,}", font=F_MONO_MD, fill=theme["accent_bright"], anchor="rm")
                d.rounded_rectangle([cx + 36, 502, cx + card_w - 36, 548], radius=14, fill="#0F172A")
                bw_w = max(28, int((card_w - 72) * (win_tot / max_y3) * ce))
                d.rounded_rectangle([cx + 36, 502, cx + 36 + bw_w, 548], radius=14, fill=theme["accent"])

                # Savings pill
                d.rounded_rectangle([cx + 36, 620, cx + card_w - 36, 795], radius=22, fill="#063B2C", outline=theme["accent_bright"], width=3)
                d.text((cx + card_w // 2, 672), f"CASH KEPT AFTER {yr} YR{'S' if yr > 1 else ''}", font=F_SMALL, fill="#A7F3D0", anchor="mm")
                d.text((cx + card_w // 2, 740), f"+${int(sav_tot * ce):,}", font=F_MONO_LG, fill="#FFFFFF", anchor="mm")

        elif t < s4:
            lt = t - s3
            draw_chrome(d, "04 / HONEST VERDICT: SWITCH VS. STAY", p_all, dark=False)
            d.text((90, 142), "Who Should Switch — and Who Should Stay?", font=F_H2, fill="#0F172A", anchor="lm")

            e1 = ease(lt / 0.8)
            e2 = ease((lt - 1.2) / 0.8)

            y1 = int(218 + (1 - e1) * 45)
            d.rounded_rectangle([90, y1, 935, y1 + 600], radius=30, fill=theme["accent_soft"], outline=theme["accent"], width=4)
            d.text((138, y1 + 60), f"SWITCH TO {ep['winnerName'].upper()[:24]} IF...", font=load_font(26 if len(ep['winnerName']) > 18 else 30, True), fill=theme["accent_ink"], anchor="lm")
            py = y1 + 132
            for reason in ep["switchReasons"][:3]:
                wrapped = "\n".join(wrap_lines(reason, 44)[:3])
                d.ellipse([138, py - 8, 160, py + 14], fill=theme["accent"])
                d.multiline_text((180, py - 16), wrapped, font=F_BODY, fill="#0F172A", spacing=8)
                py += 145

            y2 = int(218 + (1 - e2) * 45)
            d.rounded_rectangle([985, y2, W - 90, y2 + 600], radius=30, fill="#FFFFFF", outline="#CBD5E1", width=4)
            d.text((1033, y2 + 60), f"STAY ON {ep['competitorName'].upper()[:24]} IF...", font=load_font(26 if len(ep['competitorName']) > 18 else 30, True), fill="#334155", anchor="lm")
            py = y2 + 132
            for reason in ep["stayReasons"][:3]:
                wrapped = "\n".join(wrap_lines(reason, 44)[:3])
                d.ellipse([1033, py - 8, 1055, py + 14], fill="#64748B")
                d.multiline_text((1075, py - 16), wrapped, font=F_BODY, fill="#334155", spacing=8)
                py += 155

        else:
            lt = t - s4
            draw_chrome(d, "05 / RUN YOUR OWN NUMBERS FREE", p_all, dark=True)
            pulse = 1.0 + 0.02 * math.sin(lt * 5.0)
            d.text((W // 2, 235), "Test Your Exact 2027 Software Bill Free", font=F_H1, fill="#FFFFFF", anchor="mm")
            d.text((W // 2, 322), "Zero login  •  Zero email gate  •  Verified 2027 US pricing", font=F_SUB, fill="#94A3B8", anchor="mm")

            bw, bh = int(980 * pulse), int(122 * pulse)
            d.rounded_rectangle([(W - bw) // 2, 470 - bh // 2, (W + bw) // 2, 470 + bh // 2], radius=61, fill=theme["accent"])
            d.text((W // 2, 470), "DIRECT LINKS IN DESCRIPTION & PINNED COMMENT", font=load_font(32, True), fill="#FFFFFF", anchor="mm")

            d.rounded_rectangle([310, 600, W - 310, 795], radius=28, fill=theme["dark_card"], outline=theme["dark_border"], width=3)
            d.text((W // 2, 664), f"Free Calculator: {calc_short}", font=F_MONO_SM, fill=theme["accent_bright"], anchor="mm")
            d.text((W // 2, 736), f"Try {ep['winnerName']} Free: {go_short}", font=F_MONO_SM, fill="#E2E8F0", anchor="mm")

        proc.stdin.write(img.tobytes())

    proc.stdin.close()
    proc.wait()

    ass_esc = ass.as_posix().replace(":", r"\:")
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", str(raw),
            "-i", str(vo),
            "-i", str(bed),
            "-filter_complex",
            f"[0:v]subtitles='{ass_esc}'[v];"
            "[1:a]volume=1.0[vo];[2:a]volume=0.08[bg];[vo][bg]amix=inputs=2:duration=first:dropout_transition=2[a]",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
        capture_output=True,
    )
    print(f"[video] Built 1920x1080 Full-HD video ({voice}): {out_mp4} ({out_mp4.stat().st_size:,} bytes, {dur:.1f}s)")


def render_companion_short(ep: dict, theme: dict, voice: str, base_url: str, out_mp4: Path, save_preview: bool = False):
    """Renders a high-retention 1080x1920 9:16 vertical YouTube Short (~26-34s) for cold-start discovery."""
    comp_p = int(round(ep["competitorMonthlyUsd"]))
    win_p = int(round(ep["winnerMonthlyUsd"]))
    ann_sav = max(0, (comp_p - win_p) * 12)
    yr3_sav = ann_sav * 3
    pct_sav = int(round(((comp_p - win_p) / max(comp_p, 1)) * 100))

    short_script = (
        f"Still paying {comp_p} dollars a month for {ep['competitorName']} in 2027? "
        f"Here is the real math most creators miss. "
        f"For {ep['contextLabel']}, {ep['competitorName']} runs {comp_p * 12} dollars every single year. "
        f"Meanwhile, {ep['winnerName']} covers the core workflow for just {win_p} dollars a month — "
        f"cutting your software bill by {pct_sav} percent and saving {ann_sav} dollars a year, "
        f"or {yr3_sav} dollars over three years. "
        f"Watch the full side-by-side breakdown on our channel and run your own free 2027 numbers on StackCut!"
    )

    vo = WORK_DIR / f"{ep['id']}_short_vo.mp3"
    ass = WORK_DIR / f"{ep['id']}_short.ass"
    bed = WORK_DIR / f"{ep['id']}_short_bed.wav"
    raw = WORK_DIR / f"{ep['id']}_short_raw.mp4"

    words = asyncio.run(synth_voice(short_script, vo, voice=voice, rate="+6%"))
    write_clean_subs(words, ass, res_x=SW, res_y=SH, font_size=54, margin_v=260, chunk=4)
    dur = min(56.0, (words[-1][1] + 0.9) if words else 28.0)
    generate_ambient_bed(bed, dur + 1.0, theme["chords"])
    total_frames = int(math.ceil(dur * FPS))

    F_BADGE = load_font(30, True)
    F_TITLE = load_font(62, True)
    F_SUB = load_font(34, False)
    F_NUM_XL = load_font(124, True, mono=True)
    F_NUM_LG = load_font(84, True, mono=True)
    F_LABEL = load_font(36, True)
    F_MONO = load_font(28, True, mono=True)

    host = base_url.replace("https://", "").replace("http://", "").rstrip("/")
    s1 = dur * 0.28
    s2 = dur * 0.74
    preview_done = False

    proc = subprocess.Popen(
        [
            FFMPEG, "-y",
            "-f", "rawvideo", "-vcodec", "rawvideo",
            "-s", f"{SW}x{SH}", "-pix_fmt", "rgb24", "-r", str(FPS),
            "-i", "-",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
            str(raw),
        ],
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    for fi in range(total_frames):
        t = fi / FPS
        p_all = t / dur
        img = Image.new("RGB", (SW, SH), theme["dark_bg"])
        d = ImageDraw.Draw(img)

        # Top progress & brand header
        d.rectangle([0, 0, max(20, int(SW * p_all)), 12], fill=theme["accent_bright"])
        d.rounded_rectangle([70, 76, 470, 144], radius=34, fill=theme["dark_card"], outline=theme["dark_border"], width=2)
        d.rounded_rectangle([88, 90, 130, 132], radius=10, fill=theme["accent"])
        d.text((109, 111), "SC", font=F_BADGE, fill="#FFFFFF", anchor="mm")
        d.text((148, 111), "StackCut 2027", font=F_BADGE, fill="#F8FAFC", anchor="lm")

        d.rounded_rectangle([SW - 340, 76, SW - 70, 144], radius=34, fill="#063B2C", outline=theme["accent_bright"], width=2)
        d.text((SW - 205, 111), f"SAVE -{pct_sav}%", font=F_BADGE, fill=theme["accent_bright"], anchor="mm")

        if t < s1:
            e = ease(t / 0.7)
            y0 = int(280 + (1 - e) * 60)
            lines = wrap_lines(f"{ep['competitorName']} vs {ep['winnerName']}", 18)[:3]
            for i_l, ln in enumerate(lines):
                d.text((SW // 2, y0 + i_l * 82), ln, font=F_TITLE, fill="#FFFFFF", anchor="mm")

            d.rounded_rectangle([70, 620, SW - 70, 960], radius=38, fill=theme["danger_bg"], outline=theme["danger"], width=6)
            d.text((SW // 2, 700), f"{ep['competitorName'].upper()[:20]} IN 2027", font=F_LABEL, fill=theme["danger_text"], anchor="mm")
            d.text((SW // 2, 835), f"${comp_p}/mo", font=F_NUM_XL, fill="#FFFFFF", anchor="mm")

            d.rounded_rectangle([70, 1020, SW - 70, 1380], radius=38, fill="#063B2C", outline=theme["accent_bright"], width=6)
            d.text((SW // 2, 1100), f"{ep['winnerName'].upper()[:20]} IN 2027", font=F_LABEL, fill=theme["accent_bright"], anchor="mm")
            d.text((SW // 2, 1235), f"${win_p}/mo", font=F_NUM_XL, fill=theme["accent_bright"], anchor="mm")

        elif t < s2:
            lt = t - s1
            ce = ease(min(1.0, lt / 1.4))
            d.text((SW // 2, 260), "VERIFIED 2027 SAVINGS", font=F_LABEL, fill=theme["badge_gold"], anchor="mm")

            d.rounded_rectangle([70, 340, SW - 70, 810], radius=40, fill="#063B2C", outline=theme["accent_bright"], width=6)
            d.text((SW // 2, 430), "SAVED EVERY YEAR", font=F_LABEL, fill="#D1FAE5", anchor="mm")
            d.text((SW // 2, 575), f"${int(ann_sav * ce):,}", font=F_NUM_XL, fill="#FFFFFF", anchor="mm")
            d.text((SW // 2, 715), f"3-Year Total: ${int(yr3_sav * ce):,}", font=load_font(44, True, mono=True), fill=theme["badge_gold"], anchor="mm")

            # Visual comparison bars
            d.rounded_rectangle([70, 870, SW - 70, 1380], radius=36, fill=theme["dark_card"], outline=theme["dark_border"], width=3)
            d.text((120, 945), ep["competitorName"][:22], font=F_LABEL, fill=theme["danger_text"], anchor="lm")
            d.text((SW - 120, 945), f"${comp_p * 12:,}/yr", font=load_font(42, True, mono=True), fill="#FFFFFF", anchor="rm")
            d.rounded_rectangle([120, 995, SW - 120, 1065], radius=22, fill="#0F172A")
            d.rounded_rectangle([120, 995, 120 + max(60, int((SW - 240) * ce)), 1065], radius=22, fill=theme["danger"])

            d.text((120, 1165), ep["winnerName"][:22], font=F_LABEL, fill=theme["accent_bright"], anchor="lm")
            d.text((SW - 120, 1165), f"${win_p * 12:,}/yr", font=load_font(42, True, mono=True), fill=theme["accent_bright"], anchor="rm")
            d.rounded_rectangle([120, 1215, SW - 120, 1285], radius=22, fill="#0F172A")
            win_w = max(55, int((SW - 240) * (win_p / max(comp_p, 1)) * ce))
            d.rounded_rectangle([120, 1215, 120 + win_w, 1285], radius=22, fill=theme["accent"])

            if save_preview and not preview_done and lt > 1.8:
                img.save(WORK_DIR / f"preview_{ep['id']}_short.png", "PNG")
                preview_done = True
        else:
            lt = t - s2
            pulse = 1.0 + 0.025 * math.sin(lt * 6.0)
            d.text((SW // 2, 340), "RUN YOUR EXACT", font=F_TITLE, fill="#FFFFFF", anchor="mm")
            d.text((SW // 2, 425), "2027 BILL FREE", font=F_TITLE, fill=theme["accent_bright"], anchor="mm")
            d.text((SW // 2, 530), "No signup • No email gate", font=F_SUB, fill="#94A3B8", anchor="mm")

            bw, bh = int(860 * pulse), int(150 * pulse)
            d.rounded_rectangle([(SW - bw) // 2, 740 - bh // 2, (SW + bw) // 2, 740 + bh // 2], radius=75, fill=theme["accent"])
            d.text((SW // 2, 740), "FULL BREAKDOWN ON CHANNEL", font=load_font(38, True), fill="#FFFFFF", anchor="mm")

            d.rounded_rectangle([70, 910, SW - 70, 1220], radius=34, fill=theme["dark_card"], outline=theme["dark_border"], width=3)
            d.text((SW // 2, 995), "FREE 2027 CALCULATOR:", font=F_BADGE, fill=theme["badge_gold"], anchor="mm")
            d.text((SW // 2, 1085), host, font=F_MONO, fill=theme["accent_bright"], anchor="mm")
            d.text((SW // 2, 1155), ep["calculatorPath"], font=F_MONO, fill="#E2E8F0", anchor="mm")

        proc.stdin.write(img.tobytes())

    proc.stdin.close()
    proc.wait()

    ass_esc = ass.as_posix().replace(":", r"\:")
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", str(raw),
            "-i", str(vo),
            "-i", str(bed),
            "-filter_complex",
            f"[0:v]subtitles='{ass_esc}'[v];"
            "[1:a]volume=1.0[vo];[2:a]volume=0.08[bg];[vo][bg]amix=inputs=2:duration=first:dropout_transition=2[a]",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
        capture_output=True,
    )
    print(f"[short] Built 1080x1920 YouTube Short: {out_mp4} ({out_mp4.stat().st_size:,} bytes, {dur:.1f}s)")


def get_access_token() -> str:
    token_data = urllib.parse.urlencode(
        {
            "client_id": YT_CLIENT_ID,
            "client_secret": YT_CLIENT_SECRET,
            "refresh_token": YT_REFRESH_TOKEN,
            "grant_type": "refresh_token",
        }
    ).encode("utf-8")
    req = urllib.request.Request("https://oauth2.googleapis.com/token", data=token_data, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))["access_token"]
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        if "invalid_grant" in err_body:
            print(
                "[youtube][ERROR] OAuth refresh token expired or revoked (invalid_grant)! "
                "Fix: Set Google Cloud OAuth Consent Screen to 'In Production' (Testing mode expires tokens after 7 days), "
                "then run `node scripts/get-youtube-token.mjs` and update YOUTUBE_REFRESH_TOKEN in GitHub Secrets."
            )
        raise RuntimeError(f"Google OAuth token refresh failed ({exc.code}): {err_body}") from exc


def upload_video_and_thumbnail(
    mp4_path: Path, thumb_png: Path | None, title: str, description: str, tags: list[str]
) -> str | None:
    if not (YT_CLIENT_ID and YT_CLIENT_SECRET and YT_REFRESH_TOKEN):
        print("[youtube] Missing YOUTUBE_CLIENT_ID / SECRET / REFRESH_TOKEN — skipping live upload.")
        return None

    access_token = get_access_token()

    metadata = json.dumps(
        {
            "snippet": {
                "title": title[:100],
                "description": description[:4900],
                "tags": tags[:15],
                "categoryId": "27",  # Education
                "defaultLanguage": "en",
                "defaultAudioLanguage": "en-US",
            },
            "status": {
                "privacyStatus": "public",
                "selfDeclaredMadeForKids": False,
            },
        }
    ).encode("utf-8")

    init_req = urllib.request.Request(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        data=metadata,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Length": str(mp4_path.stat().st_size),
            "X-Upload-Content-Type": "video/mp4",
        },
        method="POST",
    )
    with urllib.request.urlopen(init_req, timeout=30) as init_resp:
        upload_url = init_resp.headers.get("Location")
    if not upload_url:
        raise RuntimeError("YouTube resumable upload missing Location header")

    video_bytes = mp4_path.read_bytes()
    put_req = urllib.request.Request(
        upload_url,
        data=video_bytes,
        headers={"Content-Type": "video/mp4", "Content-Length": str(len(video_bytes))},
        method="PUT",
    )
    with urllib.request.urlopen(put_req, timeout=240) as put_resp:
        res = json.loads(put_resp.read().decode("utf-8"))
    video_id = res.get("id")
    print(f"[youtube] PUBLISHED LIVE VIDEO: https://youtu.be/{video_id}")

    if video_id and thumb_png and thumb_png.exists():
        try:
            thumb_bytes = thumb_png.read_bytes()
            t_req = urllib.request.Request(
                f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={urllib.parse.quote(video_id)}",
                data=thumb_bytes,
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Content-Type": "image/png",
                    "Content-Length": str(len(thumb_bytes)),
                },
                method="POST",
            )
            with urllib.request.urlopen(t_req, timeout=30) as t_resp:
                if t_resp.status in (200, 201):
                    print(f"[youtube] Attached custom 1280x720 thumbnail to {video_id}")
        except Exception as exc:
            print(f"[youtube] Custom thumbnail upload warning: {exc}")

    return video_id


def post_top_comment(video_id: str, comment_text: str):
    if not (YT_CLIENT_ID and YT_CLIENT_SECRET and YT_REFRESH_TOKEN and video_id):
        return
    try:
        access_token = get_access_token()
        body = json.dumps(
            {
                "snippet": {
                    "videoId": video_id,
                    "topLevelComment": {"snippet": {"textOriginal": comment_text[:1000]}},
                }
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            "https://www.googleapis.com/youtube/v3/commentThreads?part=snippet",
            data=body,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json; charset=UTF-8",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            if resp.status in (200, 201):
                print(f"[youtube] Posted first comment with links on {video_id}")
    except Exception as exc:
        print(f"[youtube] Skipped auto-comment ({exc})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Render long video, Short & thumbnail locally without uploading")
    parser.add_argument("--skip-short", action="store_true", help="Only render/publish the 16:9 long-form video")
    args = parser.parse_args()

    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    base_url = (config.get("baseUrl") or "https://stackcut-calc.vercel.app").rstrip("/")
    queue = json.loads(QUEUE_PATH.read_text(encoding="utf-8"))
    pub_data = json.loads(PUBLISHED_PATH.read_text(encoding="utf-8")) if PUBLISHED_PATH.exists() else {"published": []}
    published_ids = {row.get("id") for row in pub_data.get("published", [])}

    episode = next((ep for ep in queue if ep["id"] not in published_ids), None)
    if not episode:
        print("[autopilot] All queued episodes have been published! Add new episodes to data/video-queue.json.")
        return

    theme, voice, thumb_variant = pick_episode_style(episode["id"])
    print(f"[autopilot] Selected: {episode['id']} | theme={theme['name']} | voice={voice} | {episode['ytTitle']}")

    out_mp4 = WORK_DIR / f"{episode['id']}.mp4"
    out_png = WORK_DIR / f"{episode['id']}-thumb.png"
    out_short_mp4 = WORK_DIR / f"{episode['id']}-short.mp4"

    render_thumbnail(episode, theme, thumb_variant, out_png)
    render_episode_video(episode, theme, voice, base_url, out_mp4, save_preview=args.dry_run)
    if not args.skip_short:
        render_companion_short(episode, theme, voice, base_url, out_short_mp4, save_preview=args.dry_run)

    ep_id = episode["id"]
    calc_url = f"{base_url}{episode['calculatorPath']}?utm_source=youtube&utm_medium=video&utm_campaign={urllib.parse.quote(ep_id)}"
    partner_url = f"{base_url}/go/{episode['winnerPartnerId']}?src=yt_{urllib.parse.quote(ep_id)}"
    systeme_url = f"{base_url}/go/systeme?src=yt_{urllib.parse.quote(ep_id)}"

    description = (
        f"Run your exact 2027 numbers free (zero signup, no email gate):\n"
        f"👉 {calc_url}\n\n"
        f"Try {episode['winnerName']} Free:\n"
        f"👉 {partner_url}\n\n"
        f"Try Systeme.io Forever Free (up to 2,000 contacts, 0% transaction fees):\n"
        f"👉 {systeme_url}\n\n"
        f"All Free 2027 SaaS & Creator Cost Calculators:\n"
        f"👉 {base_url}\n\n"
        f"(Links are also clickable anytime from our StackCut channel profile bio!)\n\n"
        f"Disclosure: Some links above are affiliate links. If you upgrade through them, StackCut may earn a commission at no extra cost to you."
    )

    comment_text = (
        f"🧮 Calculate your own exact 2027 software savings free (no login): {calc_url}\n"
        f"✅ Try {episode['winnerName']} Free: {partner_url}"
    )

    if args.dry_run:
        print(f"[dry-run] Success! Long: {out_mp4} | Short: {out_short_mp4} | Thumb: {out_png}")
        return

    video_id = upload_video_and_thumbnail(
        out_mp4, out_png, episode["ytTitle"], description, episode.get("tags", [])
    )
    short_id = None

    if video_id:
        post_top_comment(video_id, comment_text)

        # Publish companion vertical Short (#Shorts) for algorithmic cold-start discovery
        if not args.skip_short and out_short_mp4.exists():
            try:
                comp_p = int(round(episode["competitorMonthlyUsd"]))
                win_p = int(round(episode["winnerMonthlyUsd"]))
                ann_sav = max(0, (comp_p - win_p) * 12)
                short_title = f"{episode['competitorName']} (${comp_p}/mo) vs {episode['winnerName']} (${win_p}/mo) — Save ${ann_sav:,}/Yr #Shorts"
                short_desc = (
                    f"Full 2027 side-by-side breakdown: https://youtu.be/{video_id}\n\n"
                    f"Free 2027 Calculator (no signup):\n"
                    f"👉 {base_url}{episode['calculatorPath']}?utm_source=youtube&utm_medium=shorts&utm_campaign={urllib.parse.quote(ep_id)}\n\n"
                    f"Try {episode['winnerName']} Free:\n"
                    f"👉 {base_url}/go/{episode['winnerPartnerId']}?src=ytshort_{urllib.parse.quote(ep_id)}\n\n"
                    f"#Shorts #SaaSPricing #CreatorEconomy #OnlineBusiness"
                )
                short_tags = list(episode.get("tags", [])[:12]) + ["shorts", "saas pricing 2027", "creator tools"]
                short_id = upload_video_and_thumbnail(
                    out_short_mp4, None, short_title[:100], short_desc, short_tags
                )
                if short_id:
                    post_top_comment(
                        short_id,
                        f"🎬 Watch the full 2027 breakdown: https://youtu.be/{video_id}\n🧮 Free Calculator: {base_url}{episode['calculatorPath']}",
                    )
            except Exception as exc:
                print(f"[short] Companion Short upload skipped/failed ({exc}) — main video preserved.")

        compare_slug = episode["calculatorPath"].replace("/compare/", "") if episode["calculatorPath"].startswith("/compare/") else None
        record = {
            "id": episode["id"],
            "ytTitle": episode["ytTitle"],
            "youtubeVideoId": video_id,
            "publishedAt": datetime.now(timezone.utc).isoformat(),
        }
        if short_id:
            record["youtubeShortId"] = short_id
        if compare_slug:
            record["compareSlug"] = compare_slug

        pub_data.setdefault("published", []).append(record)
        PUBLISHED_PATH.write_text(json.dumps(pub_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"[autopilot] Recorded {episode['id']} -> long=https://youtu.be/{video_id} | short={short_id}")
    else:
        print("[autopilot] Rendered cleanly (add YOUTUBE_CLIENT_ID / SECRET / REFRESH_TOKEN in GitHub Secrets to publish automatically).")


if __name__ == "__main__":
    main()
