#!/usr/bin/env python3
"""
Generate high-contrast, data-driven marketing visuals for StackCut:
- 3 Pinterest vertical infographics (1000x1500 PNG)
- 2 YouTube long-form high-CTR thumbnails (1280x720 PNG)
Saved to d:\Anti_\stackcut-calc\marketing-kit\
"""

import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "marketing-kit"
OUT.mkdir(parents=True, exist_ok=True)


def font(size: int, bold: bool = True, mono: bool = False):
    if mono:
        candidates = [
            r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
            r"C:\Windows\Fonts\lucon.ttf",
        ]
    else:
        candidates = (
            [r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"]
            if bold
            else [r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf"]
        )
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size=size)
    return ImageFont.load_default()


def draw_pill(draw: ImageDraw.ImageDraw, cx: int, cy: int, text: str, bg: str, fg: str, fnt):
    bb = draw.textbbox((0, 0), text, font=fnt)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad_x, pad_y = 32, 14
    x0, y0 = cx - tw // 2 - pad_x, cy - th // 2 - pad_y
    x1, y1 = cx + tw // 2 + pad_x, cy + th // 2 + pad_y
    draw.rounded_rectangle([x0, y0, x1, y1], radius=(y1 - y0) // 2, fill=bg)
    draw.text((cx, cy), text, font=fnt, fill=fg, anchor="mm")


def make_pin_1_stack_saver():
    W, H = 1000, 1500
    img = Image.new("RGB", (W, H), "#FAFAF9")
    d = ImageDraw.Draw(img)

    # Top emerald accent strip
    d.rectangle([0, 0, W, 18], fill="#059669")

    draw_pill(d, W // 2, 92, "FREE 2026 SAAS BILL CALCULATOR", "#ECFDF5", "#047857", font(28, True))

    # Big headline
    d.text((W // 2, 198), "Stop Overpaying", font=font(76, True), fill="#0F172A", anchor="mm")
    d.text((W // 2, 290), "$2,200+/Year", font=font(88, True), fill="#059669", anchor="mm")
    d.text((W // 2, 368), "for Stacked Creator Subscriptions", font=font(38, False), fill="#475569", anchor="mm")

    # Card 1: Old Bloated Stack
    d.rounded_rectangle([64, 435, W - 64, 835], radius=32, fill="#FFFFFF", outline="#FECDD3", width=4)
    d.rounded_rectangle([96, 468, 455, 518], radius=25, fill="#FFE4E6")
    d.text((275, 493), "TYPICAL STACK (5,000 SUBS)", font=font(22, True), fill="#BE123C", anchor="mm")
    d.text((W - 96, 493), "$329 / mo", font=font(44, True, mono=True), fill="#BE123C", anchor="rm")

    rows = [
        ("ClickFunnels Launch", "$97/mo"),
        ("Mailchimp Standard (5k)", "$100/mo"),
        ("Teachable Builder", "$59/mo"),
        ("Zapier Pro (2k tasks)", "$73/mo"),
    ]
    y = 562
    for name, price in rows:
        d.text((104, y), name, font=font(30, False), fill="#334155", anchor="lm")
        d.text((W - 104, y), price, font=font(30, True, mono=True), fill="#0F172A", anchor="rm")
        if y < 740:
            d.line([104, y + 32, W - 104, y + 32], fill="#F1F5F9", width=2)
        y += 62

    # Down arrow badge
    d.ellipse([W // 2 - 36, 804, W // 2 + 36, 876], fill="#0F172A")
    d.text((W // 2, 840), "VS", font=font(26, True), fill="#FFFFFF", anchor="mm")

    # Card 2: Consolidated Lean Stack
    d.rounded_rectangle([64, 868, W - 64, 1210], radius=32, fill="#ECFDF5", outline="#10B981", width=4)
    d.rounded_rectangle([96, 902, 470, 952], radius=25, fill="#059669")
    d.text((283, 927), "CONSOLIDATED LEAN STACK", font=font(22, True), fill="#FFFFFF", anchor="mm")
    d.text((W - 96, 927), "$33 / mo", font=font(48, True, mono=True), fill="#047857", anchor="rm")

    lean_rows = [
        ("Systeme.io Startup (Funnels + Email + Courses)", "$17/mo"),
        ("Make.com Core (10,000 ops/mo)", "$16/mo"),
    ]
    y = 1005
    for name, price in lean_rows:
        d.text((104, y), name, font=font(26, True), fill="#064E3B", anchor="lm")
        d.text((W - 104, y), price, font=font(30, True, mono=True), fill="#047857", anchor="rm")
        y += 64

    d.rounded_rectangle([104, 1112, W - 104, 1180], radius=20, fill="#065F46")
    d.text((W // 2, 1146), "ANNUAL SAVINGS: $3,552 / YEAR (-90% BILL)", font=font(28, True, mono=True), fill="#FFFFFF", anchor="mm")

    # Bottom CTA button
    d.rounded_rectangle([110, 1265, W - 110, 1365], radius=50, fill="#0F172A")
    d.text((W // 2, 1315), "TEST YOUR OWN BILL FREE ->", font=font(34, True), fill="#FFFFFF", anchor="mm")
    d.text((W // 2, 1425), "Zero login  •  stackcut-calc.vercel.app", font=font(28, True, mono=True), fill="#475569", anchor="mm")

    img.save(OUT / "pin-1-stack-cost-saver.png", "PNG")


def make_pin_2_email_pricing():
    W, H = 1000, 1500
    img = Image.new("RGB", (W, H), "#FFFFFF")
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 18], fill="#0F172A")
    draw_pill(d, W // 2, 92, "2026 EMAIL MARKETING PRICING CHART", "#F1F5F9", "#0F172A", font(26, True))

    d.text((W // 2, 195), "5,000 Subscribers:", font=font(68, True), fill="#0F172A", anchor="mm")
    d.text((W // 2, 280), "Real Monthly Cost", font=font(70, True), fill="#059669", anchor="mm")
    d.text((W // 2, 355), "Exact published 2026 US pricing tiers compared", font=font(32, False), fill="#64748B", anchor="mm")

    bars = [
        ("Mailchimp Standard", 100, "#E11D48", "Email only · charges for unsubscribed"),
        ("Kit (ConvertKit) Creator", 79, "#475569", "Great for pure newsletters"),
        ("GetResponse Starter", 54, "#475569", "Email + basic landing pages"),
        ("Brevo Standard", 39, "#475569", "Volume-based email & CRM"),
        ("Systeme.io Startup", 17, "#059669", "LOWEST COST · Includes funnels & courses!"),
    ]

    y = 435
    max_bar_w = 780
    for name, price, color, sub in bars:
        is_win = price == 17
        card_bg = "#ECFDF5" if is_win else "#F8FAFC"
        card_border = "#10B981" if is_win else "#E2E8F0"
        d.rounded_rectangle([64, y, W - 64, y + 142], radius=24, fill=card_bg, outline=card_border, width=3)

        d.text((96, y + 36), name, font=font(30, True), fill="#0F172A", anchor="lm")
        d.text((W - 96, y + 36), f"${price}/mo", font=font(38, True, mono=True), fill=color, anchor="rm")

        bar_w = max(90, int(max_bar_w * (price / 100.0)))
        d.rounded_rectangle([96, y + 68, 96 + max_bar_w, y + 92], radius=12, fill="#E2E8F0")
        d.rounded_rectangle([96, y + 68, 96 + bar_w, y + 92], radius=12, fill=color)

        d.text((96, y + 118), sub, font=font(22, is_win), fill="#047857" if is_win else "#64748B", anchor="lm")
        y += 162

    d.rounded_rectangle([110, 1270, W - 110, 1370], radius=50, fill="#059669")
    d.text((W // 2, 1320), "SLIDE 500 TO 50K SUBS FREE ->", font=font(32, True), fill="#FFFFFF", anchor="mm")
    d.text((W // 2, 1428), "stackcut-calc.vercel.app/calculators/email-pricing", font=font(24, True, mono=True), fill="#475569", anchor="mm")

    img.save(OUT / "pin-2-email-pricing-2026.png", "PNG")


def make_pin_3_zapier_vs_make():
    W, H = 1000, 1500
    img = Image.new("RGB", (W, H), "#0F172A")
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 18], fill="#10B981")
    draw_pill(d, W // 2, 95, "NO-CODE & AI AUTOMATION COST (2026)", "#1E293B", "#34D399", font(26, True))

    d.text((W // 2, 200), "Zapier vs. Make.com", font=font(76, True), fill="#FFFFFF", anchor="mm")
    d.text((W // 2, 286), "At 10,000 Tasks / Month", font=font(44, True), fill="#94A3B8", anchor="mm")

    # Zapier box
    d.rounded_rectangle([72, 365, W - 72, 695], radius=34, fill="#1E293B", outline="#FB7185", width=4)
    d.text((116, 425), "ZAPIER PRO (10,000 TASKS)", font=font(30, True), fill="#FDA4AF", anchor="lm")
    d.text((116, 535), "$189 / mo", font=font(96, True, mono=True), fill="#FFFFFF", anchor="lm")
    d.text((116, 635), "$2,268 billed per year (monthly rate)", font=font(30, False), fill="#CBD5E1", anchor="lm")

    # Make box
    d.rounded_rectangle([72, 740, W - 72, 1085], radius=34, fill="#064E3B", outline="#34D399", width=4)
    d.text((116, 800), "MAKE.COM CORE (10,000 OPS)", font=font(30, True), fill="#6EE7B7", anchor="lm")
    d.text((116, 912), "$16 / mo", font=font(104, True, mono=True), fill="#FFFFFF", anchor="lm")
    d.text((116, 1018), "$192 / year  •  Visual routers & AI workflows included", font=font(28, True), fill="#A7F3D0", anchor="lm")

    # Savings banner
    d.rounded_rectangle([72, 1130, W - 72, 1235], radius=28, fill="#10B981")
    d.text((W // 2, 1182), "SAVE $2,076 / YEAR (-92%)", font=font(44, True, mono=True), fill="#062E22", anchor="mm")

    d.rounded_rectangle([120, 1285, W - 120, 1378], radius=46, fill="#FFFFFF")
    d.text((W // 2, 1331), "TRY FREE COST CALCULATOR ->", font=font(32, True), fill="#0F172A", anchor="mm")
    d.text((W // 2, 1435), "stackcut-calc.vercel.app/compare/zapier-vs-make", font=font(24, True, mono=True), fill="#94A3B8", anchor="mm")

    img.save(OUT / "pin-3-zapier-vs-make.png", "PNG")


def make_yt_thumb_1():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), "#0F172A")
    d = ImageDraw.Draw(img)

    # Split background panels
    d.rounded_rectangle([40, 155, 615, 585], radius=32, fill="#2A1215", outline="#F43F5E", width=6)
    d.rounded_rectangle([665, 155, 1240, 585], radius=32, fill="#063B2C", outline="#10B981", width=6)

    # Top headline bar
    d.text((W // 2, 78), "2026 REAL COST (5,000 CONTACTS)", font=font(54, True), fill="#FFFFFF", anchor="mm")

    # Left: ClickFunnels + Mailchimp
    d.text((327, 235), "CLICKFUNNELS", font=font(44, True), fill="#FDA4AF", anchor="mm")
    d.text((327, 360), "$97/mo", font=font(112, True, mono=True), fill="#FFFFFF", anchor="mm")
    d.text((327, 465), "$1,164 / YEAR", font=font(38, True, mono=True), fill="#FB7185", anchor="mm")
    d.text((327, 530), "+ Extra Email & Course Fees", font=font(28, False), fill="#E2E8F0", anchor="mm")

    # Right: Systeme.io
    d.text((952, 235), "SYSTEME.IO", font=font(44, True), fill="#6EE7B7", anchor="mm")
    d.text((952, 360), "$17/mo", font=font(118, True, mono=True), fill="#34D399", anchor="mm")
    d.text((952, 465), "SAVE $960+/YR", font=font(42, True, mono=True), fill="#FFFFFF", anchor="mm")
    d.text((952, 530), "Funnels + Email + Courses", font=font(28, True), fill="#A7F3D0", anchor="mm")

    # Center VS circle
    d.ellipse([W // 2 - 58, 312, W // 2 + 58, 428], fill="#FACC15", outline="#0F172A", width=8)
    d.text((W // 2, 370), "VS", font=font(48, True), fill="#0F172A", anchor="mm")

    # Bottom bar
    d.text((W // 2, 655), "FREE INTERACTIVE CALCULATOR IN DESCRIPTION", font=font(34, True), fill="#FACC15", anchor="mm")

    img.save(OUT / "yt-thumb-1-clickfunnels-vs-systeme.png", "PNG")


def make_yt_thumb_2():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), "#FAFAF9")
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 128], fill="#0F172A")
    d.text((W // 2, 64), "MAILCHIMP PRICING TRAP (2026)", font=font(56, True), fill="#FACC15", anchor="mm")

    # Big dramatic bar comparison
    items = [
        ("MAILCHIMP (5K)", "$100/mo", 1.0, "#E11D48"),
        ("KIT CREATOR (5K)", "$79/mo", 0.79, "#475569"),
        ("SYSTEME.IO (5K)", "$17/mo", 0.24, "#059669"),
    ]
    y = 195
    for label, price, ratio, color in items:
        d.text((64, y), label, font=font(40, True), fill="#0F172A", anchor="lm")
        d.text((W - 64, y), price, font=font(52, True, mono=True), fill=color, anchor="rm")
        bar_w = int((W - 128) * ratio)
        d.rounded_rectangle([64, y + 36, W - 64, y + 86], radius=20, fill="#E2E8F0")
        d.rounded_rectangle([64, y + 36, 64 + bar_w, y + 86], radius=20, fill=color)
        y += 155

    d.rounded_rectangle([190, 628, W - 190, 696], radius=34, fill="#059669")
    d.text((W // 2, 662), "SAVE $996 / YEAR — FREE 2026 CALCULATOR", font=font(32, True), fill="#FFFFFF", anchor="mm")

    img.save(OUT / "yt-thumb-2-mailchimp-pricing.png", "PNG")


if __name__ == "__main__":
    make_pin_1_stack_saver()
    make_pin_2_email_pricing()
    make_pin_3_zapier_vs_make()
    make_yt_thumb_1()
    make_yt_thumb_2()
    for p in sorted(OUT.glob("*.png")):
        print(f"GENERATED: {p.name} ({p.stat().st_size:,} bytes)")
