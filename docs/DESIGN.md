# StackCut — Free Creator, Email & AI Stack Cost Calculators (Design Spec)

**Date:** 2026-12-03
**Project Folder:** `d:\Anti_\stackcut-calc`
**Model:** Utility-First Free Interactive SaaS Pricing Calculators + High-Commission Recurring Affiliate (30%–60%)

## 1. Strategic Why
Instead of competing in low-margin (3% / $0.60 per sale) physical Amazon products without hands-on footage, StackCut targets high-intent creators, coaches, freelancers, and small businesses actively evaluating or overpaying for monthly SaaS tools ($50–$500/mo).

- **30x–100x better unit economics:** 1 recurring Systeme.io referral ($17–$97/mo × 60% lifetime) equals 300+ Amazon $20 home sales, with a lifetime cookie and instant beginner approval.
- **Pull distribution instead of push spam:** Free, zero-signup interactive calculators solve real math headaches and are welcome on Reddit, IndieHackers, Facebook Groups, Pinterest visual search, and YouTube long-form search tutorials (where links in description & pinned comment are directly clickable).
- **100% authentic execution from Vietnam:** Every promoted tool is software that can be screen-recorded and demonstrated genuinely on a PC.

## 2. Core Public Tools & Pages
1. **Home (`/`) + Stack Cost Saver (`/calculators/stack-saver`):** Select your current funnel, email, course, and automation tools + subscriber count → instantly computes monthly bill, annual waste vs. consolidated Systeme.io stack, 3-year savings, visual bar chart, shareable URL report, and contextual affiliate CTA.
2. **Email Marketing Pricing Calculator (`/calculators/email-pricing`):** Live 500–50,000 subscriber slider comparing 2026 monthly & annual pricing across Systeme.io, Brevo, Kit (ConvertKit), Mailchimp Standard, and GetResponse.
3. **AI Voice & Automation Cost Calculator (`/calculators/ai-automation`):** Compare ElevenLabs credit plans by monthly audio minutes + Zapier vs. Make.com real cost across 500–50,000 monthly operations.
4. **High-Intent Head-to-Head Comparison Pages (`/compare/[slug]`):**
   - `clickfunnels-vs-systeme`
   - `kajabi-vs-systeme`
   - `mailchimp-vs-systeme`
   - `zapier-vs-make`
   - `kit-vs-mailchimp`
   Each page embeds a live pre-configured interactive calculator, honest "Who should stay vs. switch" breakdown, and structured FAQ JSON-LD.
5. **Trust & Compliance (`/methodology`, `/disclosure`, `/privacy`, `/go/[partner]`, `sitemap.xml`, `robots.txt`):** Transparent FTC affiliate disclosure, verified December 2026 pricing tiers, clean outbound tracking redirect (`/go/[partner]`) with GA4 event hooks.

## 3. Local Vietnamese Admin & Launch Kit (`/admin`, dev-only 404 in production)
- **Tab 1 — Affiliate & GA4 Settings:** Paste personal affiliate URLs (`Systeme.io ?sa=...`, PartnerStack links for Kit/ElevenLabs/Brevo, Make.com, Hostinger) and GA4 Measurement ID.
- **Tab 2 — Conversion-Ready Launch Kit:** Ready-to-use non-spammy distribution templates (Reddit utility launches, 3 YouTube long-form screen-demo scripts with clickable descriptions, Pinterest calculator Pin copy) auto-populated with the live Vercel URL.
