export type BillingCycle = "monthly" | "annual";

export type FunnelToolId =
  | "none"
  | "clickfunnels-launch"
  | "clickfunnels-scale"
  | "clickfunnels-optimize"
  | "kajabi-basic"
  | "kajabi-growth"
  | "kajabi-pro"
  | "leadpages-standard";

export type EmailToolId =
  | "none"
  | "mailchimp-essentials"
  | "mailchimp-standard"
  | "kit-creator"
  | "getresponse-starter"
  | "brevo-standard"
  | "activecampaign-plus";

export type CourseToolId =
  | "none"
  | "teachable-builder"
  | "teachable-growth"
  | "skool-standard"
  | "thinkific-basic";

export type AutomationToolId =
  | "none"
  | "zapier-pro-750"
  | "zapier-pro-2k"
  | "zapier-pro-10k"
  | "make-core";

export interface EmailQuoteInput {
  subscribers: number;
  billing: BillingCycle;
  needsAutomations: boolean;
}

export interface EmailPlatformQuote {
  id: "systeme" | "brevo" | "kit" | "mailchimp" | "getresponse";
  name: string;
  planName: string;
  monthlyPriceUsd: number;
  annualTotalUsd: number;
  maxContactsLabel: string;
  includesFunnelsAndCourses: boolean;
  highlightNote: string;
  partnerId?: string;
}

export interface StackInput {
  funnelTool: FunnelToolId;
  emailTool: EmailToolId;
  courseTool: CourseToolId;
  automationTool: AutomationToolId;
  subscribers: number;
  coursesCount: number;
  billing: BillingCycle;
}

export interface StackLineItem {
  category: string;
  toolName: string;
  monthlyUsd: number;
}

export interface StackSavingsResult {
  currentLineItems: StackLineItem[];
  currentMonthlyUsd: number;
  currentAnnualUsd: number;
  recommendedSystemePlan: "Free" | "Startup" | "Webinar" | "Unlimited";
  recommendedSystemeMonthlyUsd: number;
  recommendedAutomationName: string | null;
  recommendedAutomationMonthlyUsd: number;
  recommendedMonthlyUsd: number;
  recommendedAnnualUsd: number;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  threeYearSavingsUsd: number;
  savingsPercent: number;
  verdictHeadline: string;
  migrationNotes: string[];
}

export interface AiAutomationInput {
  audioMinutesPerMonth: number;
  operationsPerMonth: number;
  billing: BillingCycle;
}

export interface AiAutomationResult {
  elevenLabs: {
    planName: "Free" | "Starter" | "Creator" | "Pro" | "Scale";
    monthlyPriceUsd: number;
    includedMinutes: number;
    commercialLicense: boolean;
  };
  make: {
    planName: string;
    monthlyPriceUsd: number;
    includedOps: number;
  };
  zapier: {
    planName: string;
    monthlyPriceUsd: number;
    includedTasks: number;
  };
  automationMonthlySavingsUsd: number;
  automationAnnualSavingsUsd: number;
  automationSavingsPercent: number;
}

export const FUNNEL_TOOL_OPTIONS: Array<{ id: FunnelToolId; label: string; monthlyUsd: number }> = [
  { id: "none", label: "None / Basic website", monthlyUsd: 0 },
  { id: "clickfunnels-launch", label: "ClickFunnels Launch ($97/mo)", monthlyUsd: 97 },
  { id: "clickfunnels-scale", label: "ClickFunnels Scale ($197/mo)", monthlyUsd: 197 },
  { id: "clickfunnels-optimize", label: "ClickFunnels Optimize ($297/mo)", monthlyUsd: 297 },
  { id: "kajabi-basic", label: "Kajabi Basic ($179/mo)", monthlyUsd: 179 },
  { id: "kajabi-growth", label: "Kajabi Growth ($249/mo)", monthlyUsd: 249 },
  { id: "kajabi-pro", label: "Kajabi Pro ($499/mo)", monthlyUsd: 499 },
  { id: "leadpages-standard", label: "Leadpages Standard ($49/mo)", monthlyUsd: 49 },
];

