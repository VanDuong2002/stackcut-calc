export interface RedditLaunchPost {
  subreddit: string;
  title: string;
  body: string;
  targetUrl: string;
}

export interface YouTubeVideoScript {
  title: string;
  targetKeyword: string;
  durationLabel: string;
  hookAndOutline: string;
  description: string;
  pinnedComment: string;
}

export interface PinterestPinIdea {
  boardName: string;
  title: string;
  description: string;
  targetUrl: string;
  visualBrief: string;
}

export interface LaunchKitBundle {
  baseUrl: string;
  redditPosts: RedditLaunchPost[];
  youtubeScripts: YouTubeVideoScript[];
  pinterestPins: PinterestPinIdea[];
}

export function generateLaunchKit(rawBaseUrl: string): LaunchKitBundle {
  const baseUrl = rawBaseUrl.trim().replace(/\/+$/, "") || "https://stackcut-calc.vercel.app";

  const stackUrl = `${baseUrl}/calculators/stack-saver`;
  const emailUrl = `${baseUrl}/calculators/email-pricing`;
  const aiUrl = `${baseUrl}/calculators/ai-automation`;
  const cfCompareUrl = `${baseUrl}/compare/clickfunnels-vs-systeme`;
  const zapCompareUrl = `${baseUrl}/compare/zapier-vs-make`;

  return {
    baseUrl,
    redditPosts: [
      {
        subreddit: "r/SideProject",
        title: "I built a free, no-signup calculator to expose how much creators overpay for stacked SaaS bills (ClickFunnels + Mailchimp + Teachable + Zapier)",
        targetUrl: stackUrl,
        body: `Hey everyone — I kept seeing solo creators and indie founders paying $200–$400/month across 4 separate subscriptions (funnel builder + email marketing + course hosting + Zapier) before even making consistent revenue.\n\nSo I built a lightweight, 100% free interactive calculator (no email gate, no login) using verified 2027 pricing tiers:\n👉 ${stackUrl}\n\nYou pick your current tools + subscriber count, toggle monthly/annual billing, and it instantly breaks down your 1-year and 3-year software spend vs. consolidating into a lean stack — plus generates a shareable URL for your breakdown.\n\nAlso added a dedicated 500–50,000 subscriber Email Pricing Comparator (${emailUrl}) and a Zapier vs Make.com Operations Cost Calculator (${aiUrl}).\n\nWould love brutal feedback on any 2027 pricing tier I should update or other tools I should add next!`,
      },
      {
        subreddit: "r/EmailMarketing",
        title: "Made a free interactive 2027 Email Pricing Calculator (500 to 50,000 contacts) comparing Mailchimp, Kit, Brevo, GetResponse & Systeme.io",
        targetUrl: emailUrl,
        body: `Every time someone asks "what's the cheapest email platform for 5k or 10k subscribers?", pricing pages hide the real tier jumps behind sliders and annual-only toggles.\n\nI put together a clean, free side-by-side slider calculator so you can compare exact monthly & annual costs from 500 to 50,000 contacts in 5 seconds (no login needed):\n👉 ${emailUrl}\n\nNote: Includes a toggle for whether you need full visual automations (e.g. Kit's free tier covers up to 10k basic newsletter subs, while Systeme.io is free up to 2k with funnels/automations).\n\nLet me know if you spot any tier updates I should refine!`,
      },
      {
        subreddit: "r/nocode",
        title: "Free Zapier vs Make.com + ElevenLabs monthly cost calculator (for 1k to 50k ops/month)",
        targetUrl: zapCompareUrl,
        body: `If you're building AI or no-code content workflows, it's easy to get blindsided when Zapier jumps to $189+/mo at 10,000 tasks.\n\nI built a quick free calculator that compares Zapier vs Make.com side-by-side from 1,000 to 50,000 monthly operations (plus ElevenLabs voice minute tiers for AI audio pipelines):\n👉 ${zapCompareUrl}\n\nNo signup wall — curious what operation volume made you switch (or stay on Zapier)?`,
      },
    ],
    youtubeScripts: [
      {
        title: "ClickFunnels vs Systeme.io Real Cost in 2027 (Stop Overpaying $1,000+/Year)",
        targetKeyword: "clickfunnels vs systeme.io pricing 2027",
        durationLabel: "3–4 min (Long-Form 16:9 — clickable links!)",
        hookAndOutline: `0:00–0:20 [HOOK — Screen record StackCut calculator open]: "If you're paying $97 to $297 a month for ClickFunnels or Kajabi plus Mailchimp, watch what happens when we plug 5,000 subscribers into this free 2027 SaaS bill calculator..."\n0:20–1:30 [LIVE DEMO]: Select ClickFunnels Launch + Mailchimp Standard + Teachable on screen. Show the $256/mo ($3,072/yr) total, then show Systeme.io Startup ($17/mo) side-by-side.\n1:30–2:30 [HONEST COMPARISON]: Show what ClickFunnels still does well (agency multi-workspaces) vs where Systeme.io wins (0% fees, unlimited email sends, $0 free tier up to 2,000 contacts).\n2:30–3:15 [REAL SYSTEME.IO SCREEN WALKTHROUGH]: Open your real free Systeme.io dashboard and show funnels + email campaigns + courses in 45 seconds.\n3:15–3:45 [CTA]: "Test your exact subscriber count with the free calculator linked right below — and if you want to test Systeme.io free up to 2,000 contacts, that direct link is also in the description and pinned comment."`,
        description: `Calculate your exact annual software savings (free, no signup):\n👉 ${cfCompareUrl}\n\nTry Systeme.io Free (up to 2,000 contacts, 0% transaction fees):\n👉 ${baseUrl}/go/systeme\n\nFull Creator Stack Cost Calculator:\n👉 ${stackUrl}\n\n--- Timestamps ---\n0:00 Real Cost Breakdown (2027)\n0:20 Live Calculator Comparison\n1:30 Who Should Switch vs Stay\n2:30 Inside Systeme.io Dashboard\n\nDisclosure: Some links above are affiliate links — if you upgrade through them, I may earn a commission at no extra cost to you.`,
        pinnedComment: `🧮 Test your own subscriber & tool stack cost here (free, no login): ${cfCompareUrl}\n✅ Try Systeme.io Forever Free (2,000 contacts): ${baseUrl}/go/systeme`,
      },
      {
        title: "Mailchimp Pricing in 2027 Is Wild — Real Cost for 1K, 5K & 10K Subscribers",
        targetKeyword: "mailchimp pricing calculator 2027",
        durationLabel: "3–5 min (Long-Form 16:9 — clickable links!)",
        hookAndOutline: `0:00–0:20 [HOOK]: "Mailchimp looks cheap at $13/month — until you cross 2,500 or 5,000 contacts. Let's slide through the real 2027 numbers."\n0:20–2:00 [LIVE SLIDER DEMO]: Open ${emailUrl} on screen. Slide slowly through 1,000 → 2,500 → 5,000 → 10,000 → 25,000 subscribers and highlight the exact jumps vs Systeme.io, Brevo, and Kit.\n2:00–3:15 [DECISION MATRIX]: Explain clearly: Choose Kit if you're a pure newsletter creator (10k free tier), Brevo if you send transactional/CRM emails, Systeme.io if you also need funnels & courses for $0–$17/mo.\n3:15–3:45 [CTA]: Point to the free interactive calculator in the description & pinned comment.`,
        description: `Compare your exact subscriber tier live (500 to 50,000 contacts — free tool):\n👉 ${emailUrl}\n\nTop alternatives shown in this video:\n• Systeme.io (Free up to 2,000 contacts + funnels): ${baseUrl}/go/systeme\n• Kit / ConvertKit (Free up to 10,000 basic newsletter subs): ${baseUrl}/go/kit\n• Brevo (Volume-based email & CRM): ${baseUrl}/go/brevo\n\nDisclosure: Some links are affiliate links that support this channel at no extra cost to you.`,
        pinnedComment: `📊 Slide to your exact email list size on our free 2027 Email Pricing Calculator: ${emailUrl}`,
      },
      {
        title: "Zapier vs Make.com Real Cost at 10,000 Tasks/Month (2027 Breakdown)",
        targetKeyword: "zapier vs make pricing 2027",
        durationLabel: "3–4 min (Long-Form 16:9 — clickable links!)",
        hookAndOutline: `0:00–0:20 [HOOK]: "Zapier charges $189/month for 10,000 tasks. Make.com charges $16. Here's the real math — including the hidden polling catch nobody mentions."\n0:20–1:45 [LIVE CALCULATOR DEMO]: Open ${aiUrl} and drag from 1,000 → 10,000 → 40,000 ops/mo, showing annual savings ($2,076/yr at 10k ops).\n1:45–3:00 [REAL SCENARIO + POLLING NUANCE]: Explain Make's polling ops honestly so viewers trust you 100%, and show why Make still wins by 65%–80%.\n3:00–3:30 [CTA]: Link to calculator + Make.com free tier (1,000 ops/mo) below.`,
        description: `Run your own Zapier vs Make.com numbers (free calculator):\n👉 ${zapCompareUrl}\n\nStart free on Make.com (1,000 ops/mo free):\n👉 ${baseUrl}/go/make\n\nAI Voice & Automation Cost Estimator (ElevenLabs + Make):\n👉 ${aiUrl}\n\nDisclosure: Links above may be affiliate links at no extra cost to you.`,
        pinnedComment: `⚡ Compare your exact monthly Zapier vs Make bill here: ${zapCompareUrl} | Try Make free: ${baseUrl}/go/make`,
      },
    ],
    pinterestPins: [
      {
        boardName: "Online Business Tools & Cost Savings",
        title: "Free 2027 Creator Stack Cost Calculator — Stop Overpaying $2,000/Yr",
        description:
          "Paying separately for funnels, email marketing, and course hosting? Use this free interactive 2027 SaaS Cost Calculator to compare ClickFunnels, Kajabi, Mailchimp & Teachable against lean all-in-one alternatives in 10 seconds. No signup required! #onlinebusinesstools #creatorbusiness #solopreneur #emailmarketing #sidehustle2027",
        targetUrl: stackUrl,
        visualBrief:
          "Clean white-and-emerald UI screenshot mockup of the calculator showing '$2,244/yr Saved' badge + bold title 'FREE SAAS COST CALCULATOR (2027)'.",
      },
      {
        boardName: "Email Marketing Tips for Creators",
        title: "2027 Email Marketing Pricing Chart: 1K to 50K Subscribers Compared",
        description:
          "Compare exact monthly and annual prices for Mailchimp, Kit (ConvertKit), Brevo, GetResponse, and Systeme.io with our free interactive slider. See which email platform saves you the most as your list grows! #emailmarketing #newslettergrowth #bloggingtips #convertkit #mailchimp",
        targetUrl: emailUrl,
        visualBrief:
          "Clean minimalist comparison bar chart comparing 5,000 subscribers: Systeme $17 vs Brevo $39 vs Kit $79 vs Mailchimp $100.",
      },
      {
        boardName: "No-Code & AI Automation Workflows",
        title: "Zapier vs Make.com Real Cost Calculator (Save Up to 80% on Automation)",
        description:
          "Building AI or no-code workflows? Plug your monthly task volume into this free 2027 calculator to see exact Zapier vs Make.com pricing + ElevenLabs voice costs. #nocode #automation #aitools #solopreneur #productivitytools",
        targetUrl: zapCompareUrl,
        visualBrief:
          "Side-by-side comparison graphic: '10,000 Tasks/Month: Zapier $189/mo vs Make.com $16/mo — Try Free Calculator'.",
      },
    ],
  };
}
