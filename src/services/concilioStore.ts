import AsyncStorage from '@react-native-async-storage/async-storage';

export type LeadStage = 'past' | 'current' | 'future';

export interface ConcilioLead {
  id: string;
  company: string;
  contactName: string;
  role: string; // e.g., Consultant Architect, Principal Designer, Developer
  stage: LeadStage;
  valueInr: number;
  source: string;
  nextAction: string;
  notes: string;
  updatedAt: string;
}

export interface ConcilioMeeting {
  id: string;
  title: string;
  withWho: string;
  dateIso: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string;
  notes: string;
}

export type LinkedInSlot = 'morning' | 'evening';
export type PostStatus = 'pending' | 'approved' | 'scheduled' | 'posted';

export interface LinkedInPostDraft {
  id: string;
  dateIso: string;
  slot: LinkedInSlot;
  headline: string;
  body: string;
  hashtags: string;
  status: PostStatus;
}

const LEADS_KEY = '@clank/concilio/leads/v1';
const MEETINGS_KEY = '@clank/concilio/meetings/v1';
const LINKEDIN_KEY = '@clank/concilio/linkedin/v1';

const SEED_LEADS: ConcilioLead[] = [
  {
    id: 'ld-cur-1',
    company: 'Sample Architectural Studio',
    contactName: 'Principal Architect',
    role: 'Consultant Architect',
    stage: 'current',
    valueInr: 450000,
    source: 'Referral / BD Sheet (Import ready)',
    nextAction: 'Send strategy review proposal',
    notes: 'Replace with your live Google Sheet rows via Import CSV or Settings URL.',
    updatedAt: new Date().toISOString().slice(0, 10),
  },
  {
    id: 'ld-fut-1',
    company: 'Future Pipeline — Target Developers',
    contactName: 'BD Prospect',
    role: 'Real Estate Developer',
    stage: 'future',
    valueInr: 800000,
    source: 'Web Lead Finder',
    nextAction: 'Run internet outreach research',
    notes: 'Use the Live Lead Finder below to discover architects & consultants online.',
    updatedAt: new Date().toISOString().slice(0, 10),
  },
  {
    id: 'ld-past-1',
    company: 'Archived Sample Engagement',
    contactName: 'Past Client',
    role: 'Consultant',
    stage: 'past',
    valueInr: 250000,
    source: 'Historical BD Tracker',
    nextAction: 'Quarterly check-in',
    notes: 'Import your past ChatGPT BD sheet to populate full history here.',
    updatedAt: new Date().toISOString().slice(0, 10),
  },
];

