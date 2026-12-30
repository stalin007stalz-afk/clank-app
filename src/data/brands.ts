import { ImageSourcePropType } from 'react-native';

export type BrandSlug = 'concilio' | 'lavender-atelier' | 'nexus-kronos';

export interface BrandConfig {
  slug: BrandSlug;
  code: string;
  name: string;
  tagline: string;
  category: string;
  accent: string;
  softTint: string;
  logo: ImageSourcePropType;
  logoBg: string;
  logoAspect: 'square' | 'wide';
  agentName: string;
  agentTitle: string;
  agentGreeting: string;
  agentQuickPrompts: string[];
  agentSampleReplies: Record<string, string>;
  kpis: { label: string; value: string; delta: string }[];
  priorities: { id: string; title: string; due: string; status: 'On Track' | 'Review' | 'Planned' }[];
}

export const BRANDS: BrandConfig[] = [
  {
    slug: 'concilio',
    code: 'C',
    name: 'Concilio',
    tagline: 'Dream big',
    category: 'Advisory & Vision',
    accent: '#7B6BFF',
    softTint: 'rgba(123, 107, 255, 0.16)',
    logo: require('../../assets/brands/concilio-logo.jpg'),
    logoBg: '#FFFFFF',
    logoAspect: 'square',
    agentName: 'Aurelia',
    agentTitle: 'Concilio Strategist & Executive PA',
    agentGreeting:
      'Good evening. I am tracking Concilio’s expansion pipeline, partnership briefs, and your executive calendar.',
    agentQuickPrompts: [
      'Draft Q1 growth strategy',
      'Prep partner call brief',
      'Audit weekly priorities',
    ],
    agentSampleReplies: {
      'Draft Q1 growth strategy':
        'Focus on three levers: (1) convert 4 warm advisory leads into annual retainers, (2) launch an executive roundtable video series, and (3) pair Concilio clients with Nexus Kronos corporate structuring.',
      'Prep partner call brief':
        'Key talking points: shared vision, deliverable cadence, and clear ROI milestones in the first 60 days. Keep the close focused on a signed pilot memo.',
      'Audit weekly priorities':
        'You have 2 high-leverage strategic items and 1 pending client sign-off. Deferring low-impact admin frees 4.5 hours for deep work.',
    },
    kpis: [
      { label: 'Active Initiatives', value: '6', delta: '+2 this month' },
      { label: 'Pipeline Value', value: '₹18.4L', delta: '+14%' },
      { label: 'Avg Response', value: '2.1h', delta: 'Optimal' },
    ],
    priorities: [
      { id: 'c1', title: 'Finalize strategic partnership deck', due: 'Jan 4', status: 'On Track' },
      { id: 'c2', title: 'Schedule Q1 advisory cohort kick-off', due: 'Jan 9', status: 'Review' },
      { id: 'c3', title: 'Align brand narrative for social reels', due: 'Jan 12', status: 'Planned' },
    ],
  },
  {
    slug: 'lavender-atelier',
    code: 'LA',
    name: 'Lavender Atelier',
    tagline: 'Handcrafted with care',
    category: 'Artisanal Maison',
    accent: '#A966D8',
    softTint: 'rgba(169, 102, 216, 0.18)',
    logo: require('../../assets/brands/lavender-atelier-crest.png'),
    logoBg: '#FDFBF2',
    logoAspect: 'square',
    agentName: 'Celeste',
    agentTitle: 'Lavender Atelier Strategist & PA',
    agentGreeting:
      'Welcome back. Everything for Lavender Atelier — handcrafted with care — is lined up, from seasonal drops to VIP client follow-ups.',
    agentQuickPrompts: [
      'Plan festive drop campaign',
      'Draft VIP thank-you note',
      'Suggest reel hooks',
    ],
    agentSampleReplies: {
      'Plan festive drop campaign':
        'Pair a 15-second behind-the-scenes crafting reel with early-access WhatsApp invites for top 50 repeat patrons 48 hours before public release.',
      'Draft VIP thank-you note':
        '“Every piece at Lavender Atelier is handcrafted with care — thank you for letting us be part of your special moment. Here is early access to our next limited batch.”',
      'Suggest reel hooks':
        '1. “Close-up: how our signature batch comes together.” 2. “Three details you only notice when it’s handcrafted with care.”',
    },
    kpis: [
      { label: 'VIP Repeat Rate', value: '68%', delta: '+6%' },
      { label: 'Queue Orders', value: '24', delta: 'On schedule' },
      { label: 'Social Reach', value: '42.8K', delta: '+21%' },
    ],
    priorities: [
      { id: 'l1', title: 'Approve packaging photography', due: 'Jan 3', status: 'On Track' },
      { id: 'l2', title: 'Queue auto-post schedule for 3 reels', due: 'Jan 6', status: 'Review' },
      { id: 'l3', title: 'Refresh artisanal gifting catalog', due: 'Jan 15', status: 'Planned' },
    ],
  },
  {
    slug: 'nexus-kronos',
    code: 'NK',
    name: 'Nexus Kronos',
    tagline: 'Corporate Services',
    category: 'Corporate Solutions',
    accent: '#C9B38C',
    softTint: 'rgba(201, 179, 140, 0.16)',
    logo: require('../../assets/brands/nexus-kronos-logo.jpg'),
    logoBg: '#FFFFFF',
    logoAspect: 'wide',
    agentName: 'Soren',
    agentTitle: 'Nexus Kronos Strategist & PA',
    agentGreeting:
      'Standing by. I am monitoring compliance milestones, client onboarding workflows, and corporate service proposals.',
    agentQuickPrompts: [
      'Outline B2B outreach plan',
      'Check compliance checklist',
      'Summarize retainer health',
    ],
    agentSampleReplies: {
      'Outline B2B outreach plan':
        'Target mid-market founders needing turnkey corporate setup + ongoing governance. Lead with a complimentary 20-minute compliance readiness audit.',
      'Check compliance checklist':
        'All active client filings are green. Two renewals enter their 30-day reminder window next week — I can draft advance notices now.',
      'Summarize retainer health':
        '92% of retainers are current with zero escalations. Upsell opportunity: quarterly board-pack reporting for 5 existing accounts.',
    },
    kpis: [
      { label: 'Active Retainers', value: '19', delta: '+3 YoY' },
      { label: 'Filings Green', value: '100%', delta: 'Zero overdue' },
      { label: 'Proposal Win Rate', value: '54%', delta: '+8%' },
    ],
    priorities: [
      { id: 'n1', title: 'Send January compliance reminders', due: 'Jan 2', status: 'On Track' },
      { id: 'n2', title: 'Finalize enterprise service tier sheet', due: 'Jan 8', status: 'Review' },
      { id: 'n3', title: 'Automate client onboarding checklist', due: 'Jan 14', status: 'Planned' },
    ],
  },
];

