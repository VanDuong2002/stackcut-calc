import type { StackInput } from "./pricing-engine";

export type ComparisonCategory = "Funnels & All-in-One" | "Courses & Communities" | "Email Marketing" | "Automation & AI";

export interface ComparisonSpec {
  slug: string;
  category: ComparisonCategory;
  title: string;
  headline: string;
  subtitle: string;
  competitorName: string;
  competitorMonthlyUsd: number;
  winnerName: string;
  winnerMonthlyUsd: number;
  winnerPartnerId: string;
  benchmarkLabel: string;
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
    category: "Funnels & All-in-One",
    title: "ClickFunnels vs Systeme.io Real Cost Calculator (2027)",
    headline: "ClickFunnels vs. Systeme.io: How Much Are You Overpaying in 2027?",
    subtitle:
      "Compare ClickFunnels Launch/Scale ($97–$297/mo) against Systeme.io ($0–$97/mo) with exact 2027 contact and funnel limits.",
    competitorName: "ClickFunnels",
    competitorMonthlyUsd: 97,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 contacts · 2 courses · sales funnels",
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
      "At 5,000 contacts and 2 courses, ClickFunnels Launch costs $97/mo ($1,164/yr) while Systeme.io Startup covers the exact same workflow for $17/mo ($204/yr) — saving $960/year ($2,880 over 3 years) with unlimited email sends.",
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
        q: "Does Systeme.io really cost $0 to start in 2027?",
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
    category: "Courses & Communities",
    title: "Kajabi vs Systeme.io Pricing Calculator (2027)",
    headline: "Kajabi vs. Systeme.io: The Real 2027 Annual Cost Breakdown",
    subtitle:
      "Kajabi starts at $179/mo ($2,148/yr) for just 3 products and 2,500 contacts. Calculate your exact 1-year and 3-year savings below.",
    competitorName: "Kajabi",
    competitorMonthlyUsd: 179,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "2,500 contacts · 3 digital products",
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
    category: "Email Marketing",
    title: "Mailchimp vs Systeme.io Pricing Calculator (2027)",
    headline: "Mailchimp vs. Systeme.io: Exact Cost from 500 to 50,000 Contacts (2027)",
    subtitle:
      "Mailchimp scales sharply as your list grows — and charges for unsubscribed contacts. Slide to your exact list size to see the real difference.",
    competitorName: "Mailchimp",
    competitorMonthlyUsd: 100,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 email subscribers · Standard tier",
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
    slug: "teachable-vs-systeme",
    category: "Courses & Communities",
    title: "Teachable vs Systeme.io Real Cost Calculator (2027)",
    headline: "Teachable vs. Systeme.io: True Course Creator Cost Breakdown (2027)",
    subtitle:
      "Teachable Builder ($59/mo) lacks full email marketing and funnels — forcing creators to pay $159+/mo when stacked with Mailchimp. Compare real 2027 math.",
    competitorName: "Teachable + Mailchimp",
    competitorMonthlyUsd: 159,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 subscribers · 2–5 online courses",
    mode: "stack",
    presetStack: {
      funnelTool: "none",
      emailTool: "mailchimp-standard",
      courseTool: "teachable-builder",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 2,
      billing: "monthly",
    },
    quickVerdict:
      "Pairing Teachable Builder ($59/mo) with Mailchimp Standard for 5,000 contacts ($100/mo) costs $159/mo ($1,908/yr). Systeme.io Startup bundles 5 courses, checkout funnels, and unlimited email sends for $17/mo ($204/yr) — saving $1,704/year.",
    switchReasons: [
      "You want course hosting, upsell funnels, and full email sequences in a single $0–$17/mo tool.",
      "You are tired of paying extra transaction fees or juggling Zapier bridges between Teachable and your email tool.",
      "You want to launch your first course on a $0/mo Forever Free plan with 0% platform fees.",
    ],
    stayReasons: [
      "You specifically rely on Teachable's built-in US/EU sales tax & VAT remittance (BackOffice).",
      "You already have a large catalog of graded quizzes and certificates embedded inside Teachable.",
    ],
    faqs: [
      {
        q: "Does Systeme.io host video lessons directly without Vimeo?",
        a: "Yes. Systeme.io includes built-in unlimited video hosting for course lessons on every plan, including the $0 Free plan.",
      },
      {
        q: "Does Systeme.io charge a percentage fee on course sales?",
        a: "No, Systeme.io charges 0% transaction fees across all tiers — you only pay standard Stripe or PayPal fees.",
      },
    ],
  },
  {
    slug: "activecampaign-vs-systeme",
    category: "Email Marketing",
    title: "ActiveCampaign vs Systeme.io Pricing Calculator (2027)",
    headline: "ActiveCampaign vs. Systeme.io: 5,000-Contact Cost Audit (2027)",
    subtitle:
      "ActiveCampaign Plus jumps to $149/mo at 5,000 contacts — and still requires separate funnel and course tools. See your 1-year and 3-year savings.",
    competitorName: "ActiveCampaign Plus",
    competitorMonthlyUsd: 149,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 contacts · automated email workflows",
    mode: "stack",
    presetStack: {
      funnelTool: "none",
      emailTool: "activecampaign-plus",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 1,
      billing: "monthly",
    },
    quickVerdict:
      "At 5,000 contacts, ActiveCampaign Plus costs $149/mo ($1,788/yr) for email and CRM alone. Systeme.io Startup delivers tag-based visual email workflows, funnels, and courses for $17/mo ($204/yr) — saving $1,584/year.",
    switchReasons: [
      "You mainly run welcome sequences, launch campaigns, and buyer tags rather than complex B2B sales pipelines.",
      "Your ActiveCampaign bill crossed $100–$229/mo and you also pay separately for landing pages.",
      "You want predictable pricing with unlimited monthly email sends.",
    ],
    stayReasons: [
      "You manage a multi-rep B2B sales team needing lead scoring, deal pipelines, and deep Salesforce/CRM sync.",
      "You rely on ActiveCampaign's predictive sending and multi-branch conditional attribution reports.",
    ],
    faqs: [
      {
        q: "Does Systeme.io support tag-based email automation like ActiveCampaign?",
        a: "Yes. Systeme.io includes visual automation workflows with triggers, tags, delays, and if/else splits for onboarding, cart abandonment, and course enrollment.",
      },
      {
        q: "How much can I save moving 5,000 contacts from ActiveCampaign to Systeme.io?",
        a: "Moving from ActiveCampaign Plus ($149/mo) to Systeme.io Startup ($17/mo) saves $132/month — or $1,584 every year.",
      },
    ],
  },
  {
    slug: "skool-vs-systeme",
    category: "Courses & Communities",
    title: "Skool vs Systeme.io Real Cost Calculator (2027)",
    headline: "Skool ($99/mo) vs. Systeme.io ($0–$17/mo): Real 3-Year Cost Math (2027)",
    subtitle:
      "Skool charges $99/mo per community — without email marketing or custom sales funnels. Compare the true 3-year cost of running a paid community + courses.",
    competitorName: "Skool Standard",
    competitorMonthlyUsd: 99,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "1 paid community + courses + email list",
    mode: "stack",
    presetStack: {
      funnelTool: "none",
      emailTool: "none",
      courseTool: "skool-standard",
      automationTool: "none",
      subscribers: 2500,
      coursesCount: 2,
      billing: "monthly",
    },
    quickVerdict:
      "Skool costs $99/mo ($1,188/yr, or $3,564 over 3 years) per group and still requires a separate email platform for newsletters and funnels. Systeme.io includes communities, courses, funnels, and email for $0–$17/mo — saving $984 to $1,188/year.",
    switchReasons: [
      "You are still validating your offer and don't want a $99/mo fixed bill from day one.",
      "You need real email automation, upsell checkouts, and custom-domain landing pages alongside your community.",
      "You want to run multiple courses or communities without paying $99/mo per separate group.",
    ],
    stayReasons: [
      "Your entire business model depends on Skool's gamified leaderboard, native mobile app, and organic Skool Discovery marketplace.",
      "You already have 50+ paying monthly members where $99/mo is negligible.",
    ],
    faqs: [
      {
        q: "Does Systeme.io have a built-in community feature?",
        a: "Yes. Systeme.io includes native communities with posts, topics, comments, and member access tied directly to your checkout funnels and courses.",
      },
      {
        q: "Does Skool include email marketing broadcasts?",
        a: "Skool only offers basic group broadcast emails to members — it does not include lead-capture funnels, tag sequences, or newsletter marketing for non-members.",
      },
    ],
  },
  {
    slug: "zapier-vs-make",
    category: "Automation & AI",
    title: "Zapier vs Make.com Real Monthly Cost Calculator (2027)",
    headline: "Zapier vs. Make.com: How Much Does Automation Actually Cost in 2027?",
    subtitle:
      "Zapier charges per task and jumps past $189/mo at 10,000 tasks. Make.com delivers 10,000 operations for $16/mo — test your exact volume below.",
    competitorName: "Zapier Pro (10k)",
    competitorMonthlyUsd: 189,
    winnerName: "Make.com",
    winnerMonthlyUsd: 16,
    winnerPartnerId: "make",
    benchmarkLabel: "10,000 monthly automation tasks / ops",
    mode: "automation",
    presetOps: 10000,
    quickVerdict:
      "At 10,000 monthly tasks/operations, Zapier Pro runs $189/mo ($2,268/yr) vs. Make.com Core at $16/mo ($192/yr) — saving over $2,076/year with visual branching scenarios.",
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
    category: "Email Marketing",
    title: "Kit (ConvertKit) vs Mailchimp Pricing Calculator (2027)",
    headline: "Kit (ConvertKit) vs. Mailchimp vs. Systeme.io: 2027 Creator Pricing",
    subtitle:
      "Compare Kit's creator-first Newsletter & Creator tiers against Mailchimp Standard and Systeme.io across 500 to 50,000 subscribers.",
    competitorName: "Mailchimp Standard",
    competitorMonthlyUsd: 100,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 creator subscribers · automations enabled",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 subscribers, Mailchimp Standard runs $100/mo and Kit Creator runs $79/mo — while Systeme.io Startup covers 5,000 contacts plus funnels and courses for $17/mo ($996/yr saved vs Mailchimp).",
    switchReasons: [
      "You want unlimited email sends, sales funnels, and course delivery without paying $79–$100/mo just for email.",
      "You want tag-based segmentation instead of Mailchimp's clunky separate audiences.",
      "You want a generous free tier (Systeme.io up to 2,000 contacts with funnels, or Kit up to 10,000 basic newsletter subs).",
    ],
    stayReasons: [
      "You want Kit's Creator Network cross-promotions and paid newsletter recommendations.",
      "You run a heavy Shopify e-commerce store needing Mailchimp's native retail blocks.",
    ],
    faqs: [
      {
        q: "Does Kit really include 10,000 subscribers for free?",
        a: "Yes — Kit's Newsletter Free plan supports up to 10,000 subscribers with unlimited broadcasts, 1 basic visual automation, and 1 email sequence (Kit branding applies).",
      },
      {
        q: "When is Systeme.io better than Kit?",
        a: "Once you need multi-step automations, sales funnels, or courses at 5,000 subscribers, Systeme.io Startup costs $17/mo vs Kit Creator at $79/mo — saving $744/year.",
      },
    ],
  },
  {
    slug: "brevo-vs-mailchimp",
    category: "Email Marketing",
    title: "Brevo vs Mailchimp vs Systeme.io Pricing Calculator (2027)",
    headline: "Brevo vs. Mailchimp vs. Systeme.io: Real Cost at 5K & 10K Contacts (2027)",
    subtitle:
      "Brevo prices by email volume, Mailchimp charges per stored contact, and Systeme.io offers unlimited sends with flat contact tiers. Compare live below.",
    competitorName: "Mailchimp Standard",
    competitorMonthlyUsd: 100,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 subscribers · weekly campaigns",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 contacts, Mailchimp Standard costs $100/mo, Brevo Standard costs ~$39/mo (volume-capped), and Systeme.io Startup costs $17/mo with unlimited email sends plus funnels and courses.",
    switchReasons: [
      "You send frequent broadcasts or daily sequences where Brevo's email-volume caps force upgrades.",
      "You want funnels, landing pages, and digital product checkouts included with your email list.",
      "You want to cut a $100–$135/mo Mailchimp bill by 65%–83% immediately.",
    ],
    stayReasons: [
      "You have 50,000+ cold contacts and only email them once a month (Brevo's volume pricing shines there).",
      "You need transactional SMTP emails, SMS, and WhatsApp campaigns from a single European provider (Brevo).",
    ],
    faqs: [
      {
        q: "Is Brevo cheaper than Mailchimp at 10,000 contacts?",
        a: "Yes, Brevo is typically 40%–55% cheaper than Mailchimp if you send under 20,000–40,000 emails/month, though Systeme.io ($47/mo at 10k contacts) includes unlimited sends plus funnels.",
      },
      {
        q: "Does Systeme.io charge per email sent?",
        a: "No. Every Systeme.io plan — including Free ($0/mo) and Startup ($17/mo) — includes unlimited email sends.",
      },
    ],
  },
  {
    slug: "getresponse-vs-systeme",
    category: "Email Marketing",
    title: "GetResponse vs Systeme.io Pricing Calculator (2027)",
    headline: "GetResponse vs. Systeme.io: Real Cost at 5,000 Subscribers (2027)",
    subtitle:
      "GetResponse Starter jumps to $54/mo at 5,000 contacts — and locks webinars and courses behind higher tiers. Compare exact 2027 pricing below.",
    competitorName: "GetResponse Starter",
    competitorMonthlyUsd: 54,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 subscribers · email + funnels",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 subscribers, GetResponse Starter runs $54/mo ($648/yr) for basic autoresponders while Systeme.io Startup costs $17/mo ($204/yr) with funnels, courses, and affiliate management included — saving $444/year.",
    switchReasons: [
      "You want sales funnels, digital checkout pages, and courses without upgrading to GetResponse's Creator tier.",
      "You want a $0 Forever Free tier up to 2,000 contacts instead of a 30-day trial.",
      "You want predictable pricing as your list grows from 1,000 to 10,000 subscribers.",
    ],
    stayReasons: [
      "You actively host live interactive webinars inside GetResponse and love their built-in webinar room.",
      "You run an e-commerce store using GetResponse's Shopify/Magento cart recovery and web push notifications.",
    ],
    faqs: [
      {
        q: "Does GetResponse have a free plan for 2,000 contacts?",
        a: "No — GetResponse limits its free tier to 500 contacts and removes autoresponders after the 30-day trial, whereas Systeme.io gives 2,000 contacts and automations free.",
      },
      {
        q: "Can Systeme.io replace GetResponse's conversion funnels?",
        a: "Yes. Systeme.io's drag-and-drop funnel builder includes opt-in pages, upsells, downsells, order bumps, and Stripe/PayPal checkouts on every tier.",
      },
    ],
  },
  {
    slug: "leadpages-vs-systeme",
    category: "Funnels & All-in-One",
    title: "Leadpages vs Systeme.io Real Cost Calculator (2027)",
    headline: "Leadpages ($49/mo) vs. Systeme.io ($0–$17/mo): Stop Paying Twice!",
    subtitle:
      "Leadpages only builds landing pages — forcing you to pay another $60–$100/mo for email marketing. See what consolidating saves in 2027.",
    competitorName: "Leadpages + Mailchimp",
    competitorMonthlyUsd: 149,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "Landing pages + 5,000 email subscribers",
    mode: "stack",
    presetStack: {
      funnelTool: "leadpages-standard",
      emailTool: "mailchimp-standard",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 0,
      billing: "monthly",
    },
    quickVerdict:
      "Leadpages Standard ($49/mo) plus Mailchimp Standard at 5k contacts ($100/mo) costs $149/mo ($1,788/yr). Systeme.io Startup replaces both for $17/mo ($204/yr) — saving $1,584 every year.",
    switchReasons: [
      "You are paying separately for Leadpages and an email marketing tool just to capture leads and send sequences.",
      "You want checkout pages, order bumps, and upsells without upgrading to Leadpages Pro ($99/mo).",
      "You want 0 Zapier glue between your opt-in page and your email list.",
    ],
    stayReasons: [
      "You manage high-traffic PPC landing pages and depend on Leadpages' built-in conversion meter and unlimited A/B testing.",
      "You already have a deep WordPress + Leadpages plugin workflow across dozens of client domains.",
    ],
    faqs: [
      {
        q: "Does Systeme.io include A/B testing on landing pages?",
        a: "Yes. Systeme.io includes built-in A/B split testing on funnel pages so you can test headlines and offers directly.",
      },
      {
        q: "Can I connect my custom domain to Systeme.io for free?",
        a: "Yes — even Systeme.io's $0 Free plan includes 1 custom domain with automatic free SSL.",
      },
    ],
  },
  {
    slug: "thinkific-vs-systeme",
    category: "Courses & Communities",
    title: "Thinkific vs Systeme.io Real Cost Calculator (2027)",
    headline: "Thinkific vs. Systeme.io: Real 2027 Course Creator Math",
    subtitle:
      "Thinkific Basic ($49/mo) still requires a separate email autoresponder and funnel tool. Compare the full 2027 stack cost below.",
    competitorName: "Thinkific + Mailchimp",
    competitorMonthlyUsd: 149,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 contacts · online courses + email",
    mode: "stack",
    presetStack: {
      funnelTool: "none",
      emailTool: "mailchimp-standard",
      courseTool: "thinkific-basic",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 3,
      billing: "monthly",
    },
    quickVerdict:
      "Thinkific Basic ($49/mo) stacked with Mailchimp Standard ($100/mo at 5k contacts) totals $149/mo ($1,788/yr). Systeme.io Startup runs your courses, funnels, and email marketing together for $17/mo ($204/yr) — saving $1,584/year.",
    switchReasons: [
      "You want to eliminate separate email marketing and checkout subscriptions.",
      "You need high-converting sales funnels, upsells, and 1-click order bumps built into your course checkout.",
      "You want to start selling your first course for $0/mo with 0% transaction fees.",
    ],
    stayReasons: [
      "You deliver formal academic or corporate training requiring SCORM compliance, assignments, and exam certificates.",
      "You rely on Thinkific's dedicated app marketplace integrations.",
    ],
    faqs: [
      {
        q: "Does Systeme.io support drip content for courses?",
        a: "Yes. You can drip-release course modules on a schedule (e.g., 1 module every 7 days after purchase) on every Systeme.io plan.",
      },
      {
        q: "Can I run my own affiliate program for my courses on Systeme.io?",
        a: "Yes — built-in affiliate tracking and payout management is included even on Systeme.io's Free and $17/mo Startup plans.",
      },
    ],
  },
  {
    slug: "gumroad-vs-systeme",
    category: "Funnels & All-in-One",
    title: "Gumroad 10% Fee vs Systeme.io 0% Fee Calculator (2027)",
    headline: "Gumroad 10% Fee vs. Systeme.io 0% Fee: Real Creator Profit Math (2027)",
    subtitle:
      "Gumroad looks 'free' until you pass $3,000/month in sales — where its flat 10% cut costs you $300/mo ($3,600/yr). Compare your exact profit margin.",
    competitorName: "Gumroad (10% Cut)",
    competitorMonthlyUsd: 300,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "$3,000/mo digital product revenue",
    mode: "stack",
    presetStack: {
      funnelTool: "clickfunnels-optimize",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 2500,
      coursesCount: 3,
      billing: "monthly",
    },
    quickVerdict:
      "At $3,000/month in digital product sales, Gumroad's 10% platform fee takes $300/month ($3,600/yr) on top of payment processing. Systeme.io charges 0% platform fees on a flat $0–$17/mo plan — keeping $3,396+/year in your pocket.",
    switchReasons: [
      "You sell more than $200/month in ebooks, templates, or courses and want to stop losing 10% of every sale.",
      "You want high-converting order bumps, 1-click upsells, and full email automation sequences.",
      "You want your own branded domain checkout instead of sending buyers to gumroad.com.",
    ],
    stayReasons: [
      "You make under $150/month in casual sales and rely on Gumroad Discover marketplace traffic.",
      "You strictly want Gumroad to act as Merchant of Record handling global VAT/GST remittance automatically.",
    ],
    faqs: [
      {
        q: "At what revenue point does Systeme.io beat Gumroad?",
        a: "Immediately — on Systeme.io's $0 Free plan (up to 2,000 contacts), you pay 0% platform fee from dollar one. Even on Systeme.io Startup ($17/mo), you break even at just $170/month in sales.",
      },
      {
        q: "Can Systeme.io deliver PDFs, templates, and digital downloads automatically?",
        a: "Yes. Attach any downloadable resource or private access link to your checkout confirmation page and automated delivery email.",
      },
    ],
  },
  {
    slug: "stan-store-vs-systeme",
    category: "Funnels & All-in-One",
    title: "Stan Store vs Systeme.io Pricing Calculator (2027)",
    headline: "Stan Store ($29–$99/mo) vs. Systeme.io ($0–$17/mo): Creator Cost Math (2027)",
    subtitle:
      "Stan Store Creator Pro costs $99/mo ($1,188/yr) just to unlock email flows, upsells, and affiliate sharing. Compare against Systeme.io below.",
    competitorName: "Stan Store Creator Pro",
    competitorMonthlyUsd: 99,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "Link-in-bio storefront + upsells + email flows",
    mode: "stack",
    presetStack: {
      funnelTool: "clickfunnels-launch",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 2500,
      coursesCount: 2,
      billing: "monthly",
    },
    quickVerdict:
      "Stan Store Creator Pro runs $99/mo ($1,188/yr) to unlock email flows, upsells, and affiliate payouts. Systeme.io includes all of those plus a custom domain and full sales funnels for $0–$17/mo — saving $984 to $1,188/year.",
    switchReasons: [
      "You want email automation, order bumps, and upsells without paying $99/mo for Stan Creator Pro.",
      "You want a custom domain and full-width sales pages in addition to a mobile link-in-bio page.",
      "You want to start selling digital products for $0/month with no 14-day trial clock.",
    ],
    stayReasons: [
      "You strictly want Stan's ultra-minimal 2-tap TikTok/Instagram mobile checkout aesthetic with zero page design.",
      "You rely on Stan's built-in 1:1 calendar booking widget tightly bundled in your bio link.",
    ],
    faqs: [
      {
        q: "Can I build a mobile link-in-bio store with Systeme.io?",
        a: "Yes. Systeme.io offers mobile-optimized link-in-bio templates linked directly to your lead magnets, checkout pages, and courses.",
      },
      {
        q: "Does Systeme.io charge transaction fees like some creator stores?",
        a: "No. Both Stan Store and Systeme.io charge 0% platform transaction fees, but Systeme.io saves you $82/month compared to Stan Creator Pro.",
      },
    ],
  },
  {
    slug: "gohighlevel-vs-systeme",
    category: "Funnels & All-in-One",
    title: "GoHighLevel vs Systeme.io Pricing Calculator (2027)",
    headline: "GoHighLevel ($97/mo) vs. Systeme.io ($0–$17/mo) for Solo Creators (2027)",
    subtitle:
      "GoHighLevel is built for agencies ($97–$297/mo + SMS/email usage fees). See how much solo creators and coaches save with Systeme.io.",
    competitorName: "GoHighLevel Starter",
    competitorMonthlyUsd: 97,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "Solo creator · funnels, courses & email",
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
      "GoHighLevel Starter costs $97/mo ($1,164/yr) plus extra per-email/SMS LC billing fees. For a solo creator or coach, Systeme.io Startup delivers funnels, courses, and unlimited email sends for $17/mo ($204/yr) — saving $960+/year.",
    switchReasons: [
      "You are a solo creator, blogger, or coach who doesn't need white-label agency SaaS reselling or Twilio SMS pipelines.",
      "You want an intuitive interface you can launch in one afternoon instead of spending weeks configuring GoHighLevel.",
      "You want flat $0–$17/mo pricing with unlimited emails and zero metered usage fees.",
    ],
    stayReasons: [
      "You run a marketing agency serving local businesses with missed-call text back, Google Review automation, and white-label sub-accounts.",
      "Your sales workflow depends heavily on two-way SMS, AI phone callers, and multi-stage CRM pipelines.",
    ],
    faqs: [
      {
        q: "Does GoHighLevel charge extra for sending emails?",
        a: "Yes. GoHighLevel uses metered LeadConnector / Mailgun billing on top of its $97/mo base fee, whereas Systeme.io includes unlimited email sends.",
      },
      {
        q: "Is Systeme.io easier to learn than GoHighLevel?",
        a: "Yes — Systeme.io is purpose-built for solo creators and small online businesses without agency CRM bloat.",
      },
    ],
  },
  {
    slug: "kartra-vs-systeme",
    category: "Funnels & All-in-One",
    title: "Kartra vs Systeme.io Real Cost Calculator (2027)",
    headline: "Kartra ($119/mo) vs. Systeme.io ($17/mo): Real 2027 Funnel Cost Audit",
    subtitle:
      "Kartra Starter starts at $119/mo ($1,428/yr) for just 2,500 contacts and charges a 5% transaction fee on the Essentials plan. Compare exact 2027 savings.",
    competitorName: "Kartra Starter",
    competitorMonthlyUsd: 119,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "2,500–5,000 contacts · all-in-one funnels",
    mode: "stack",
    presetStack: {
      funnelTool: "clickfunnels-launch",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 3,
      billing: "monthly",
    },
    quickVerdict:
      "Kartra Starter costs $119/mo ($1,428/yr) for 2,500 contacts, whereas Systeme.io Startup covers 5,000 contacts, 5 courses, and 0% transaction fees for $17/mo ($204/yr) — saving $1,224/year ($3,672 over 3 years).",
    switchReasons: [
      "You want double the contact limit (5,000 vs 2,500) at 85% lower monthly cost.",
      "You want a clean, fast funnel builder without Kartra's heavy legacy dashboard.",
      "You want 0% platform transaction fees starting on a $0 Free plan.",
    ],
    stayReasons: [
      "You heavily use Kartra's built-in Helpdesk ticketing portal and interactive video call-to-action overlays.",
      "You already have complex Kartra Agency client sub-accounts running smoothly.",
    ],
    faqs: [
      {
        q: "Does Systeme.io include video hosting like Kartra?",
        a: "Yes — Systeme.io includes free unlimited video hosting for your courses and funnel pages with no bandwidth surcharges.",
      },
      {
        q: "How much cheaper is Systeme.io than Kartra over 3 years?",
        a: "Choosing Systeme.io Startup ($17/mo) over Kartra Starter ($119/mo) saves $3,672 over 36 months.",
      },
    ],
  },
  {
    slug: "podia-vs-systeme",
    category: "Courses & Communities",
    title: "Podia vs Systeme.io Real Cost Calculator (2027)",
    headline: "Podia vs. Systeme.io: Transaction Fees & Email Cost Breakdown (2027)",
    subtitle:
      "Podia Mover charges $39/mo PLUS a 5% transaction fee AND extra monthly billing for Podia Email past 100 subscribers. Run the real 2027 numbers.",
    competitorName: "Podia Mover + Email",
    competitorMonthlyUsd: 97,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 subscribers · courses + email add-on",
    mode: "stack",
    presetStack: {
      funnelTool: "none",
      emailTool: "mailchimp-essentials",
      courseTool: "thinkific-basic",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 3,
      billing: "monthly",
    },
    quickVerdict:
      "Once you add Podia Email for 5,000 subscribers (~$58/mo) on top of Podia Mover ($39/mo + 5% transaction fee), your bill hits ~$97+/mo. Systeme.io Startup covers 5,000 contacts, courses, funnels, and 0% fees for $17/mo — saving $960+/year.",
    switchReasons: [
      "You don't want to pay a 5% transaction fee on Mover or pay separately for email subscribers.",
      "You need multi-step sales funnels, upsells, and order bumps that Podia's simple storefront lacks.",
      "You want 2,000 contacts and 1 course free forever before upgrading.",
    ],
    stayReasons: [
      "You love Podia's ultra-clean website builder and minimalist storefront aesthetic.",
      "You only have a tiny email list under 100 contacts and prefer Podia's simplified setup.",
    ],
    faqs: [
      {
        q: "Why does Podia get expensive as my email list grows?",
        a: "Podia bills Podia Email as a separate tiered add-on above 100 subscribers — so a 5,000-subscriber creator pays both the base plan and an email add-on every month.",
      },
      {
        q: "Does Systeme.io charge a 5% fee on lower tiers?",
        a: "No. Systeme.io charges 0% transaction fees on every tier, including its $0 Free plan.",
      },
    ],
  },
  {
    slug: "samcart-vs-systeme",
    category: "Funnels & All-in-One",
    title: "SamCart vs Systeme.io Real Cost Calculator (2027)",
    headline: "SamCart ($79/mo) vs. Systeme.io ($0–$17/mo): Checkout Cost Audit (2027)",
    subtitle:
      "SamCart Launch ($79/mo) doesn't include full email marketing — pushing creators to $179/mo when paired with Mailchimp or Kit. See the 2027 savings.",
    competitorName: "SamCart + Email",
    competitorMonthlyUsd: 179,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "High-converting checkouts + 5,000 email list",
    mode: "stack",
    presetStack: {
      funnelTool: "leadpages-standard",
      emailTool: "mailchimp-standard",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 2,
      billing: "monthly",
    },
    quickVerdict:
      "SamCart Launch ($79/mo) plus an email tool for 5,000 subscribers ($79–$100/mo) costs ~$179/mo ($2,148/yr). Systeme.io Startup includes order bumps, 1-click upsells, courses, and email for $17/mo ($204/yr) — saving $1,944/year.",
    switchReasons: [
      "You want order bumps, 1-click upsells, coupons, and payment plans without paying $79–$159/mo just for checkout pages.",
      "You want your checkout connected natively to your email follow-ups and course area.",
      "You want built-in affiliate tracking without paying for SamCart's top tier.",
    ],
    stayReasons: [
      "You process $20k+/month in direct-response volume and rely heavily on SamCart's subscription saver dunning and Apple Pay express checkout optimization.",
      "You specifically want SamCart's advanced stored-credit-card cart abandonment recovery.",
    ],
    faqs: [
      {
        q: "Does Systeme.io support 1-click upsells and order bumps?",
        a: "Yes. Systeme.io supports order bumps directly on checkout forms plus post-purchase 1-click upsells and downsells via Stripe and PayPal.",
      },
      {
        q: "Can Systeme.io handle recurring subscriptions and payment plans?",
        a: "Yes — you can set up one-time payments, installment plans (e.g., 3x $99), and monthly/annual memberships natively.",
      },
    ],
  },
  {
    slug: "beehiiv-vs-kit-vs-systeme",
    category: "Email Marketing",
    title: "Beehiiv vs Kit vs Systeme.io Pricing Calculator (2027)",
    headline: "Beehiiv vs. Kit vs. Systeme.io: 2027 Pricing at 5,000 Subscribers",
    subtitle:
      "Newsletter tools like Beehiiv ($49–$109/mo) and Kit ($79/mo) focus on ads and publishing, while Systeme.io ($17/mo) maximizes digital product & course profit.",
    competitorName: "Kit Creator (5,000)",
    competitorMonthlyUsd: 79,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 newsletter & digital product subscribers",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 subscribers, Kit Creator costs $79/mo ($948/yr) and Beehiiv Scale runs ~$49–$99/mo, while Systeme.io Startup costs $17/mo ($204/yr) with sales funnels and courses built in — saving $744/year vs Kit.",
    switchReasons: [
      "You monetize primarily through digital products, coaching, or courses rather than newsletter ad sponsorships.",
      "You want unlimited email sends + full sales funnels in one $17/mo subscription.",
      "You want to avoid paying extra for course hosting on top of your newsletter tool.",
    ],
    stayReasons: [
      "Your main revenue comes from Beehiiv's native Ad Network and Boosts paid recommendations.",
      "You want Kit's Creator Network organic subscriber swaps and minimalist blog-newsletter publishing.",
    ],
    faqs: [
      {
        q: "Which is cheapest at 5,000 subscribers: Beehiiv, Kit, or Systeme.io?",
        a: "Systeme.io Startup ($17/mo) is the lowest-cost paid option with full automations and funnels, compared to Beehiiv Scale (~$49–$99/mo) and Kit Creator ($79/mo).",
      },
      {
        q: "Can I run a weekly newsletter inside Systeme.io?",
        a: "Yes — Systeme.io includes unlimited newsletter broadcasts, visual email editors, tag segmentation, and automated welcome sequences.",
      },
    ],
  },
  {
    slug: "mailerlite-vs-systeme",
    category: "Email Marketing",
    title: "MailerLite vs Systeme.io Pricing Calculator (2027)",
    headline: "MailerLite vs. Systeme.io: Real Cost at 5K & 10K Subscribers (2027)",
    subtitle:
      "MailerLite Growing Business costs $39/mo at 5,000 subscribers for email alone. See how it compares to Systeme.io's all-in-one $17/mo Startup plan.",
    competitorName: "MailerLite (5,000)",
    competitorMonthlyUsd: 39,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 subscribers · email + landing pages",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 subscribers, MailerLite Growing Business runs $39/mo ($468/yr) for email and basic pages. Systeme.io Startup costs $17/mo ($204/yr) and adds sales funnels, courses, and affiliate tracking — saving $264/year.",
    switchReasons: [
      "You want to cut your email cost in half while gaining course hosting and checkout funnels.",
      "Your list is under 2,000 subscribers (Systeme.io gives 2,000 free vs MailerLite's 1,000 free limit).",
      "You want built-in upsells and 0% fee digital product checkouts.",
    ],
    stayReasons: [
      "You love MailerLite's ultra-modern drag-and-drop newsletter templates and RSS-to-email blog digests.",
      "You only send editorial newsletters and never plan to build funnels or courses.",
    ],
    faqs: [
      {
        q: "Does Systeme.io offer a bigger free plan than MailerLite?",
        a: "Yes. Systeme.io's Free plan supports up to 2,000 contacts with unlimited email sends, compared to MailerLite's 1,000-subscriber / 12,000-email monthly cap.",
      },
      {
        q: "How much is Systeme.io vs MailerLite at 10,000 subscribers?",
        a: "At 10,000 subscribers, Systeme.io Webinar is $47/mo (all-in-one) vs MailerLite Growing Business at ~$73/mo (email only).",
      },
    ],
  },
  {
    slug: "flodesk-vs-systeme",
    category: "Email Marketing",
    title: "Flodesk vs Systeme.io Pricing Calculator (2027)",
    headline: "Flodesk vs. Systeme.io Pricing in 2027: Which Saves Creators More?",
    subtitle:
      "Flodesk Email + Checkout costs $64/mo ($768/yr) without course hosting or deep funnel branching. Compare real 2027 costs below.",
    competitorName: "Flodesk Email + Checkout",
    competitorMonthlyUsd: 64,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "Email marketing + digital checkout pages",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "Flodesk Email + Checkout costs $64/mo ($768/yr) and lacks course hosting or affiliate management. For creators under 5,000 contacts, Systeme.io Startup costs $17/mo ($204/yr) — saving $564/year while adding courses and full funnels.",
    switchReasons: [
      "You have under 5,000–10,000 subscribers and don't want to pay $38–$64/mo right away.",
      "You need course hosting, membership areas, and multi-step upsell funnels.",
      "You want deeper tag-based automation rules and A/B split testing.",
    ],
    stayReasons: [
      "You have 25,000+ subscribers and want Flodesk's flat-rate email pricing and boutique editorial typography.",
      "Visual brand aesthetics in every newsletter matter more to you than funnel conversion mechanics.",
    ],
    faqs: [
      {
        q: "When is Flodesk cheaper than Systeme.io?",
        a: "For email-only creators with 15,000+ subscribers, Flodesk's flat email tier can beat Systeme.io Unlimited ($97/mo). Under 10,000 subscribers — or if you sell courses — Systeme.io ($0–$47/mo) wins clearly.",
      },
      {
        q: "Does Systeme.io have a free tier like Flodesk?",
        a: "Systeme.io has a $0 Forever Free tier (up to 2,000 contacts), whereas Flodesk only offers a 30-day free trial for email sending.",
      },
    ],
  },
  {
    slug: "aweber-vs-systeme",
    category: "Email Marketing",
    title: "AWeber vs Systeme.io Real Cost Calculator (2027)",
    headline: "AWeber vs. Systeme.io: Real Cost at 5,000 Subscribers (2027)",
    subtitle:
      "AWeber Plus jumps to $70/mo ($840/yr) at 5,000 subscribers and still counts unsubscribed contacts. Compare exact 2027 costs below.",
    competitorName: "AWeber Plus (5,000)",
    competitorMonthlyUsd: 70,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 subscribers · unlimited emails",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 subscribers, AWeber Plus costs $70/mo ($840/yr) for email alone. Systeme.io Startup covers 5,000 contacts, unlimited sends, funnels, and 5 courses for $17/mo ($204/yr) — saving $636/year.",
    switchReasons: [
      "You want to stop paying $70+/mo for legacy autoresponders while also paying for landing pages elsewhere.",
      "You want 2,000 free contacts instead of AWeber's 500-subscriber free cap.",
      "You want built-in checkout funnels and affiliate programs.",
    ],
    stayReasons: [
      "You rely on AWeber's live phone support and decades-old legacy integrations.",
      "You have dozens of old WordPress opt-in forms hardwired to AWeber lists you don't want to touch.",
    ],
    faqs: [
      {
        q: "Does AWeber charge for unsubscribed contacts?",
        a: "Yes — unless you manually delete unsubscribed contacts, AWeber includes them in your billed subscriber count.",
      },
      {
        q: "Can I migrate my AWeber list to Systeme.io easily?",
        a: "Yes. Export your active AWeber subscribers as CSV and import them directly into Systeme.io in under 2 minutes.",
      },
    ],
  },
  {
    slug: "constant-contact-vs-systeme",
    category: "Email Marketing",
    title: "Constant Contact vs Systeme.io Cost Calculator (2027)",
    headline: "Constant Contact vs. Systeme.io: Real 2027 Cost Audit (Save $1,000+/Yr)",
    subtitle:
      "Constant Contact Standard runs $105/mo at 5,000 contacts with zero sales funnels or courses. See what switching saves over 1 and 3 years.",
    competitorName: "Constant Contact (5,000)",
    competitorMonthlyUsd: 105,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 contacts · small business email",
    mode: "email",
    presetSubscribers: 5000,
    quickVerdict:
      "At 5,000 contacts, Constant Contact Standard costs $105/mo ($1,260/yr) for email newsletters alone. Systeme.io Startup delivers unlimited emails plus funnels and courses for $17/mo ($204/yr) — saving $1,056 every year.",
    switchReasons: [
      "Your Constant Contact monthly invoice quietly crossed $80–$105/mo as your list grew.",
      "You want modern automated funnels and online checkout pages included at no extra cost.",
      "You want unlimited monthly email sends without send-volume multipliers.",
    ],
    stayReasons: [
      "You run a local nonprofit or brick-and-mortar organization relying on Constant Contact's Eventbrite/event registration and phone support.",
      "Your team only sends simple holiday blasts and values phone customer support above cost savings.",
    ],
    faqs: [
      {
        q: "How much can a 5,000-contact business save leaving Constant Contact?",
        a: "Switching from Constant Contact Standard ($105/mo) to Systeme.io Startup ($17/mo) saves $88/month — $1,056/year or $3,168 over 3 years.",
      },
      {
        q: "Does Systeme.io have email templates for small businesses?",
        a: "Yes — Systeme.io includes clean visual and plain-text email editors that often achieve higher inbox deliverability than heavy HTML blasts.",
      },
    ],
  },
  {
    slug: "hubspot-vs-systeme",
    category: "Funnels & All-in-One",
    title: "HubSpot Marketing Hub vs Systeme.io Calculator (2027)",
    headline: "HubSpot Marketing Hub vs. Systeme.io: Why Small Creators Overpay in 2027",
    subtitle:
      "HubSpot Starter scales past $100/mo at 5,000 marketing contacts — and Pro jumps to $800+/mo. Compare against Systeme.io for solo businesses.",
    competitorName: "HubSpot Starter (5,000)",
    competitorMonthlyUsd: 100,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "5,000 marketing contacts · small team",
    mode: "stack",
    presetStack: {
      funnelTool: "clickfunnels-launch",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 1,
      billing: "monthly",
    },
    quickVerdict:
      "HubSpot Marketing Hub Starter reaches ~$100/mo at 5,000 contacts (with strict automation limits before the $800/mo Pro cliff). Systeme.io Startup unlocks visual automations, funnels, and courses for $17/mo — saving $996+/year.",
    switchReasons: [
      "You hit HubSpot's steep contact-tier jump or $800/mo Pro paywall just to unlock multi-step workflows.",
      "You sell digital products, coaching, or courses rather than running an enterprise B2B sales floor.",
      "You want predictable $0–$97/mo pricing even as your list grows past 10,000 contacts.",
    ],
    stayReasons: [
      "You are a funded B2B SaaS company with SDRs, Account Executives, and deep enterprise CRM attribution requirements.",
      "Your entire sales ops team already runs inside HubSpot Sales + Service Hub.",
    ],
    faqs: [
      {
        q: "Why do solo founders leave HubSpot?",
        a: "HubSpot's Starter tier looks cheap at 1,000 contacts ($20/mo), but adding marketing contacts and unlocking full automation workflows quickly pushes bills to $100–$890/month.",
      },
      {
        q: "Can Systeme.io handle lead pipelines and tags?",
        a: "Yes — Systeme.io includes contact tags, custom fields, visual automation rules, and conversion tracking built for creator and SMB funnels.",
      },
    ],
  },
  {
    slug: "unbounce-vs-systeme",
    category: "Funnels & All-in-One",
    title: "Unbounce vs Systeme.io Real Cost Calculator (2027)",
    headline: "Unbounce ($99/mo) vs. Systeme.io ($17/mo): Landing Page Cost Audit (2027)",
    subtitle:
      "Unbounce Build starts at $99/mo for landing pages alone — with visitor caps and zero email marketing. Calculate your 2027 savings below.",
    competitorName: "Unbounce Build",
    competitorMonthlyUsd: 99,
    winnerName: "Systeme.io",
    winnerMonthlyUsd: 17,
    winnerPartnerId: "systeme",
    benchmarkLabel: "Landing pages + opt-in funnels + email",
    mode: "stack",
    presetStack: {
      funnelTool: "clickfunnels-launch",
      emailTool: "none",
      courseTool: "none",
      automationTool: "none",
      subscribers: 5000,
      coursesCount: 0,
      billing: "monthly",
    },
    quickVerdict:
      "Unbounce Build costs $99/mo ($1,188/yr) for landing pages alone (capped at 20,000 monthly visitors) with no email automation. Systeme.io Startup includes unlimited traffic, funnels, email, and checkouts for $17/mo — saving $984/year.",
    switchReasons: [
      "You want unlimited landing page traffic with zero monthly visitor or conversion caps.",
      "You want email follow-ups and checkout forms built into the same platform as your landing pages.",
      "You want to save $984+/year on your marketing stack immediately.",
    ],
    stayReasons: [
      "You are a performance PPC agency spending $50k+/mo on Google Ads and rely on Unbounce's Dynamic Text Replacement and Smart Traffic AI routing.",
      "You need pixel-level freeform canvas positioning for enterprise ad campaigns.",
    ],
    faqs: [
      {
        q: "Does Systeme.io cap monthly landing page visitors like Unbounce?",
        a: "No. Systeme.io includes unlimited page views and unlimited funnel visitors across all plans, including Free ($0/mo) and Startup ($17/mo).",
      },
      {
        q: "Does Systeme.io support A/B split testing?",
        a: "Yes — you can A/B test landing page variations directly inside any Systeme.io funnel.",
      },
    ],
  },
];

export function getComparisonBySlug(slug: string): ComparisonSpec | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

export function getRelatedComparisons(slug: string, limit = 4): ComparisonSpec[] {
  const current = getComparisonBySlug(slug);
  if (!current) return COMPARISONS.slice(0, limit);
  const sameCategory = COMPARISONS.filter(
    (c) => c.slug !== slug && c.category === current.category
  );
  const others = COMPARISONS.filter(
    (c) => c.slug !== slug && c.category !== current.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}