const SEED_MEETINGS: ConcilioMeeting[] = [
  {
    id: 'mt-1',
    title: 'BD Strategy Review',
    withWho: 'Internal Strategy Sync',
    dateIso: new Date().toISOString().slice(0, 10),
    time: '11:00',
    location: 'Google Meet',
    notes: 'Review current leads, consultant architect outreach & LinkedIn approval.',
  },
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

const SEED_LINKEDIN: LinkedInPostDraft[] = [
  {
    id: 'li-am-1',
    dateIso: todayIso(),
    slot: 'morning',
    headline: 'Morning Post (9:00 AM IST)',
    body: 'Strong strategy starts with clarity before speed. When working with consultant architects and growing teams, aligning scope and expectations early saves months of costly rework.\n\nWhat is the one bottleneck you are solving this quarter?',
    hashtags: '#Concilio #BusinessStrategy #Architecture #Leadership',
    status: 'pending',
  },
  {
    id: 'li-pm-1',
    dateIso: todayIso(),
    slot: 'evening',
    headline: 'Evening Post (6:30 PM IST)',
    body: 'Dream big — but execute with disciplined systems. From lead discovery to client governance, consistent follow-through compounds faster than one-off campaigns.\n\nReady to elevate your Q1 pipeline? Let’s connect.',
    hashtags: '#DreamBig #GrowthStrategy #B2BIndia #Concilio',
    status: 'pending',
  },
];

export async function loadConcilioLeads(): Promise<ConcilioLead[]> {
  try {
    const raw = await AsyncStorage.getItem(LEADS_KEY);
    if (!raw) return SEED_LEADS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_LEADS;
  } catch {
    return SEED_LEADS;
  }
}

export async function saveConcilioLeads(leads: ConcilioLead[]): Promise<void> {
  await AsyncStorage.setItem(LEADS_KEY, JSON.stringify(leads));
}

export async function loadConcilioMeetings(): Promise<ConcilioMeeting[]> {
  try {
    const raw = await AsyncStorage.getItem(MEETINGS_KEY);
    if (!raw) return SEED_MEETINGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_MEETINGS;
  } catch {
    return SEED_MEETINGS;
  }
}

export async function saveConcilioMeetings(meetings: ConcilioMeeting[]): Promise<void> {
  await AsyncStorage.setItem(MEETINGS_KEY, JSON.stringify(meetings));
}

export async function loadLinkedInDrafts(): Promise<LinkedInPostDraft[]> {
  try {
    const raw = await AsyncStorage.getItem(LINKEDIN_KEY);
    if (!raw) return SEED_LINKEDIN;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_LINKEDIN;
  } catch {
    return SEED_LINKEDIN;
  }
}

export async function saveLinkedInDrafts(drafts: LinkedInPostDraft[]): Promise<void> {
  await AsyncStorage.setItem(LINKEDIN_KEY, JSON.stringify(drafts));
}

export function buildGoogleCalendarUrl(meeting: ConcilioMeeting): string {
  const cleanDate = meeting.dateIso.replace(/-/g, '');
  const [hh, mm] = (meeting.time || '10:00').split(':');
  const startH = String(hh ?? '10').padStart(2, '0');
  const startM = String(mm ?? '00').padStart(2, '0');
  const endH = String(Math.min(23, Number(startH) + 1)).padStart(2, '0');
  const dates = `${cleanDate}T${startH}${startM}00/${cleanDate}T${endH}${startM}00`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `[Concilio] ${meeting.title}`,
    dates,
    details: `${meeting.withWho ? `With: ${meeting.withWho}\n` : ''}${meeting.notes || ''}`,
    location: meeting.location || 'Google Meet',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export async function triggerLinkedInWebhook(
  webhookUrl: string,
  post: LinkedInPostDraft
): Promise<{ ok: boolean; message: string }> {
  if (!webhookUrl.trim()) {
    return {
      ok: false,
      message: 'No LinkedIn / Power Automate webhook configured yet. Add it in Flight Deck Settings.',
    };
  }
  try {
    const res = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand: 'Concilio',
        platform: 'LinkedIn',
        slot: post.slot,
        date: post.dateIso,
        text: `${post.body}\n\n${post.hashtags}`,
        status: post.status,
        approvedAt: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      return { ok: false, message: `Webhook returned HTTP ${res.status}` };
    }
    return { ok: true, message: 'Approved post sent to your LinkedIn automation webhook.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Network error sending webhook.' };
  }
}

export function parseLeadsFromCsv(csvText: string): ConcilioLead[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = (keys: string[]) => header.findIndex((h) => keys.some((k) => h.includes(k)));

  const iCompany = idx(['company', 'firm', 'client', 'organization', 'name']);
  const iContact = idx(['contact', 'person', 'architect']);
  const iRole = idx(['role', 'type', 'category', 'title']);
  const iStage = idx(['stage', 'status']);
  const iValue = idx(['value', 'amount', 'budget', 'deal']);
  const iNotes = idx(['note', 'next', 'action', 'remark']);

  const out: ConcilioLead[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
    const company = cols[iCompany >= 0 ? iCompany : 0];
    if (!company) continue;
    const rawStage = (cols[iStage] ?? '').toLowerCase();
    const stage: LeadStage = rawStage.includes('past') || rawStage.includes('closed') || rawStage.includes('lost')
      ? 'past'
      : rawStage.includes('future') || rawStage.includes('prospect') || rawStage.includes('target')
        ? 'future'
        : 'current';
    const valueNum = Number(String(cols[iValue] ?? '0').replace(/[^0-9.]/g, '')) || 0;
    out.push({
      id: `imp-${Date.now()}-${i}`,
      company,
      contactName: cols[iContact] || 'TBD',
      role: cols[iRole] || 'Consultant Architect',
      stage,
      valueInr: valueNum,
      source: 'CSV / Sheet Import',
      nextAction: 'Review imported lead',
      notes: cols[iNotes] || '',
      updatedAt: todayIso(),
    });
  }
  return out;
}