export const EMAIL_TOOL_OPTIONS: Array<{ id: EmailToolId; label: string }> = [
  { id: "none", label: "None / Included in funnel tool" },
  { id: "mailchimp-standard", label: "Mailchimp Standard (scales by contacts)" },
  { id: "mailchimp-essentials", label: "Mailchimp Essentials (scales by contacts)" },
  { id: "kit-creator", label: "Kit / ConvertKit Creator (scales by subscribers)" },
  { id: "getresponse-starter", label: "GetResponse Starter (scales by contacts)" },
  { id: "brevo-standard", label: "Brevo Standard (scales by volume)" },
  { id: "activecampaign-plus", label: "ActiveCampaign Plus (scales by contacts)" },
];

export const COURSE_TOOL_OPTIONS: Array<{ id: CourseToolId; label: string; monthlyUsd: number }> = [
  { id: "none", label: "None / Included elsewhere", monthlyUsd: 0 },
  { id: "teachable-builder", label: "Teachable Builder ($59/mo)", monthlyUsd: 59 },
  { id: "teachable-growth", label: "Teachable Growth ($159/mo)", monthlyUsd: 159 },
  { id: "skool-standard", label: "Skool Community ($99/mo)", monthlyUsd: 99 },
  { id: "thinkific-basic", label: "Thinkific Basic ($49/mo)", monthlyUsd: 49 },
];