export const getBrandBySlug = (slug?: string): BrandConfig =>
  BRANDS.find((b) => b.slug === slug) ?? BRANDS[0];

export const MOTIVATION_QUOTES = [
  {
    quote: 'Build silently with discipline; let the craft of all three houses speak at once.',
    author: 'CLANK Daily Note',
  },
  {
    quote: 'Consistency across small daily actions compounds faster than occasional bursts of intensity.',
    author: 'Executive Principle',
  },
  {
    quote: 'Protect your energy as fiercely as you protect your calendar.',
    author: 'Well-being Cue',
  },
];

export const SOCIAL_QUEUE = [
  {
    id: 's1',
    brand: 'Lavender Atelier',
    channel: 'Instagram Reels',
    title: 'Handcrafted with care — studio craft montage',
    schedule: 'Tomorrow · 6:00 PM IST',
    type: 'Auto Video Post',
  },
  {
    id: 's2',
    brand: 'Concilio',
    channel: 'LinkedIn & YouTube Shorts',
    title: 'Dream big: 3 decisions that scale founder time',
    schedule: 'Jan 3 · 10:30 AM IST',
    type: 'Notification + Video',
  },
  {
    id: 's3',
    brand: 'Nexus Kronos',
    channel: 'Meta Ads & LinkedIn',
    title: 'Turnkey corporate governance for growing teams',
    schedule: 'Jan 5 · 9:00 AM IST',
    type: 'Ad Campaign Trigger',
  },
];
