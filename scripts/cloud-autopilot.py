#!/usr/bin/env python3
"""
StackCut — 24/7 Cloud YouTube Long-Form Autopilot (GitHub Actions)
Runs daily at 14:00 UTC (21:00 Vietnam / 9:00 AM US Eastern):
1. Picks the next unpublished high-intent SaaS cost comparison episode from data/video-queue.json.
2. Renders a high-CTR 1280x720 custom thumbnail PNG.
3. Renders a crisp 1920x1080 30fps animated fintech explainer video with:
   - Authoritative US English voiceover (en-US-AndrewNeural)
   - Smooth eased cost comparison charts, animated USD savings counters & Switch vs Stay verdict
   - Copyright-free warm ambient chord bed (9% volume) + clean non-overlapping bottom captions
4. Uploads Public to YouTube via YouTube Data API v3, attaches the custom 1280x720 thumbnail,
   auto-posts the top conversion comment, and logs to data/published-videos.json.
"""

import argparse
import asyncio
import json
import math
import os
import struct
import subprocess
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
FPS = 30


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


def generate_ambient_bed(out_wav: Path, duration_sec: float):
    sr = 44100
    total = int(sr * duration_sec)
    chords = [
        [293.66, 369.99, 440.00, 554.37],
        [246.94, 293.66, 369.99, 440.00],
        [196.00, 246.94, 293.66, 369.99],
        [220.00, 277.18, 329.63, 440.00],
    ]
    bar = 4.5
    buf = bytearray()
    for n in range(total):
        t = n / sr
        chord = chords[int(t // bar) % len(chords)]
        bt = t % bar
        env = min(1.0, bt / 0.35) * min(1.0, (bar - bt) / 0.45)
        pulse = 0.82 + 0.18 * math.sin(2.0 * math.pi * 1.5 * t)
        val = sum(math.sin(2.0 * math.pi * f * t) * 0.13 for f in chord)
        val += math.sin(2.0 * math.pi * (chord[0] * 0.5) * t) * 0.16
        s = max(-1.0, min(1.0, val * env * pulse))
        buf += struct.pack("<h", int(s * 22000))
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(buf))


async def synth_voice(text: str, out_mp3: Path):
    comm = edge_tts.Communicate(text, voice="en-US-AndrewNeural", rate="+3%", boundary="WordBoundary")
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


def write_clean_subs(word_events, out_ass: Path):
    font_name = "DejaVu Sans" if os.name != "nt" else "Segoe UI"
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{font_name},40,&H00FFFFFF,&H0034D399,&H000F172A,&HC00F172A,-1,0,0,0,100,100,0,0,3,10,0,2,180,180,36,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    chunk = 8
    for i in range(0, len(word_events), chunk):
        grp = word_events[i : i + chunk]
        st = grp[0][0]
        en = word_events[i + chunk][0] if i + chunk < len(word_events) else grp[-1][1] + 0.4
        txt = " ".join(w[2].replace("{", "").replace("}", "") for w in grp)
        lines.append(f"Dialogue: 0,{fmt_ass_time(st)},{fmt_ass_time(en)},Sub,,0,0,0,,{txt}\n")
    out_ass.write_text("".join(lines), encoding="utf-8")


def render_thumbnail(ep: dict, out_png: Path):
    TW, TH = 1280, 720
    img = Image.new("RGB", (TW, TH), "#0F172A")
    d = ImageDraw.Draw(img)

    d.rounded_rectangle([40, 150, 615, 585], radius=32, fill="#2A1215", outline="#F43F5E", width=6)
    d.rounded_rectangle([665, 150, 1240, 585], radius=32, fill="#063B2C", outline="#10B981", width=6)

    d.text((TW // 2, 76), ep["thumbTopBadge"][:36], font=load_font(48, True), fill="#FFFFFF", anchor="mm")

    comp_name = ep["competitorName"].upper()[:20]
    win_name = ep["winnerName"].upper()[:20]
    comp_price = int(round(ep["competitorMonthlyUsd"]))
    win_price = int(round(ep["winnerMonthlyUsd"]))
    annual_sav = max(0, (comp_price - win_price) * 12)

    d.text((327, 228), comp_name, font=load_font(36, True), fill="#FDA4AF", anchor="mm")
    d.text((327, 355), f"${comp_price}/mo", font=load_font(104, True, mono=True), fill="#FFFFFF", anchor="mm")
    d.text((327, 462), f"${comp_price * 12:,} / YEAR", font=load_font(34, True, mono=True), fill="#FB7185", anchor="mm")
    d.text((327, 528), ep["competitorNote"][:38], font=load_font(22, False), fill="#E2E8F0", anchor="mm")

    d.text((952, 228), win_name, font=load_font(36, True), fill="#6EE7B7", anchor="mm")
    d.text((952, 355), f"${win_price}/mo", font=load_font(108, True, mono=True), fill="#34D399", anchor="mm")
    d.text((952, 462), f"SAVE ${annual_sav:,}/YR", font=load_font(36, True, mono=True), fill="#FFFFFF", anchor="mm")
    d.text((952, 528), ep["winnerNote"][:38], font=load_font(22, True), fill="#A7F3D0", anchor="mm")

    d.ellipse([TW // 2 - 56, 310, TW // 2 + 56, 422], fill="#FACC15", outline="#0F172A", width=8)
    d.text((TW // 2, 366), "VS", font=load_font(44, True), fill="#0F172A", anchor="mm")

    d.text((TW // 2, 654), "FREE 2026 INTERACTIVE CALCULATOR IN DESCRIPTION", font=load_font(32, True), fill="#FACC15", anchor="mm")
    img.save(out_png, "PNG")
    print(f"[thumb] Built 1280x720 custom thumbnail: {out_png} ({out_png.stat().st_size:,} bytes)")


def render_episode_video(ep: dict, base_url: str, out_mp4: Path, save_preview: bool = False):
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

    words = asyncio.run(synth_voice(ep["voiceover"], vo))
    write_clean_subs(words, ass)
    dur = (words[-1][1] + 1.2) if words else 95.0
    generate_ambient_bed(bed, dur + 1.0)
    total_frames = int(math.ceil(dur * FPS))

    comp_p = int(round(ep["competitorMonthlyUsd"]))
    win_p = int(round(ep["winnerMonthlyUsd"]))
    ann_sav = max(0, (comp_p - win_p) * 12)
    yr3_sav = ann_sav * 3
    pct_sav = int(round(((comp_p - win_p) / max(comp_p, 1)) * 100))
    host = base_url.replace("https://", "").replace("http://", "").rstrip("/")
    calc_short = f"{host}{ep['calculatorPath']}"
    go_short = f"{host}/go/{ep['winnerPartnerId']}"

    s1 = dur * 0.17  # Hook
    s2 = dur * 0.56  # Animated Bar Comparison + Savings Counter
    s3 = dur * 0.84  # Honest Switch vs Stay Matrix
    # s3 -> dur: CTA

    def draw_chrome(d: ImageDraw.ImageDraw, chapter: str, progress: float, dark: bool = False):
        bg = "#0F172A" if dark else "#FAFAF9"
        bar_bg = "#1E293B" if dark else "#FFFFFF"
        border = "#334155" if dark else "#E7E5E4"
        ink = "#F8FAFC" if dark else "#0F172A"
        sub = "#94A3B8" if dark else "#64748B"

        d.rectangle([0, 0, W, H], fill=bg)
        d.rectangle([0, 0, W, 86], fill=bar_bg)
        d.line([0, 86, W, 86], fill=border, width=2)
        d.rounded_rectangle([60, 21, 104, 65], radius=12, fill="#059669")
        d.text((82, 43), "SC", font=F_CHAP, fill="#FFFFFF", anchor="mm")
        d.text((120, 43), "StackCut", font=F_BRAND, fill=ink, anchor="lm")
        d.text((260, 43), "2026 Verified SaaS Cost Audit", font=F_SMALL, fill=sub, anchor="lm")

        d.rounded_rectangle([W - 520, 22, W - 60, 64], radius=21, fill="#ECFDF5" if not dark else "#064E3B")
        d.text((W - 290, 43), chapter, font=F_CHAP, fill="#047857" if not dark else "#6EE7B7", anchor="mm")
        d.rectangle([0, 84, max(20, int(W * progress)), 88], fill="#059669")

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
            draw_chrome(d, "01 / 2026 PRICING REALITY", p_all, dark=True)
            e = ease(t / 1.1)
            cy = int(285 + (1 - e) * 50)
            headline_lines = wrap_lines(f"{ep['competitorName']} vs. {ep['winnerName']}", 34)[:2]
            for idx_l, ln in enumerate(headline_lines):
                d.text((W // 2, cy + idx_l * 84), ln, font=F_H1, fill="#FFFFFF", anchor="mm")
            d.text((W // 2, cy + len(headline_lines) * 84 + 28), ep["contextLabel"], font=F_H2, fill="#34D399", anchor="mm")

            cur_sav = int(ann_sav * ease(min(1.0, max(0.0, (t - 1.2) / 2.5))))
            d.rounded_rectangle([520, 540, W - 520, 755], radius=34, fill="#1E293B", outline="#334155", width=3)
            d.text((W // 2, 595), "POTENTIAL ANNUAL SAVINGS (2026 TIERS)", font=F_CHAP, fill="#94A3B8", anchor="mm")
            d.text((W // 2, 682), f"${cur_sav:,} / year", font=F_MONO_XL, fill="#34D399", anchor="mm")

        elif t < s2:
            lt = t - s1
            draw_chrome(d, "02 / LIVE 2026 COST BREAKDOWN", p_all, dark=False)
            d.text((90, 142), f"Verified 2026 Monthly Cost — {ep['contextLabel']}", font=F_H2, fill="#0F172A", anchor="lm")

            # Left chart card
            d.rounded_rectangle([90, 205, 1185, 830], radius=30, fill="#FFFFFF", outline="#E7E5E4", width=3)
            bar_e = ease(min(1.0, lt / 1.8))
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

            # Right savings highlight card
            sav_e = ease(min(1.0, max(0.0, (lt - 1.0) / 2.2)))
            d.rounded_rectangle([1225, 205, W - 90, 830], radius=30, fill="#ECFDF5", outline="#10B981", width=4)
            d.rounded_rectangle([1270, 252, 1550, 300], radius=24, fill="#059669")
            d.text((1410, 276), f"-{pct_sav}% LOWER BILL", font=F_CHAP, fill="#FFFFFF", anchor="mm")

            d.text((1270, 360), "ANNUAL SAVINGS", font=F_CHAP, fill="#065F46", anchor="lm")
            d.text((1270, 448), f"${int(ann_sav * sav_e):,}", font=F_MONO_XL, fill="#047857", anchor="lm")
            d.text((1270, 512), f"${comp_p - win_p}/month kept in margin", font=F_BODY, fill="#065F46", anchor="lm")

            d.line([1270, 570, W - 135, 570], fill="#A7F3D0", width=3)
            d.text((1270, 628), "3-YEAR COMPOUNDED SAVINGS", font=F_CHAP, fill="#065F46", anchor="lm")
            d.text((1270, 706), f"${int(yr3_sav * sav_e):,}", font=F_MONO_LG, fill="#0F172A", anchor="lm")
            d.text((1270, 772), f"{ep['winnerName']}: ${win_p}/mo", font=F_SMALL, fill="#047857", anchor="lm")

            if save_preview and not preview_done and lt > 3.5:
                img.save(WORK_DIR / f"preview_{ep['id']}_chart.png", "PNG")
                preview_done = True

        elif t < s3:
            lt = t - s2
            draw_chrome(d, "03 / HONEST VERDICT: SWITCH VS. STAY", p_all, dark=False)
            d.text((90, 142), "Who Should Switch — and Who Should Stay?", font=F_H2, fill="#0F172A", anchor="lm")

            e1 = ease(lt / 0.8)
            e2 = ease((lt - 1.5) / 0.8)

            y1 = int(218 + (1 - e1) * 45)
            d.rounded_rectangle([90, y1, 935, y1 + 600], radius=30, fill="#ECFDF5", outline="#10B981", width=4)
            d.text((138, y1 + 60), f"SWITCH TO {ep['winnerName'].upper()[:20]} IF...", font=load_font(30, True), fill="#065F46", anchor="lm")
            py = y1 + 132
            for reason in ep["switchReasons"][:3]:
                wrapped = "\n".join(wrap_lines(reason, 44)[:3])
                d.ellipse([138, py - 8, 160, py + 14], fill="#059669")
                d.multiline_text((180, py - 16), wrapped, font=F_BODY, fill="#0F172A", spacing=8)
                py += 145

            y2 = int(218 + (1 - e2) * 45)
            d.rounded_rectangle([985, y2, W - 90, y2 + 600], radius=30, fill="#FFFFFF", outline="#CBD5E1", width=4)
            d.text((1033, y2 + 60), f"STAY ON {ep['competitorName'].upper()[:20]} IF...", font=load_font(30, True), fill="#334155", anchor="lm")
            py = y2 + 132
            for reason in ep["stayReasons"][:3]:
                wrapped = "\n".join(wrap_lines(reason, 44)[:3])
                d.ellipse([1033, py - 8, 1055, py + 14], fill="#64748B")
                d.multiline_text((1075, py - 16), wrapped, font=F_BODY, fill="#334155", spacing=8)
                py += 155

        else:
            lt = t - s3
            draw_chrome(d, "04 / RUN YOUR OWN NUMBERS FREE", p_all, dark=True)
            pulse = 1.0 + 0.02 * math.sin(lt * 5.0)
            d.text((W // 2, 235), "Test Your Exact Software Bill Free", font=F_H1, fill="#FFFFFF", anchor="mm")
            d.text((W // 2, 322), "Zero login  •  Zero email gate  •  Verified 2026 US pricing", font=F_SUB, fill="#94A3B8", anchor="mm")

            bw, bh = int(960 * pulse), int(122 * pulse)
            d.rounded_rectangle([(W - bw) // 2, 470 - bh // 2, (W + bw) // 2, 470 + bh // 2], radius=61, fill="#059669")
            d.text((W // 2, 470), "DIRECT LINKS IN DESCRIPTION & PINNED COMMENT", font=load_font(32, True), fill="#FFFFFF", anchor="mm")

            d.rounded_rectangle([350, 600, W - 350, 795], radius=28, fill="#1E293B", outline="#334155", width=3)
            d.text((W // 2, 664), f"Free Calculator: {calc_short}", font=F_MONO_SM, fill="#34D399", anchor="mm")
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
            "[1:a]volume=1.0[vo];[2:a]volume=0.09[bg];[vo][bg]amix=inputs=2:duration=first:dropout_transition=2[a]",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
        capture_output=True,
    )
    print(f"[video] Built 1920x1080 Full-HD video: {out_mp4} ({out_mp4.stat().st_size:,} bytes, {dur:.1f}s)")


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
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))["access_token"]


def upload_video_and_thumbnail(
    mp4_path: Path, thumb_png: Path, title: str, description: str, tags: list[str]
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

    # Attach custom 1280x720 thumbnail
    if video_id and thumb_png.exists():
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
    parser.add_argument("--dry-run", action="store_true", help="Render video & thumbnail locally without uploading")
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

    print(f"[autopilot] Selected next episode: {episode['id']} — {episode['ytTitle']}")
    out_mp4 = WORK_DIR / f"{episode['id']}.mp4"
    out_png = WORK_DIR / f"{episode['id']}-thumb.png"

    render_thumbnail(episode, out_png)
    render_episode_video(episode, base_url, out_mp4, save_preview=args.dry_run)

    calc_url = f"{base_url}{episode['calculatorPath']}"
    partner_url = f"{base_url}/go/{episode['winnerPartnerId']}"
    systeme_url = f"{base_url}/go/systeme"

    description = (
        f"Run your exact 2026 numbers free (zero signup, no email gate):\n"
        f"👉 {calc_url}\n\n"
        f"Try {episode['winnerName']} Free:\n"
        f"👉 {partner_url}\n\n"
        f"Try Systeme.io Forever Free (up to 2,000 contacts, 0% transaction fees):\n"
        f"👉 {systeme_url}\n\n"
        f"All Free 2026 SaaS & Creator Cost Calculators:\n"
        f"👉 {base_url}\n\n"
        f"(Links are also clickable anytime from our StackCut channel profile bio!)\n\n"
        f"Disclosure: Some links above are affiliate links. If you upgrade through them, StackCut may earn a commission at no extra cost to you."
    )

    comment_text = (
        f"🧮 Calculate your own exact 2026 software savings free (no login): {calc_url}\n"
        f"✅ Try {episode['winnerName']} Free: {partner_url}"
    )

    if args.dry_run:
        print(f"[dry-run] Success! Video: {out_mp4} | Thumbnail: {out_png}")
        return

    video_id = upload_video_and_thumbnail(
        out_mp4, out_png, episode["ytTitle"], description, episode.get("tags", [])
    )
    if video_id:
        post_top_comment(video_id, comment_text)
        pub_data.setdefault("published", []).append(
            {
                "id": episode["id"],
                "ytTitle": episode["ytTitle"],
                "youtubeVideoId": video_id,
                "publishedAt": datetime.now(timezone.utc).isoformat(),
            }
        )
        PUBLISHED_PATH.write_text(json.dumps(pub_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"[autopilot] Recorded {episode['id']} -> https://youtu.be/{video_id} in data/published-videos.json")
    else:
        print("[autopilot] Rendered cleanly (add YOUTUBE_CLIENT_ID / SECRET / REFRESH_TOKEN in GitHub Secrets to publish automatically).")


if __name__ == "__main__":
    main()