export const AUTOMATION_TOOL_OPTIONS: Array<{ id: AutomationToolId; label: string; monthlyUsd: number }> = [
  { id: "none", label: "None", monthlyUsd: 0 },
  { id: "zapier-pro-750", label: "Zapier Pro · 750 tasks ($29.99/mo)", monthlyUsd: 29.99 },
  { id: "zapier-pro-2k", label: "Zapier Pro · 2,000 tasks ($73.50/mo)", monthlyUsd: 73.5 },
  { id: "zapier-pro-10k", label: "Zapier Pro · 10,000 tasks ($189/mo)", monthlyUsd: 189 },
  { id: "make-core", label: "Make.com Core · 10k ops ($16/mo)", monthlyUsd: 16 },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function tierLookup(value: number, tiers: Array<[number, number]>): number {
  for (const [limit, price] of tiers) {
    if (value <= limit) return price;
  }
  return tiers[tiers.length - 1][1];
}

// Verified 2026 published pricing curves (monthly billing)
const MAILCHIMP_STANDARD_TIERS: Array<[number, number]> = [
  [500, 20],
  [1500, 45],
  [2500, 60],
  [5000, 100],
  [10000, 135],
  [15000, 215],
  [25000, 310],
  [50000, 450],
];

const MAILCHIMP_ESSENTIALS_TIERS: Array<[number, number]> = [
  [500, 13],
  [1500, 26.5],
  [2500, 45],
  [5000, 75],
  [10000, 110],
  [15000, 175],
  [25000, 270],
  [50000, 385],
];

const KIT_CREATOR_TIERS: Array<[number, number]> = [
  [1000, 39],
  [3000, 59],
  [5000, 79],
  [10000, 119],
  [15000, 149],
  [25000, 199],
  [35000, 279],
  [50000, 379],
];

const GETRESPONSE_STARTER_TIERS: Array<[number, number]> = [
  [1000, 19],
  [2500, 29],
  [5000, 54],
  [10000, 79],
  [25000, 174],
  [50000, 299],
];

const BREVO_STANDARD_TIERS: Array<[number, number]> = [
  [1500, 18],
  [5000, 39],
  [10000, 69],
  [25000, 129],
  [50000, 229],
];

const ACTIVECAMPAIGN_PLUS_TIERS: Array<[number, number]> = [
  [1000, 49],
  [2500, 79],
  [5000, 149],
  [10000, 229],
  [25000, 399],
  [50000, 599],
];

export function getSystemePlanForNeeds(
  subscribers: number,
  coursesCount: number,
  billing: BillingCycle
): { planName: "Free" | "Startup" | "Webinar" | "Unlimited"; monthlyUsd: number; maxContactsLabel: string } {
  const annualFactor = billing === "annual" ? 10 / 12 : 1; // 2 months free annually (~16.67%)
  if (subscribers <= 2000 && coursesCount <= 1) {
    return { planName: "Free", monthlyUsd: 0, maxContactsLabel: "Up to 2,000 contacts" };
  }
  if (subscribers <= 5000 && coursesCount <= 5) {
    return {
      planName: "Startup",
      monthlyUsd: round2(17 * annualFactor),
      maxContactsLabel: "Up to 5,000 contacts",
    };
  }
  if (subscribers <= 10000 && coursesCount <= 20) {
    return {
      planName: "Webinar",
      monthlyUsd: round2(47 * annualFactor),
      maxContactsLabel: "Up to 10,000 contacts",
    };
  }
  return {
    planName: "Unlimited",
    monthlyUsd: round2(97 * annualFactor),
    maxContactsLabel: "Unlimited contacts",
  };
}

export function calculateEmailPlatformPrices(input: EmailQuoteInput): EmailPlatformQuote[] {
  const subs = Math.max(100, Math.min(100000, Math.round(input.subscribers || 1000)));
  const isAnnual = input.billing === "annual";

  // 1. Systeme.io (all-in-one, unlimited sends)
  const sys = getSystemePlanForNeeds(subs, 1, input.billing);

  // 2. Kit (ConvertKit) — 17% off annual; Free tier covers up to 10k only if no automations needed
  const kitMonthlyRaw =
    !input.needsAutomations && subs <= 10000 ? 0 : tierLookup(subs, KIT_CREATOR_TIERS);
  const kitMonthly = round2(kitMonthlyRaw * (isAnnual ? 10 / 12 : 1));

  // 3. Mailchimp Standard (minimal annual discount, mostly monthly)
  const mcMonthlyRaw = tierLookup(subs, MAILCHIMP_STANDARD_TIERS);
  const mcMonthly = round2(mcMonthlyRaw * (isAnnual ? 0.9 : 1));

  // 4. Brevo Standard (10% annual discount)
  const brevoMonthlyRaw = tierLookup(subs, BREVO_STANDARD_TIERS);
  const brevoMonthly = round2(brevoMonthlyRaw * (isAnnual ? 0.9 : 1));

  // 5. GetResponse Starter (18% annual discount)
  const grMonthlyRaw = tierLookup(subs, GETRESPONSE_STARTER_TIERS);
  const grMonthly = round2(grMonthlyRaw * (isAnnual ? 0.82 : 1));

  const quotes: EmailPlatformQuote[] = [
    {
      id: "systeme",
      name: "Systeme.io",
      planName: sys.planName,
      monthlyPriceUsd: sys.monthlyUsd,
      annualTotalUsd: round2(sys.monthlyUsd * 12),
      maxContactsLabel: sys.maxContactsLabel,
      includesFunnelsAndCourses: true,
      highlightNote: "Unlimited email sends + funnels, courses & checkout included (0% fee)",
      partnerId: "systeme",
    },
    {
      id: "brevo",
      name: "Brevo",
      planName: "Standard",
      monthlyPriceUsd: brevoMonthly,
      annualTotalUsd: round2(brevoMonthly * 12),
      maxContactsLabel: `Scaled for ${subs.toLocaleString()} contacts`,
      includesFunnelsAndCourses: false,
      highlightNote: "Strong transactional + email volume pricing if you only need email/CRM",
      partnerId: "brevo",
    },
    {
      id: "getresponse",
      name: "GetResponse",
      planName: "Starter",
      monthlyPriceUsd: grMonthly,
      annualTotalUsd: round2(grMonthly * 12),
      maxContactsLabel: `Up to ${Math.max(1000, subs).toLocaleString()} contacts`,
      includesFunnelsAndCourses: false,
      highlightNote: "Includes autoresponders and landing pages; webinars require higher tier",
      partnerId: "getresponse",
    },
    {
      id: "kit",
      name: "Kit (ConvertKit)",
      planName: kitMonthly === 0 ? "Newsletter Free" : "Creator",
      monthlyPriceUsd: kitMonthly,
      annualTotalUsd: round2(kitMonthly * 12),
      maxContactsLabel: kitMonthly === 0 ? "Up to 10,000 basic subscribers" : `Up to ${subs.toLocaleString()} subscribers`,
      includesFunnelsAndCourses: false,
      highlightNote: "Best-in-class creator newsletter network & visual automations",
      partnerId: "kit",
    },
    {
      id: "mailchimp",
      name: "Mailchimp",
      planName: "Standard",
      monthlyPriceUsd: mcMonthly,
      annualTotalUsd: round2(mcMonthly * 12),
      maxContactsLabel: `Up to ${subs.toLocaleString()} contacts`,
      includesFunnelsAndCourses: false,
      highlightNote: "Charges for unsubscribed/duplicate contacts across audiences; steep jumps",
    },
  ];

  return quotes.sort((a, b) => a.monthlyPriceUsd - b.monthlyPriceUsd);
}

function getEmailToolCost(emailTool: EmailToolId, subscribers: number, billing: BillingCycle): number {
  const isAnnual = billing === "annual";
  switch (emailTool) {
    case "mailchimp-standard":
      return round2(tierLookup(subscribers, MAILCHIMP_STANDARD_TIERS) * (isAnnual ? 0.9 : 1));
    case "mailchimp-essentials":
      return round2(tierLookup(subscribers, MAILCHIMP_ESSENTIALS_TIERS) * (isAnnual ? 0.9 : 1));
    case "kit-creator":
      return round2(tierLookup(subscribers, KIT_CREATOR_TIERS) * (isAnnual ? 10 / 12 : 1));
    case "getresponse-starter":
      return round2(tierLookup(subscribers, GETRESPONSE_STARTER_TIERS) * (isAnnual ? 0.82 : 1));
    case "brevo-standard":
      return round2(tierLookup(subscribers, BREVO_STANDARD_TIERS) * (isAnnual ? 0.9 : 1));
    case "activecampaign-plus":
      return round2(tierLookup(subscribers, ACTIVECAMPAIGN_PLUS_TIERS) * (isAnnual ? 0.85 : 1));
    case "none":
    default:
      return 0;
  }
}

export function calculateStackSavings(input: StackInput): StackSavingsResult {
  const subs = Math.max(100, Math.min(100000, Math.round(input.subscribers || 1000)));
  const courses = Math.max(0, Math.min(50, Math.round(input.coursesCount || 0)));
  const annualFactor = input.billing === "annual" ? 0.83 : 1;

  const lineItems: StackLineItem[] = [];

  const funnelOpt = FUNNEL_TOOL_OPTIONS.find((o) => o.id === input.funnelTool);
  if (funnelOpt && funnelOpt.monthlyUsd > 0) {
    const discount = input.funnelTool.startsWith("kajabi") && input.billing === "annual" ? 0.8 : annualFactor;
    lineItems.push({
      category: "Funnels / Website",
      toolName: funnelOpt.label.replace(/\s*\(\$[^)]+\)/, ""),
      monthlyUsd: round2(funnelOpt.monthlyUsd * discount),
    });
  }

  if (input.emailTool !== "none") {
    const emailOpt = EMAIL_TOOL_OPTIONS.find((o) => o.id === input.emailTool);
    const emailPrice = getEmailToolCost(input.emailTool, subs, input.billing);
    if (emailPrice > 0) {
      lineItems.push({
        category: "Email Marketing",
        toolName: emailOpt ? emailOpt.label.replace(/\s*\([^)]+\)/, "") : input.emailTool,
        monthlyUsd: emailPrice,
      });
    }
  }

  const courseOpt = COURSE_TOOL_OPTIONS.find((o) => o.id === input.courseTool);
  if (courseOpt && courseOpt.monthlyUsd > 0) {
    lineItems.push({
      category: "Courses / Community",
      toolName: courseOpt.label.replace(/\s*\(\$[^)]+\)/, ""),
      monthlyUsd: round2(courseOpt.monthlyUsd * annualFactor),
    });
  }

  const autoOpt = AUTOMATION_TOOL_OPTIONS.find((o) => o.id === input.automationTool);
  if (autoOpt && autoOpt.monthlyUsd > 0) {
    lineItems.push({
      category: "Automation",
      toolName: autoOpt.label.replace(/\s*\(\$[^)]+\)/, ""),
      monthlyUsd: round2(autoOpt.monthlyUsd * (input.billing === "annual" ? 0.75 : 1)),
    });
  }

  const currentMonthlyUsd = round2(lineItems.reduce((sum, item) => sum + item.monthlyUsd, 0));
  const currentAnnualUsd = round2(currentMonthlyUsd * 12);

  const needsAllInOne =
    input.funnelTool !== "none" || input.emailTool !== "none" || input.courseTool !== "none";
  const sys = needsAllInOne
    ? getSystemePlanForNeeds(subs, Math.max(1, courses), input.billing)
    : { planName: "Free" as const, monthlyUsd: 0, maxContactsLabel: "Up to 2,000 contacts" };

  // If user pays for Zapier, recommend Make.com Core ($16/mo monthly or $12/mo annual)
  const usesZapier = input.automationTool.startsWith("zapier");
  const usesMake = input.automationTool === "make-core";
  const recAutoMonthly =
    usesZapier || usesMake ? round2(input.billing === "annual" ? 12 : 16) : 0;
  const recAutoName = usesZapier || usesMake ? "Make.com Core (10,000 ops/mo)" : null;

  const recommendedMonthlyUsd = round2(sys.monthlyUsd + recAutoMonthly);
  const recommendedAnnualUsd = round2(recommendedMonthlyUsd * 12);

  const monthlySavingsUsd = Math.max(0, round2(currentMonthlyUsd - recommendedMonthlyUsd));
  const annualSavingsUsd = round2(monthlySavingsUsd * 12);
  const threeYearSavingsUsd = round2(annualSavingsUsd * 3);
  const savingsPercent =
    currentMonthlyUsd > 0 ? Math.round((monthlySavingsUsd / currentMonthlyUsd) * 100) : 0;

  let verdictHeadline = "You already run a lean stack.";
  if (annualSavingsUsd >= 1500) {
    verdictHeadline = `You're overpaying by $${annualSavingsUsd.toLocaleString()}/year in stacked subscriptions.`;
  } else if (annualSavingsUsd >= 300) {
    verdictHeadline = `Consolidating into one platform saves you $${annualSavingsUsd.toLocaleString()}/year.`;
  } else if (annualSavingsUsd > 0) {
    verdictHeadline = `You can trim $${annualSavingsUsd.toLocaleString()}/year with zero lost core features.`;
  }

  const migrationNotes: string[] = [];
  if (needsAllInOne) {
    migrationNotes.push(
      `Systeme.io ${sys.planName} ($${sys.monthlyUsd}/mo) replaces your funnel builder, email autoresponder, and course hosting under one roof with 0% transaction fees.`
    );
  }
  if (usesZapier) {
    migrationNotes.push(
      `Moving Zapier workflows to Make.com Core ($${recAutoMonthly}/mo for 10,000 ops) cuts automation overhead by up to 80%.`
    );
  }
  if (subs <= 2000 && courses <= 1) {
    migrationNotes.push(
      "At under 2,000 contacts, you can migrate and test live on Systeme.io's $0 Forever Free plan before paying a cent."
    );
  } else {
    migrationNotes.push(
      "Systeme.io offers free hands-on account migration on annual plans so you don't lose funnels or subscriber tags."
    );
  }

  return {
    currentLineItems: lineItems,
    currentMonthlyUsd,
    currentAnnualUsd,
    recommendedSystemePlan: sys.planName,
    recommendedSystemeMonthlyUsd: sys.monthlyUsd,
    recommendedAutomationName: recAutoName,
    recommendedAutomationMonthlyUsd: recAutoMonthly,
    recommendedMonthlyUsd,
    recommendedAnnualUsd,
    monthlySavingsUsd,
    annualSavingsUsd,
    threeYearSavingsUsd,
    savingsPercent,
    verdictHeadline,
    migrationNotes,
  };
}

