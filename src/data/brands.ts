import { ImageSourcePropType } from 'react-native';

export type BrandSlug = 'concilio' | 'lavender-atelier' | 'nexus-kronos';

export interface BrandConfig {
  slug: BrandSlug;
  code: string;
  name: string;
  tagline: string;
  category: string;
  accent: string;
  accentDeep: string;
  softTint: string;
  rimColors: [string, string, string];
  logo: ImageSourcePropType;
  logoBg: string;
  logoAspect: 'square' | 'wide';
  agentName: string;
  agentConfirmed: boolean;
  agentTitle: string;
  agentGreeting: string;
  agentQuickPrompts: string[];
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
    accent: '#8678FF',
    accentDeep: '#3E2E8C',
    softTint: 'rgba(134, 120, 255, 0.16)',
    rimColors: ['#C4BCFF', '#6F5EE8', '#23194F'],
    logo: require('../../assets/brands/concilio-logo.jpg'),
    logoBg: '#FFFFFF',
    logoAspect: 'square',
    agentName: 'Concilio AI',
    agentConfirmed: false,
    agentTitle: 'Live Strategist & PA (Name TBD)',
    agentGreeting:
      'Live internet mode active. Ask me about global markets, current affairs, advisory trends, competitors, or strategy for Concilio.',
    agentQuickPrompts: [
      'Latest India business news',
      'Global consulting trends 2026',
      'RBI monetary policy update',
    ],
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
    accent: '#BC7BEB',
    accentDeep: '#5C2B82',
    softTint: 'rgba(188, 123, 235, 0.18)',
    rimColors: ['#E6C6FA', '#9A54CC', '#36154D'],
    logo: require('../../assets/brands/lavender-atelier-crest.png'),
    logoBg: '#FDFBF2',
    logoAspect: 'square',
    agentName: 'Bob',
    agentConfirmed: true,
    agentTitle: 'Lavender Atelier Live Strategist & PA',
    agentGreeting:
      'Hi, I’m Bob — live strategist for Lavender Atelier (Handcrafted with care). Ask me anything across the globe: current trends, news, luxury gifting ideas, or market research.',
    agentQuickPrompts: [
      'India luxury gifting trends',
      'Latest artisanal retail news',
      'Instagram reel trends today',
    ],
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
    accent: '#D8C299',
    accentDeep: '#7A633A',
    softTint: 'rgba(216, 194, 153, 0.16)',
    rimColors: ['#F4E7C9', '#B99B67', '#4A3A1E'],
    logo: require('../../assets/brands/nexus-kronos-logo.jpg'),
    logoBg: '#FFFFFF',
    logoAspect: 'wide',
    agentName: 'Nexus AI',
    agentConfirmed: false,
    agentTitle: 'Live Strategist & PA (Name TBD)',
    agentGreeting:
      'Live internet mode active. Ask me about corporate compliance updates, tax reforms, BSE market news, or global regulatory affairs for Nexus Kronos.',
    agentQuickPrompts: [
      'Latest India corporate tax news',
      'BSE Sensex market update today',
      'SEBI compliance updates',
    ],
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
