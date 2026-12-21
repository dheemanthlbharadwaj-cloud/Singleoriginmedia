import { Pillar } from '../types';

export interface PillarMeta {
  id: Pillar;
  label: string;
  longDesc: string;
  badgeBg: string;
  badgeText: string;
  accent: string;
}

export const PILLARS: PillarMeta[] = [
  {
    id: 'proof',
    label: 'Proof',
    longDesc: 'Results, testimonials, case studies, behind-the-scenes wins',
    badgeBg: '#F9E6EA',
    badgeText: '#8A162C',
    accent: '#9E1B32',
  },
  {
    id: 'authority',
    label: 'Authority',
    longDesc: 'Expertise, tips, opinions, myth-busting, frameworks',
    badgeBg: '#F4EAE6',
    badgeText: '#6F2A22',
    accent: '#7D1E2E',
  },
  {
    id: 'personal',
    label: 'Personal',
    longDesc: 'Story, values, day-in-the-life, personality, relatable moments',
    badgeBg: '#FBF0E4',
    badgeText: '#7A4620',
    accent: '#B05D2A',
  },
  {
    id: 'trends',
    label: 'Trends',
    longDesc: 'Timely formats, cultural commentary, relatable hooks',
    badgeBg: '#EFEAF6',
    badgeText: '#56376E',
    accent: '#7A4B8A',
  },
];

export const PILLAR_MAP: Record<Pillar, PillarMeta> = PILLARS.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<Pillar, PillarMeta>,
);

export interface BreakdownOption {
  id: string;
  label: string;
}

export const LIKE_OPTIONS: BreakdownOption[] = [
  { id: 'hook', label: 'Hook / opening grabs attention' },
  { id: 'pacing', label: 'Flow & easy pacing' },
  { id: 'visual', label: 'Visual style & aesthetic' },
  { id: 'tone', label: 'Tone of voice (warm / relatable)' },
  { id: 'format', label: 'Format & layout structure' },
  { id: 'story', label: 'Storytelling & emotional angle' },
  { id: 'value', label: 'Value & educational clarity' },
  { id: 'editing', label: 'Typography & graphic design' },
  { id: 'cta', label: 'Call to action (CTA)' },
];

export const DISLIKE_OPTIONS: BreakdownOption[] = [
  { id: 'hook_slow', label: 'Hook feels too slow / forced' },
  { id: 'pacing_off', label: 'Drags on or feels too rushed' },
  { id: 'visual_mismatch', label: "Visual style doesn't fit my brand" },
  { id: 'tone_off', label: 'Tone feels too salesy / stiff' },
  { id: 'too_much_effort', label: 'Too much effort to produce' },
  { id: 'cluttered', label: 'Layout feels too cluttered' },
  { id: 'hard_to_read', label: 'Captions hard to read / wordy' },
  { id: 'generic', label: 'Message feels too generic' },
  { id: 'cta_pushy', label: 'CTA feels abrupt / pushy' },
];

export const AVOID_OPTIONS = [
  { id: 'no_face', label: 'Showing my face on camera (prefer faceless / B-roll)' },
  { id: 'no_cringe_trends', label: 'Cringey trends (dancing, lip-syncing, skits)' },
  { id: 'no_slang_memes', label: 'Slang, memes, or overly casual humor' },
  { id: 'no_hard_sell', label: 'Hard-selling or pushy promotional tones' },
  { id: 'no_sensitive_topics', label: 'Specific topics (pricing, politics, competitors, note below)' },
  { id: 'no_extreme_aesthetic', label: 'Overly corporate or overly raw aesthetics' },
];

export const GOAL_OPTIONS = [
  { id: 'reach', label: 'Grow followers & reach' },
  { id: 'trust', label: 'Build trust & authority' },
  { id: 'leads', label: 'Get more DMs, inquiries, or sales' },
  { id: 'community', label: 'Build an engaged community' },
  { id: 'aesthetic', label: 'Keep a cohesive, consistent feed' },
];

export const APPROVAL_OPTIONS = [
  { id: 'every_post', label: 'Approve every post before it goes out' },
  { id: 'monthly_calendar', label: 'Approve monthly calendar / ideas, then go ahead' },
  { id: 'full_freedom', label: 'Full creative freedom, I trust your judgment!' },
];

export const AUTOPOST_OPTIONS = [
  { id: 'yes', label: "Yes, I'd love autoposting once the contract starts" },
  { id: 'no', label: "No, I'll review and post everything manually" },
  { id: 'unsure', label: "Unsure for now, let's discuss on our next call" },
];

export const TIME_SLOT_OPTIONS = [
  'Morning (9–12 PM)',
  'Afternoon (1–5 PM)',
  'Evening (6–9 PM)',
  'Flexible',
];