export function calculateAiAutomationCosts(input: AiAutomationInput): AiAutomationResult {
  const mins = Math.max(5, Math.min(1800, Math.round(input.audioMinutesPerMonth || 30)));
  const ops = Math.max(100, Math.min(100000, Math.round(input.operationsPerMonth || 10000)));
  const isAnnual = input.billing === "annual";

  // ElevenLabs 2026 tiers (~1,000 credits per minute)
  let elPlan: AiAutomationResult["elevenLabs"] = {
    planName: "Free",
    monthlyPriceUsd: 0,
    includedMinutes: 10,
    commercialLicense: false,
  };
  if (mins <= 10) {
    elPlan = { planName: "Free", monthlyPriceUsd: 0, includedMinutes: 10, commercialLicense: false };
  } else if (mins <= 30) {
    elPlan = {
      planName: "Starter",
      monthlyPriceUsd: isAnnual ? 5 : 6,
      includedMinutes: 30,
      commercialLicense: true,
    };
  } else if (mins <= 121) {
    elPlan = {
      planName: "Creator",
      monthlyPriceUsd: isAnnual ? 18.33 : 22,
      includedMinutes: 121,
      commercialLicense: true,
    };
  } else if (mins <= 600) {
    elPlan = {
      planName: "Pro",
      monthlyPriceUsd: isAnnual ? 82.5 : 99,
      includedMinutes: 600,
      commercialLicense: true,
    };
  } else {
    elPlan = {
      planName: "Scale",
      monthlyPriceUsd: isAnnual ? 249.17 : 299,
      includedMinutes: 1800,
      commercialLicense: true,
    };
  }

  // Make.com 2026 Core / Pro ops pricing
  let makePlan = { planName: "Free (1k ops)", monthlyPriceUsd: 0, includedOps: 1000 };
  if (ops <= 1000) {
    makePlan = { planName: "Free (1,000 ops)", monthlyPriceUsd: 0, includedOps: 1000 };
  } else if (ops <= 10000) {
    makePlan = {
      planName: "Core (10,000 ops)",
      monthlyPriceUsd: isAnnual ? 12 : 16,
      includedOps: 10000,
    };
  } else if (ops <= 40000) {
    makePlan = {
      planName: "Core (40,000 ops)",
      monthlyPriceUsd: isAnnual ? 42 : 55,
      includedOps: 40000,
    };
  } else {
    makePlan = {
      planName: "Pro (100,000 ops)",
      monthlyPriceUsd: isAnnual ? 99 : 129,
      includedOps: 100000,
    };
  }

  // Zapier 2026 task pricing
  let zapierPlan = { planName: "Free (100 tasks)", monthlyPriceUsd: 0, includedTasks: 100 };
  if (ops <= 100) {
    zapierPlan = { planName: "Free (100 tasks)", monthlyPriceUsd: 0, includedTasks: 100 };
  } else if (ops <= 750) {
    zapierPlan = {
      planName: "Pro (750 tasks)",
      monthlyPriceUsd: isAnnual ? 19.99 : 29.99,
      includedTasks: 750,
    };
  } else if (ops <= 2000) {
    zapierPlan = {
      planName: "Pro (2,000 tasks)",
      monthlyPriceUsd: isAnnual ? 49 : 73.5,
      includedTasks: 2000,
    };
  } else if (ops <= 10000) {
    zapierPlan = {
      planName: "Pro (10,000 tasks)",
      monthlyPriceUsd: isAnnual ? 129 : 189,
      includedTasks: 10000,
    };
  } else if (ops <= 50000) {
    zapierPlan = {
      planName: "Team (50,000 tasks)",
      monthlyPriceUsd: isAnnual ? 399 : 599,
      includedTasks: 50000,
    };
  } else {
    zapierPlan = {
      planName: "Team (100,000 tasks)",
      monthlyPriceUsd: isAnnual ? 599 : 899,
      includedTasks: 100000,
    };
  }

  const automationMonthlySavingsUsd = Math.max(
    0,
    round2(zapierPlan.monthlyPriceUsd - makePlan.monthlyPriceUsd)
  );
  const automationAnnualSavingsUsd = round2(automationMonthlySavingsUsd * 12);
  const automationSavingsPercent =
    zapierPlan.monthlyPriceUsd > 0
      ? Math.round((automationMonthlySavingsUsd / zapierPlan.monthlyPriceUsd) * 100)
      : 0;

  return {
    elevenLabs: elPlan,
    make: makePlan,
    zapier: zapierPlan,
    automationMonthlySavingsUsd,
    automationAnnualSavingsUsd,
    automationSavingsPercent,
  };
}

