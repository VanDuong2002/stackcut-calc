import type { StackInput } from "./pricing-engine";

export interface ComparisonSpec {
  slug: string;
  title: string;
  headline: string;
  subtitle: string;
  competitorName: string;
  winnerName: string;
  winnerPartnerId: string;
  mode: "stack" | "email" | "automation";
  presetStack?: StackInput;
  presetSubscribers?: number;
  presetOps?: number;
  quickVerdict: string;
  switchReasons: string[];
  stayReasons: string[];
  faqs: Array<{ q: string; a: string }>;
}

export const COMPARISONS: ComparisonSpec[] = [
  {
    slug: "clickfunnels-vs-systeme",
    title: "ClickFunnels vs Systeme.io Real Cost Calculator (2026)",
    headline: "ClickFunnels vs. Systeme.io: How Much Are You Overpaying?",
    subtitle:
      "Compare ClickFunnels Launch/Scale ($97–$297/mo) against Systeme.io ($0–$97/mo) with exact 2026 contact and funnel limits.",
    competitorName: "ClickFunnels",
    winnerName: "Systeme.io",
    winnerPartnerId: "systeme",
    mode: "stack",
    presetStack: {
      funnelTool: "clickfunnels-launch",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 2,
      billing: "monthly",
    },
    quickVerdict:
      "At 5,000 contacts and 2 courses, ClickFunnels Launch costs $97/mo ($1,164/yr) while Systeme.io Startup covers the exact same workflow for $17/mo ($204/yr) — saving $960/year with unlimited email sends.",
    switchReasons: [
      "You want sales funnels, email automation, checkout pages, and courses in one bill under $20–$47/mo.",
      "You have under 2,000 contacts and want a $0 Forever Free tier instead of paying $97/mo on day one.",
      "You sell digital products or courses and want 0% platform transaction fees.",
    ],
    stayReasons: [
      "You run a large agency managing 10+ separate client workspaces with deep legacy ClickFunnels templates.",
      "Your team already depends on custom ClickFunnels 2.0 native store themes and does not mind paying $197–$297/mo.",
    ],
    faqs: [
      {
        q: "Does Systeme.io really cost $0 to start?",
        a: "Yes. Systeme.io's Free plan includes up to 2,000 contacts, unlimited email sends, 3 sales funnels, 1 course, and 1 custom domain with no credit card required.",
      },
      {
        q: "Can I migrate my ClickFunnels pages without rebuilding everything?",
        a: "Systeme.io offers free hands-on migration if you choose an annual plan, or you can rebuild standard opt-in and checkout funnels in under an hour using their drag-and-drop editor.",
      },
    ],
  },
  {
    slug: "kajabi-vs-systeme",
    title: "Kajabi vs Systeme.io Pricing Calculator (2026)",
    headline: "Kajabi vs. Systeme.io: The Real Annual Cost Breakdown",
    subtitle:
      "Kajabi starts at $179/mo ($2,148/yr) for just 3 products and 2,500 contacts. Calculate your exact 1-year and 3-year savings below.",
    competitorName: "Kajabi",
    winnerName: "Systeme.io",
    winnerPartnerId: "systeme",
    mode: "stack",
    presetStack: {
      funnelTool: "kajabi-basic",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 2500,
      coursesCount: 3,
      billing: "monthly",
    },
    quickVerdict:
      "For a solo coach with 2,500 contacts and 3 courses, Kajabi Basic runs $179/mo ($2,148/yr) vs. Systeme.io Startup at $17/mo ($204/yr) — a $1,944/year saving ($5,832 over 3 years).",
    switchReasons: [
      "Kajabi's $179–$249/mo subscription eats too much of your monthly margin before you make a sale.",
      "You hit Kajabi's 3-product or 2,500-contact ceiling on Basic and don't want to jump to $249/mo Growth.",
      "You need built-in affiliate management and unlimited emails without paying $249/mo.",
    ],
    stayReasons: [
      "You specifically want Kajabi's branded native mobile app for students and already earn $10k+/month from courses.",
      "You love Kajabi's built-in podcast hosting and coaching session scheduler and prefer not to move.",
    ],
    faqs: [
      {
        q: "Does Systeme.io charge transaction fees on course sales?",
        a: "No — like Kajabi, Systeme.io charges 0% platform transaction fees; you only pay standard Stripe or PayPal processing fees.",
      },
      {
        q: "How many courses can I host on Systeme.io Startup?",
        a: "Systeme.io Startup ($17/mo) includes up to 5 courses and 5,000 contacts, compared to Kajabi Basic's 3 products and 2,500 contacts at $179/mo.",
      },
    ],
  },
  {
    slug: "mailchimp-vs-systeme",
    title: "Mailchimp vs Systeme.io Pricing Calculator (2026)",
    headline: "Mailchimp vs. Systeme.io: Exact Cost from 500 to 50,000 Contacts",
    subtitle:
      "Mailchimp scales sharply as your list grows — and charges for unsubscribed contacts. Slide to your exact list size to see the real difference.",
    competitorName: "Mailchimp",
    winnerName: "Systeme.io",
    winnerPartnerId: "systeme",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 contacts, Mailchimp Standard costs $100/mo ($1,200/yr) for email alone. Systeme.io Startup costs $17/mo ($204/yr) with unlimited sends plus funnels and courses included.",
    switchReasons: [
      "Your Mailchimp bill jumped past $60–$135/mo even though you only send a few campaigns per month.",
      "You're paying separately for landing pages or courses on top of Mailchimp.",
      "You want unlimited email sends without strict 10x/12x monthly send caps.",
    ],
    stayReasons: [
      "You run a Shopify e-commerce store that relies heavily on Mailchimp's deep product-recommendation blocks and retail analytics.",
      "Your marketing team requires multi-seat enterprise approval workflows inside Mailchimp.",
    ],
    faqs: [
      {
        q: "Why did my Mailchimp bill jump so fast?",
        a: "Mailchimp counts every contact across audiences (including unsubscribed contacts if not archived) and automatically bills overage blocks when you cross tier limits.",
      },
      {
        q: "Can I import my Mailchimp CSV into Systeme.io?",
        a: "Yes. Export your active subscribers as a CSV from Mailchimp and upload directly into Systeme.io with custom tags preserved.",
      },
    ],
  },
  {
    slug: "zapier-vs-make",
    title: "Zapier vs Make.com Real Monthly Cost Calculator (2026)",
    headline: "Zapier vs. Make.com: How Much Does Automation Actually Cost?",
    subtitle:
      "Zapier charges per task and jumps past $189/mo at 10,000 tasks. Make.com delivers 10,000 operations for $16/mo — test your volume below.",
    competitorName: "Zapier",
    winnerName: "Make.com",
    winnerPartnerId: "make",
    mode: "automation",
    presetOps: 10000,
    quickVerdict:
      "At 10,000 monthly tasks/operations, Zapier Pro runs $189/mo ($2,268/yr) vs. Make.com Core at $16/mo ($192/yr) — saving over $2,000/year with visual branching scenarios.",
    switchReasons: [
      "You run multi-step workflows (webhooks, AI prompts, Google Sheets, CRM syncs) that burn through Zapier's task quota fast.",
      "You want visual routers, iterators, and error handlers without paying for Zapier Team.",
      "You want to slash monthly automation bills by 70%–85%.",
    ],
    stayReasons: [
      "You only run 2–3 tiny linear Zaps under 500 tasks/month and value Zapier's ultra-simple setup over savings.",
      "You rely on a niche legacy app integration that exists exclusively in Zapier's directory.",
    ],
    faqs: [
      {
        q: "Is 1 Make.com operation the same as 1 Zapier task?",
        a: "Roughly similar, though Make counts trigger polling checks as operations whereas Zapier does not. Even accounting for 2x polling overhead, Make is still 60%–80% cheaper at 10,000+ monthly actions.",
      },
      {
        q: "Is Make.com hard to learn if I already know Zapier?",
        a: "If you understand triggers and actions in Zapier, Make's visual drag-and-drop canvas takes about 30 minutes to learn and gives you far more control over JSON and AI API calls.",
      },
    ],
  },
  {
    slug: "kit-vs-mailchimp",
    title: "Kit (ConvertKit) vs Mailchimp Pricing Calculator (2026)",
    headline: "Kit (ConvertKit) vs. Mailchimp: Which Email Platform Wins for Creators?",
    subtitle:
      "Compare Kit's creator-first Newsletter & Creator tiers against Mailchimp Standard across 500 to 50,000 subscribers.",
    competitorName: "Mailchimp",
    winnerName: "Kit (ConvertKit)",
    winnerPartnerId: "kit",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "For creators and newsletter writers, Kit beats Mailchimp on both price ($79/mo vs $100/mo at 5,000 subs) and creator monetization tools — plus offers a generous 10,000-subscriber free Newsletter tier.",
    switchReasons: [
      "You write a newsletter, sell digital downloads, or want the Creator Network for organic cross-promotions.",
      "You want unlimited email sends and tag-based segmentation instead of Mailchimp's clunky separate audiences.",
      "You want a generous free tier up to 10,000 subscribers while validating your newsletter.",
    ],
    stayReasons: [
      "You want heavy drag-and-drop graphic e-commerce newsletters with complex multi-column HTML layouts.",
      "If you also need sales funnels and course hosting included at the lowest possible price, Systeme.io ($17/mo at 5k) is cheaper than both.",
    ],
    faqs: [
      {
        q: "Does Kit really include 10,000 subscribers for free?",
        a: "Yes — Kit's Newsletter Free plan supports up to 10,000 subscribers with unlimited broadcasts, 1 basic visual automation, and 1 email sequence (Kit branding applies).",
      },
      {
        q: "When should I upgrade to Kit Creator?",
        a: "Upgrade to Kit Creator ($39/mo at 1k subs, $79/mo at 5k) once you need unlimited visual automations, multi-step sequences, and free migration.",
      },
    ],
  },
];

export function getComparisonBySlug(slug: string): ComparisonSpec | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}
