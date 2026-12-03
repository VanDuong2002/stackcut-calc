#!/usr/bin/env python3
"""
StackCut — 1920x1080 30fps Animated Fintech/SaaS YouTube Long-Form Video Builder ($0 cost)
Builds 2 high-intent US YouTube Search videos with:
- Crisp 1080p Stripe/Linear-inspired animated data charts, live slider simulations, and USD counters
- Natural authoritative US English voiceover (en-US-AndrewNeural)
- Copyright-free warm ambient synth pad (9% volume)
- Synced clean broadcast captions (never overlapping charts)
- Preview frame exports for visual QA
"""

import asyncio
import math
import os
import struct
import subprocess
import wave
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "marketing-kit"
TMP_DIR = ROOT / ".video_tmp"
OUT_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)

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
            r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
            r"C:\Windows\Fonts\lucon.ttf",
        ]
    else:
        cands = (
            [r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"]
            if bold
            else [r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf"]
        )
    for c in cands:
        if os.path.exists(c):
            return ImageFont.truetype(c, size=size)
    return ImageFont.load_default()


F_BRAND = load_font(26, True)
F_CHAP = load_font(22, True)
F_TITLE = load_font(58, True)
F_SUB = load_font(30, False)
F_H2 = load_font(38, True)
F_BODY = load_font(28, False)
F_BODY_B = load_font(28, True)
F_SMALL = load_font(22, False)
F_MONO_XL = load_font(92, True, mono=True)
F_MONO_LG = load_font(56, True, mono=True)
F_MONO_MD = load_font(36, True, mono=True)
F_MONO_SM = load_font(24, True, mono=True)


def generate_ambient_bed(out_wav: Path, duration_sec: float):
    sr = 44100
    total = int(sr * duration_sec)
    # Calm modern corporate/fintech progression (Dmaj7 -> Bm7 -> Gmaj7 -> A6)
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
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Segoe UI,42,&H00FFFFFF,&H0034D399,&H000F172A,&HC00F172A,-1,0,0,0,100,100,0,0,3,10,0,2,180,180,36,1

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


def draw_chrome(d: ImageDraw.ImageDraw, chapter_label: str, progress: float, dark: bool = False):
    bg = "#0F172A" if dark else "#FAFAF9"
    bar_bg = "#1E293B" if dark else "#FFFFFF"
    border = "#334155" if dark else "#E7E5E4"
    ink = "#F8FAFC" if dark else "#0F172A"
    sub = "#94A3B8" if dark else "#64748B"

    d.rectangle([0, 0, W, H], fill=bg)
    # Top navigation header bar
    d.rectangle([0, 0, W, 86], fill=bar_bg)
    d.line([0, 86, W, 86], fill=border, width=2)

    # Brand mark
    d.rounded_rectangle([60, 21, 104, 65], radius=12, fill="#059669")
    d.text((82, 43), "SC", font=F_CHAP, fill="#FFFFFF", anchor="mm")
    d.text((120, 43), "StackCut", font=F_BRAND, fill=ink, anchor="lm")
    d.text((255, 43), "2026 Verified SaaS Cost Audit", font=F_SMALL, fill=sub, anchor="lm")

    # Right chapter pill
    d.rounded_rectangle([W - 520, 22, W - 60, 64], radius=21, fill="#ECFDF5" if not dark else "#064E3B")
    d.text((W - 290, 43), chapter_label, font=F_CHAP, fill="#047857" if not dark else "#6EE7B7", anchor="mm")

    # Thin progress line under header
    pw = max(20, int(W * progress))
    d.rectangle([0, 84, pw, 88], fill="#059669")


def build_video_1():
    """Video 1: ClickFunnels vs Systeme.io Real Cost in 2026 (5,000 Contacts & Full Stack)"""
    script = (
        "If you are running an online course, coaching offer, or creator business in 2026, "
        "there is a good chance you are quietly overpaying two to three thousand dollars every single year for stacked software subscriptions. "
        "Let us run the exact published 2026 numbers inside our free StackCut calculator. "
        "Start with a typical five thousand subscriber creator stack. "
        "ClickFunnels Launch costs ninety seven dollars a month. "
        "Add Mailchimp Standard for five thousand contacts at one hundred dollars a month, "
        "Teachable Builder for course hosting at fifty nine dollars a month, "
        "and Zapier Pro at seventy three dollars a month. "
        "Together, that stack drains three hundred twenty nine dollars every single month, "
        "which adds up to three thousand nine hundred forty eight dollars per year, "
        "before you even sell a single product. "
        "Now compare that side by side against a consolidated lean stack. "
        "Systeme dot io Startup covers five thousand contacts, unlimited email sends, ten sales funnels, "
        "and five hosted courses with zero transaction fees for just seventeen dollars per month. "
        "Pair it with Make dot com Core at sixteen dollars per month for ten thousand automation operations. "
        "Your total monthly software bill drops from three hundred twenty nine dollars down to thirty three dollars. "
        "That saves three thousand five hundred fifty two dollars every year, "
        "or over ten thousand six hundred dollars across three years. "
        "Even if you compare ClickFunnels Launch directly on its own at ninety seven dollars a month "
        "against Systeme dot io Startup at seventeen dollars, you still save nine hundred sixty dollars every year. "
        "Now let us be completely honest about who should not switch. "
        "Stay on ClickFunnels if you run an agency managing ten separate client workspaces with legacy ClickFunnels templates. "
        "Switch to Systeme dot io if you want funnels, email automation, checkout pages, and courses in one clean bill under twenty dollars a month, "
        "or if you have under two thousand contacts and want to start on their forever free zero dollar plan. "
        "You can plug your own exact subscriber count and tools into the free StackCut calculator linked right below in the description and pinned comment — no login or email required."
    )

    vo = TMP_DIR / "v1_vo.mp3"
    ass = TMP_DIR / "v1.ass"
    bed = TMP_DIR / "v1_bed.wav"
    raw = TMP_DIR / "v1_raw.mp4"
    out = OUT_DIR / "yt-video-1-clickfunnels-vs-systeme-2026.mp4"

    words = asyncio.run(synth_voice(script, vo))
    write_clean_subs(words, ass)
    dur = (words[-1][1] + 1.2) if words else 120.0
    generate_ambient_bed(bed, dur + 1.0)
    total_frames = int(math.ceil(dur * FPS))

    # Proportional scene timestamps across total duration
    s1 = dur * 0.14  # Hook
    s2 = dur * 0.41  # Bloated Stack Breakdown ($329/mo)
    s3 = dur * 0.67  # Side-by-Side Comparison & $3,552/yr Savings
    s4 = dur * 0.87  # Honest Switch vs Stay Matrix
    # s4 -> dur: CTA & Free Calculator link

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

    preview_saved = set()

    for fi in range(total_frames):
        t = fi / FPS
        p_all = t / dur
        img = Image.new("RGB", (W, H), "#FAFAF9")
        d = ImageDraw.Draw(img)

        if t < s1:
            draw_chrome(d, "01 / THE HIDDEN SAAS TAX", p_all, dark=True)
            e = ease(t / 1.2)
            cy = int(310 + (1 - e) * 60)
            d.text((W // 2, cy), "ClickFunnels vs. Systeme.io", font=load_font(82, True), fill="#FFFFFF", anchor="mm")
            d.text((W // 2, cy + 95), "Real 2026 Cost Audit (5,000 Subscribers)", font=F_H2, fill="#34D399", anchor="mm")

            # Animated counter pill
            waste = int(3552 * ease(min(1.0, max(0.0, (t - 1.5) / 3.0))))
            d.rounded_rectangle([540, 520, W - 540, 740], radius=34, fill="#1E293B", outline="#334155", width=3)
            d.text((W // 2, 575), "TYPICAL ANNUAL SOFTWARE OVERPAYMENT", font=F_CHAP, fill="#94A3B8", anchor="mm")
            d.text((W // 2, 665), f"${waste:,} / year", font=F_MONO_XL, fill="#FB7185", anchor="mm")
            scene_tag = "s1"

        elif t < s2:
            lt = t - s1
            draw_chrome(d, "02 / TYPICAL CREATOR STACK", p_all, dark=False)
            d.text((100, 145), "Typical 5,000-Subscriber Creator Stack (2026 Monthly Rates)", font=F_H2, fill="#0F172A", anchor="lm")

            items = [
                ("1. Funnels", "ClickFunnels Launch", 97, 0.5),
                ("2. Email Marketing", "Mailchimp Standard (5k contacts)", 100, 4.0),
                ("3. Course Hosting", "Teachable Builder", 59, 8.0),
                ("4. Automation", "Zapier Pro (2,000 tasks)", 73, 12.0),
            ]
            running_total = 0
            y = 225
            for cat, name, price, delay in items:
                prog = ease((lt - delay) / 0.8)
                if prog > 0.01:
                    running_total += int(round(price * prog))
                    x_off = int((1 - prog) * 80)
                    d.rounded_rectangle([100 + x_off, y, 1180 + x_off, y + 125], radius=24, fill="#FFFFFF", outline="#E7E5E4", width=3)
                    d.text((140 + x_off, y + 40), cat.upper(), font=F_CHAP, fill="#64748B", anchor="lm")
                    d.text((140 + x_off, y + 85), name, font=F_H2, fill="#0F172A", anchor="lm")
                    d.text((1140 + x_off, y + 62), f"${price}/mo", font=F_MONO_LG, fill="#E11D48", anchor="rm")
                y += 148

            # Right running bill card
            d.rounded_rectangle([1240, 225, W - 90, 795], radius=32, fill="#FFF1F2", outline="#FECDD3", width=4)
            d.text((1535, 300), "CURRENT MONTHLY BILL", font=F_CHAP, fill="#BE123C", anchor="mm")
            d.text((1535, 420), f"${running_total}", font=load_font(120, True, mono=True), fill="#BE123C", anchor="mm")
            d.text((1535, 505), "per month", font=F_SUB, fill="#9F1239", anchor="mm")
            d.line([1310, 565, W - 160, 565], fill="#FECDD3", width=3)
            d.text((1535, 625), "ANNUAL DRAIN", font=F_CHAP, fill="#9F1239", anchor="mm")
            d.text((1535, 705), f"${running_total * 12:,}/yr", font=F_MONO_LG, fill="#881337", anchor="mm")
            scene_tag = "s2"

        elif t < s3:
            lt = t - s2
            draw_chrome(d, "03 / LIVE STACKCUT COMPARISON", p_all, dark=False)
            d.text((100, 145), "Consolidated Lean Stack vs. Stacked Subscriptions", font=F_H2, fill="#0F172A", anchor="lm")

            # Left: Bar Comparison Card
            d.rounded_rectangle([100, 210, 1180, 825], radius=32, fill="#FFFFFF", outline="#E7E5E4", width=3)
            bar_e = ease(min(1.0, lt / 1.8))

            # Old bar
            d.text((150, 275), "Stacked Tools (ClickFunnels + Mailchimp + Teachable + Zapier)", font=F_BODY_B, fill="#334155", anchor="lm")
            d.text((1130, 275), "$329/mo", font=F_MONO_MD, fill="#E11D48", anchor="rm")
            d.rounded_rectangle([150, 315, 1130, 375], radius=20, fill="#F1F5F9")
            d.rounded_rectangle([150, 315, 150 + max(40, int(980 * bar_e)), 375], radius=20, fill="#E11D48")

            # ClickFunnels solo bar
            d.text((150, 440), "ClickFunnels Launch Alone (no extra tools)", font=F_BODY_B, fill="#334155", anchor="lm")
            d.text((1130, 440), "$97/mo", font=F_MONO_MD, fill="#D97706", anchor="rm")
            d.rounded_rectangle([150, 480, 1130, 540], radius=20, fill="#F1F5F9")
            d.rounded_rectangle([150, 480, 150 + max(40, int(980 * (97 / 329) * bar_e)), 540], radius=20, fill="#F59E0B")

            # Systeme + Make bar
            d.text((150, 605), "Systeme.io Startup ($17) + Make.com Core ($16)", font=F_BODY_B, fill="#065F46", anchor="lm")
            d.text((1130, 605), "$33/mo", font=F_MONO_MD, fill="#059669", anchor="rm")
            d.rounded_rectangle([150, 645, 1130, 705], radius=20, fill="#F1F5F9")
            d.rounded_rectangle([150, 645, 150 + max(40, int(980 * (33 / 329) * bar_e)), 705], radius=20, fill="#059669")

            d.text((150, 765), "Includes 5,000 contacts · Unlimited email sends · 10 funnels · 5 courses · 0% fees", font=F_SMALL, fill="#047857", anchor="lm")

            # Right: Savings Highlight Card
            sav_e = ease(min(1.0, max(0.0, (lt - 1.2) / 2.2)))
            ann_sav = int(3552 * sav_e)
            yr3_sav = int(10656 * sav_e)
            d.rounded_rectangle([1230, 210, W - 90, 825], radius=32, fill="#ECFDF5", outline="#10B981", width=4)
            d.rounded_rectangle([1280, 260, 1545, 310], radius=25, fill="#059669")
            d.text((1412, 285), "90% LOWER BILL", font=F_CHAP, fill="#FFFFFF", anchor="mm")

            d.text((1280, 365), "ANNUAL SAVINGS", font=F_CHAP, fill="#065F46", anchor="lm")
            d.text((1280, 455), f"${ann_sav:,}", font=F_MONO_XL, fill="#047857", anchor="lm")
            d.text((1280, 520), "saved every 12 months", font=F_BODY, fill="#065F46", anchor="lm")

            d.line([1280, 575, W - 140, 575], fill="#A7F3D0", width=3)
            d.text((1280, 635), "3-YEAR COMPOUNDED SAVINGS", font=F_CHAP, fill="#065F46", anchor="lm")
            d.text((1280, 715), f"${yr3_sav:,}", font=F_MONO_LG, fill="#0F172A", anchor="lm")
            d.text((1280, 775), "ClickFunnels solo vs Systeme: Save $960/yr", font=F_SMALL, fill="#047857", anchor="lm")
            scene_tag = "s3"

        elif t < s4:
            lt = t - s3
            draw_chrome(d, "04 / HONEST VERDICT: STAY VS. SWITCH", p_all, dark=False)
            d.text((100, 145), "Who Should Switch — and Who Should Stay?", font=F_H2, fill="#0F172A", anchor="lm")

            e1 = ease(lt / 0.8)
            e2 = ease((lt - 2.0) / 0.8)

            # Left: Switch to Systeme.io
            y1 = int(225 + (1 - e1) * 50)
            d.rounded_rectangle([100, y1, 935, y1 + 590], radius=32, fill="#ECFDF5", outline="#10B981", width=4)
            d.text((150, y1 + 65), "SWITCH TO SYSTEME.IO IF...", font=F_H2, fill="#065F46", anchor="lm")
            pts_switch = [
                "You want funnels, email, checkout & courses\nin one bill ($0–$17/mo).",
                "You have under 2,000 contacts and want\na $0 Forever Free tier to test live.",
                "You sell digital courses & want 0% platform\ntransaction fees.",
                "You want unlimited email sends without\nsurprise overage bills.",
            ]
            py = y1 + 145
            for p_txt in pts_switch:
                d.ellipse([150, py - 10, 174, py + 14], fill="#059669")
                d.multiline_text((196, py - 18), p_txt, font=F_BODY, fill="#0F172A", spacing=8)
                py += 110

            # Right: Stay on ClickFunnels
            y2 = int(225 + (1 - e2) * 50)
            d.rounded_rectangle([985, y2, W - 100, y2 + 590], radius=32, fill="#FFFFFF", outline="#CBD5E1", width=4)
            d.text((1035, y2 + 65), "STAY ON CLICKFUNNELS IF...", font=F_H2, fill="#334155", anchor="lm")
            pts_stay = [
                "You run an agency managing 10+ separate\nclient workspaces inside ClickFunnels.",
                "Your team relies on legacy ClickFunnels\nfunnel templates and custom store themes.",
                "You already generate $20k+/mo and prefer\nnot to migrate existing funnels.",
            ]
            py = y2 + 145
            for p_txt in pts_stay:
                d.ellipse([1035, py - 10, 1059, py + 14], fill="#64748B")
                d.multiline_text((1081, py - 18), p_txt, font=F_BODY, fill="#334155", spacing=8)
                py += 130
            scene_tag = "s4"

        else:
            lt = t - s4
            draw_chrome(d, "05 / RUN YOUR OWN NUMBERS FREE", p_all, dark=True)
            pulse = 1.0 + 0.02 * math.sin(lt * 5.0)
            d.text((W // 2, 240), "Test Your Exact Software Stack Free", font=load_font(68, True), fill="#FFFFFF", anchor="mm")
            d.text((W // 2, 325), "Zero login  •  Zero email gate  •  Verified 2026 pricing", font=F_SUB, fill="#94A3B8", anchor="mm")

            bw, bh = int(980 * pulse), int(126 * pulse)
            d.rounded_rectangle([(W - bw) // 2, 480 - bh // 2, (W + bw) // 2, 480 + bh // 2], radius=63, fill="#059669")
            d.text((W // 2, 480), "CLICKABLE LINKS IN DESCRIPTION & PINNED COMMENT", font=F_H2, fill="#FFFFFF", anchor="mm")

            d.rounded_rectangle([420, 615, W - 420, 805], radius=28, fill="#1E293B", outline="#334155", width=3)
            d.text((W // 2, 675), "Free Calculator: stackcut-calc.vercel.app/compare/clickfunnels-vs-systeme", font=F_MONO_SM, fill="#34D399", anchor="mm")
            d.text((W // 2, 745), "Try Systeme.io Forever Free (2,000 contacts): stackcut-calc.vercel.app/go/systeme", font=F_MONO_SM, fill="#E2E8F0", anchor="mm")
            scene_tag = "s5"

        if scene_tag not in preview_saved and fi % 90 == 45:
            img.save(TMP_DIR / f"preview_v1_{scene_tag}.png", "PNG")
            preview_saved.add(scene_tag)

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
            str(out),
        ],
        check=True,
        capture_output=True,
    )
    print(f"BUILT_VIDEO_1: {out} ({out.stat().st_size:,} bytes, {dur:.1f}s)")


def build_video_2():
    """Video 2: Mailchimp Pricing in 2026 Is Wild — Real Cost for 1K, 5K & 10K Subscribers"""
    script = (
        "Mailchimp looks affordable at thirteen or twenty dollars a month when you start out. "
        "But watch what happens in 2026 the moment your email list crosses two thousand five hundred, five thousand, or ten thousand contacts. "
        "Let us slide through the exact published 2026 tiers across five major email platforms. "
        "At one thousand subscribers, Mailchimp Standard already jumps to forty five dollars a month, "
        "Kit Creator costs thirty nine dollars, Brevo sits at eighteen dollars, and Systeme dot io is completely free at zero dollars. "
        "Now drag the slider up to five thousand subscribers. "
        "Mailchimp Standard hits one hundred dollars every single month, or one thousand two hundred dollars a year for email alone. "
        "Kit Creator moves to seventy nine dollars a month, GetResponse Starter is fifty four dollars, "
        "Brevo Standard is thirty nine dollars, and Systeme dot io Startup is just seventeen dollars per month "
        "with unlimited sends plus funnels and courses included. "
        "At ten thousand subscribers, Mailchimp Standard reaches one hundred thirty five dollars a month "
        "and Kit climbs to one hundred nineteen dollars, while Systeme dot io Webinar covers ten thousand contacts for forty seven dollars a month. "
        "So which platform actually fits your business? "
        "Pick Kit if you are a pure newsletter writer who wants their Creator Network and free ten thousand subscriber basic plan. "
        "Pick Brevo if you send transactional or CRM emails and want volume pricing. "
        "Pick Systeme dot io if you want the lowest monthly bill plus built in landing pages, sales funnels, and course hosting. "
        "Try the free live five hundred to fifty thousand subscriber slider yourself using the direct link in the description and pinned comment below."
    )

    vo = TMP_DIR / "v2_vo.mp3"
    ass = TMP_DIR / "v2.ass"
    bed = TMP_DIR / "v2_bed.wav"
    raw = TMP_DIR / "v2_raw.mp4"
    out = OUT_DIR / "yt-video-2-mailchimp-pricing-2026.mp4"

    words = asyncio.run(synth_voice(script, vo))
    write_clean_subs(words, ass)
    dur = (words[-1][1] + 1.2) if words else 95.0
    generate_ambient_bed(bed, dur + 1.0)
    total_frames = int(math.ceil(dur * FPS))

    s1 = dur * 0.14  # Hook
    s2 = dur * 0.34  # 1,000 subs
    s3 = dur * 0.60  # 5,000 subs
    s4 = dur * 0.76  # 10,000 subs
    s5 = dur * 0.90  # Decision Matrix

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

    def draw_tier_chart(d, subs_label: str, slider_frac: float, rows, local_t: float, chap: str, p_all: float):
        draw_chrome(d, chap, p_all, dark=False)
        # Simulated slider bar at top
        d.rounded_rectangle([100, 120, W - 100, 230], radius=24, fill="#FFFFFF", outline="#E7E5E4", width=3)
        d.text((145, 155), "EMAIL SUBSCRIBER SLIDER (VERIFIED 2026 TIERS)", font=F_CHAP, fill="#64748B", anchor="lm")
        d.text((W - 145, 155), f"{subs_label} contacts", font=F_MONO_MD, fill="#0F172A", anchor="rm")
        d.rounded_rectangle([145, 190, W - 145, 206], radius=8, fill="#E2E8F0")
        knob_x = int(145 + (W - 290) * slider_frac)
        d.rounded_rectangle([145, 190, knob_x, 206], radius=8, fill="#059669")
        d.ellipse([knob_x - 16, 182, knob_x + 16, 214], fill="#059669", outline="#FFFFFF", width=4)

        max_p = max(r[1] for r in rows) or 1
        bar_e = ease(min(1.0, local_t / 1.1))
        y = 262
        for name, price, color, note in rows:
            is_best = (name.startswith("Systeme"))
            d.rounded_rectangle(
                [100, y, W - 100, y + 106],
                radius=22,
                fill="#ECFDF5" if is_best else "#FFFFFF",
                outline="#10B981" if is_best else "#E7E5E4",
                width=3,
            )
            d.text((140, y + 34), name, font=F_BODY_B, fill="#0F172A", anchor="lm")
            d.text((140, y + 74), note, font=F_SMALL, fill="#047857" if is_best else "#64748B", anchor="lm")

            # Bar
            bx0, bx1 = 680, W - 340
            bw_max = bx1 - bx0
            bw = max(30 if price == 0 else 60, int(bw_max * (price / max_p) * bar_e))
            d.rounded_rectangle([bx0, y + 37, bx1, y + 69], radius=16, fill="#E2E8F0")
            d.rounded_rectangle([bx0, y + 37, bx0 + bw, y + 69], radius=16, fill=color)

            d.text((W - 140, y + 53), f"${price}/mo", font=F_MONO_MD, fill=color, anchor="rm")
            y += 122

    preview_saved = set()

    for fi in range(total_frames):
        t = fi / FPS
        p_all = t / dur
        img = Image.new("RGB", (W, H), "#FAFAF9")
        d = ImageDraw.Draw(img)

        if t < s1:
            draw_chrome(d, "01 / THE MAILCHIMP PRICING JUMP", p_all, dark=True)
            d.text((W // 2, 310), "Mailchimp Pricing in 2026", font=load_font(80, True), fill="#FACC15", anchor="mm")
            d.text((W // 2, 405), "1,000 vs. 5,000 vs. 10,000 Subscribers Compared", font=F_H2, fill="#FFFFFF", anchor="mm")
            d.rounded_rectangle([460, 520, W - 460, 740], radius=32, fill="#1E293B", outline="#334155", width=3)
            d.text((W // 2, 585), "MAILCHIMP STANDARD AT 5,000 CONTACTS", font=F_CHAP, fill="#94A3B8", anchor="mm")
            d.text((W // 2, 675), "$100/mo  vs.  $17/mo", font=F_MONO_LG, fill="#34D399", anchor="mm")
            tag = "s1"

        elif t < s2:
            draw_tier_chart(
                d, "1,000", 0.12,
                [
                    ("Mailchimp Standard", 45, "#E11D48", "Jumps fast past 500 contacts"),
                    ("Kit (ConvertKit) Creator", 39, "#475569", "Visual automations + sequences"),
                    ("GetResponse Starter", 19, "#475569", "Email + basic autoresponders"),
                    ("Brevo Standard", 18, "#475569", "Volume-based email & CRM"),
                    ("Systeme.io Free", 0, "#059669", "FREE up to 2,000 contacts + funnels!"),
                ],
                t - s1, "02 / AT 1,000 SUBSCRIBERS", p_all
            )
            tag = "s2"

        elif t < s3:
            draw_tier_chart(
                d, "5,000", 0.42,
                [
                    ("Mailchimp Standard", 100, "#E11D48", "$1,200/yr · Email only"),
                    ("Kit (ConvertKit) Creator", 79, "#475569", "$948/yr · Creator newsletter focus"),
                    ("GetResponse Starter", 54, "#475569", "$648/yr · Email + landing pages"),
                    ("Brevo Standard", 39, "#475569", "$468/yr · Volume-based CRM"),
                    ("Systeme.io Startup", 17, "#059669", "$204/yr · Saves $996/yr vs Mailchimp!"),
                ],
                t - s2, "03 / AT 5,000 SUBSCRIBERS", p_all
            )
            tag = "s3"

        elif t < s4:
            draw_tier_chart(
                d, "10,000", 0.68,
                [
                    ("Mailchimp Standard", 135, "#E11D48", "$1,620/yr · Strict monthly send caps"),
                    ("Kit (ConvertKit) Creator", 119, "#475569", "$1,428/yr · Unlimited broadcasts"),
                    ("GetResponse Starter", 79, "#475569", "$948/yr · Standard automation"),
                    ("Brevo Standard", 69, "#475569", "$828/yr · Transactional + CRM"),
                    ("Systeme.io Webinar", 47, "#059669", "$564/yr · Saves $1,056/yr vs Mailchimp!"),
                ],
                t - s3, "04 / AT 10,000 SUBSCRIBERS", p_all
            )
            tag = "s4"

        elif t < s5:
            draw_chrome(d, "05 / WHICH ONE FITS YOU?", p_all, dark=False)
            d.text((100, 145), "Simple 2026 Decision Matrix", font=F_H2, fill="#0F172A", anchor="lm")
            cards = [
                ("Pick Kit (ConvertKit)", "Pure Newsletter Writers", "Best Creator Network cross-promotions + generous 10,000-subscriber free basic newsletter tier.", "#475569", "#FFFFFF"),
                ("Pick Brevo", "Transactional & CRM", "Ideal if you send high-volume transactional emails, SMS, or WhatsApp campaigns.", "#475569", "#FFFFFF"),
                ("Pick Systeme.io", "Best Value All-in-One", "Lowest monthly cost ($0–$47/mo) PLUS built-in funnels, checkout pages & course hosting.", "#059669", "#ECFDF5"),
            ]
            cx = 100
            for title, badge, body, col, bg in cards:
                d.rounded_rectangle([cx, 235, cx + 540, 815], radius=30, fill=bg, outline=col, width=4)
                d.rounded_rectangle([cx + 36, 278, cx + 390, 326], radius=24, fill=col)
                d.text((cx + 213, 302), badge.upper(), font=F_CHAP, fill="#FFFFFF", anchor="mm")
                d.text((cx + 36, 395), title, font=F_H2, fill="#0F172A", anchor="lm")
                # simple line wrap
                words_b = body.split()
                lines_b, cur = [], ""
                for wb in words_b:
                    if len(cur) + len(wb) + 1 <= 28:
                        cur = (cur + " " + wb).strip()
                    else:
                        lines_b.append(cur)
                        cur = wb
                if cur:
                    lines_b.append(cur)
                d.multiline_text((cx + 36, 465), "\n".join(lines_b), font=F_BODY, fill="#334155", spacing=14)
                cx += 590
            tag = "s5"

        else:
            draw_chrome(d, "06 / SLIDE YOUR OWN LIST SIZE FREE", p_all, dark=True)
            d.text((W // 2, 260), "Compare 500 to 50,000 Subscribers Free", font=load_font(66, True), fill="#FFFFFF", anchor="mm")
            d.rounded_rectangle([420, 410, W - 420, 535], radius=62, fill="#059669")
            d.text((W // 2, 472), "DIRECT CLICKABLE LINKS BELOW", font=F_H2, fill="#FFFFFF", anchor="mm")
            d.rounded_rectangle([420, 600, W - 420, 790], radius=28, fill="#1E293B", outline="#334155", width=3)
            d.text((W // 2, 665), "Live Slider: stackcut-calc.vercel.app/calculators/email-pricing", font=F_MONO_SM, fill="#34D399", anchor="mm")
            d.text((W // 2, 735), "Start Systeme.io Free (2k contacts): stackcut-calc.vercel.app/go/systeme", font=F_MONO_SM, fill="#E2E8F0", anchor="mm")
            tag = "s6"

        if tag not in preview_saved and fi % 90 == 45:
            img.save(TMP_DIR / f"preview_v2_{tag}.png", "PNG")
            preview_saved.add(tag)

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
            str(out),
        ],
        check=True,
        capture_output=True,
    )
    print(f"BUILT_VIDEO_2: {out} ({out.stat().st_size:,} bytes, {dur:.1f}s)")


if __name__ == "__main__":
    build_video_1()
    build_video_2()