export function buildShareableStackQuery(input: StackInput): string {
  const params = new URLSearchParams();
  params.set("funnel", input.funnelTool);
  params.set("email", input.emailTool);
  params.set("course", input.courseTool);
  params.set("auto", input.automationTool);
  params.set("subs", String(input.subscribers));
  params.set("courses", String(input.coursesCount));
  params.set("billing", input.billing);
  return params.toString();
}

const VALID_FUNNELS = new Set<string>(FUNNEL_TOOL_OPTIONS.map((o) => o.id));
const VALID_EMAILS = new Set<string>(EMAIL_TOOL_OPTIONS.map((o) => o.id));
const VALID_COURSES = new Set<string>(COURSE_TOOL_OPTIONS.map((o) => o.id));
const VALID_AUTOS = new Set<string>(AUTOMATION_TOOL_OPTIONS.map((o) => o.id));

export function parseShareableStackQuery(params: URLSearchParams): StackInput {
  const funnel = params.get("funnel") || "";
  const email = params.get("email") || "";
  const course = params.get("course") || "";
  const auto = params.get("auto") || "";
  const subsNum = Number(params.get("subs"));
  const coursesNum = Number(params.get("courses"));
  const billing = params.get("billing") === "annual" ? "annual" : "monthly";

  return {
    funnelTool: (VALID_FUNNELS.has(funnel) ? funnel : "clickfunnels-launch") as FunnelToolId,
    emailTool: (VALID_EMAILS.has(email) ? email : "mailchimp-standard") as EmailToolId,
    courseTool: (VALID_COURSES.has(course) ? course : "teachable-builder") as CourseToolId,
    automationTool: (VALID_AUTOS.has(auto) ? auto : "zapier-pro-2k") as AutomationToolId,
    subscribers: Number.isFinite(subsNum) && subsNum >= 100 && subsNum <= 100000 ? Math.round(subsNum) : 5000,
    coursesCount: Number.isFinite(coursesNum) && coursesNum >= 0 && coursesNum <= 50 ? Math.round(coursesNum) : 2,
    billing,
  };
}
