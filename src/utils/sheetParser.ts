import { Pillar } from '../types';
import {
  APPROVAL_OPTIONS,
  AUTOPOST_OPTIONS,
  AVOID_OPTIONS,
  DISLIKE_OPTIONS,
  GOAL_OPTIONS,
  LIKE_OPTIONS,
} from '../data/questions';

export interface ParsedTemplateItem {
  pillar: Pillar;
  title: string;
  handle: string;
  status: 'reviewed' | 'skipped';
  liked: string[];
  disliked: string[];
  notes: string;
}

export interface SheetResponse {
  id: string;
  submittedAt: string;
  clientName: string;
  handle: string;
  selectedCount: number;
  selectedTemplates: ParsedTemplateItem[];
  section2Skipped: boolean;
  q1Disagreed: string;
  q2Standout: string;
  q3EmphasizePillars: Pillar[];
  q3Other: string;
  q4AvoidPillars: Pillar[];
  q4AvoidItems: string[];
  q4Other: string;
  q5Goals: string[];
  q5Other: string;
  q6Challenge: string;
  q7Approval: string;
  q7Other: string;
  q8Autopost: string;
  q9Meeting: string;
  q10AnythingElse: string;
}

const LIKE_LABELS = Object.fromEntries(LIKE_OPTIONS.map((o) => [o.id, o.label]));
const DISLIKE_LABELS = Object.fromEntries(DISLIKE_OPTIONS.map((o) => [o.id, o.label]));
const AVOID_LABELS = Object.fromEntries(AVOID_OPTIONS.map((o) => [o.id, o.label]));
const GOAL_LABELS = Object.fromEntries(GOAL_OPTIONS.map((o) => [o.id, o.label]));
const APPROVAL_LABELS = Object.fromEntries(APPROVAL_OPTIONS.map((o) => [o.id, o.label]));
const AUTOPOST_LABELS = Object.fromEntries(AUTOPOST_OPTIONS.map((o) => [o.id, o.label]));

/** Full RFC-4180 CSV parser supporting quoted newlines and escaped double quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function splitCsvField(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function toPillar(raw: string): Pillar {
  const clean = raw.toLowerCase().trim();
  if (clean === 'proof' || clean === 'authority' || clean === 'personal' || clean === 'trends') {
    return clean;
  }
  return 'authority';
}

function mapTag(token: string, map: Record<string, string>): string {
  const trimmed = token.trim();
  if (trimmed.toLowerCase().startsWith('other:')) {
    return trimmed;
  }
  return map[trimmed] ?? trimmed;
}

function parseTemplateSelections(
  selectedRaw: string,
  breakdownRaw: string,
  section2Skipped: boolean,
): ParsedTemplateItem[] {
  const items: ParsedTemplateItem[] = [];
  const lookup = new Map<string, ParsedTemplateItem>();

  for (const line of selectedRaw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Matches "[AUTHORITY] Post Title (@creator)"
    const m = trimmed.match(/^\[([A-Za-z]+)\]\s*(.+?)\s*\(@([^)]+)\)$/);
    const item: ParsedTemplateItem = m
      ? {
          pillar: toPillar(m[1]),
          title: m[2].trim(),
          handle: m[3].trim(),
          status: section2Skipped ? 'skipped' : 'reviewed',
          liked: [],
          disliked: [],
          notes: '',
        }
      : {
          pillar: 'authority',
          title: trimmed,
          handle: '',
          status: section2Skipped ? 'skipped' : 'reviewed',
          liked: [],
          disliked: [],
          notes: '',
        };
    items.push(item);
    lookup.set(`${item.title} (@${item.handle})`.toLowerCase(), item);
  }

  for (const line of breakdownRaw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();

    const target = lookup.get(key.toLowerCase());
    if (!target) continue;

    if (rest.toLowerCase() === 'skipped') {
      target.status = 'skipped';
      continue;
    }

    target.status = 'reviewed';
    for (const part of rest.split('|').map((p) => p.trim())) {
      if (part.startsWith('Liked:')) {
        target.liked = splitCsvField(part.slice(6)).map((t) => mapTag(t, LIKE_LABELS));
      } else if (part.startsWith('Disliked:')) {
        target.disliked = splitCsvField(part.slice(9)).map((t) => mapTag(t, DISLIKE_LABELS));
      } else if (part.startsWith('Notes:')) {
        target.notes = part.slice(6).trim();
      }
    }
  }

  return items;
}

export function parseSheetResponses(csvText: string): SheetResponse[] {
  const rows = parseCsv(csvText);
  if (rows.length <= 1) return [];

  const dataRows = rows.slice(1).filter((r) => r.some((cell) => cell.trim() !== ''));

  return dataRows
    .map((r, idx): SheetResponse => {
      const get = (i: number) => (r[i] ?? '').trim();
      const section2Skipped = get(5).toLowerCase() === 'yes';
      const selectedTemplates = parseTemplateSelections(get(4), get(6), section2Skipped);
      const q4Raw = get(12);
      const q5Raw = get(14);
      const q7Raw = get(17);
      const q8Raw = get(19);

      return {
        id: `${get(0)}-${idx}`,
        submittedAt: get(0),
        clientName: get(1) || 'Unnamed Client',
        handle: get(2).replace(/^@+/, ''),
        selectedCount: Number(get(3)) || selectedTemplates.length,
        selectedTemplates,
        section2Skipped,
        q1Disagreed: get(7),
        q2Standout: get(8),
        q3EmphasizePillars: splitCsvField(get(9)).map(toPillar),
        q3Other: get(10),
        q4AvoidPillars: splitCsvField(get(11)).map(toPillar),
        q4AvoidItems: splitCsvField(q4Raw).map((t) => mapTag(t, AVOID_LABELS)),
        q4Other: get(13),
        q5Goals: splitCsvField(q5Raw).map((t) => mapTag(t, GOAL_LABELS)),
        q5Other: get(15),
        q6Challenge: get(16),
        q7Approval: q7Raw ? APPROVAL_LABELS[q7Raw] ?? q7Raw : '',
        q7Other: get(18),
        q8Autopost: q8Raw ? AUTOPOST_LABELS[q8Raw] ?? q8Raw : '',
        q9Meeting: get(20),
        q10AnythingElse: get(21),
      };
    })
    .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
}

export function formatReadableDate(iso: string): string {
  if (!iso) return 'Unknown date';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function buildReadableBrief(r: SheetResponse): string {
  const lines: string[] = [
    `CLIENT BRIEF: ${r.clientName}${r.handle ? ` (@${r.handle})` : ''}`,
    `Submitted: ${formatReadableDate(r.submittedAt)}`,
    `Next Meeting: ${r.q9Meeting || 'Not set'}`,
    ``,
    `STRATEGY`,
    r.q3EmphasizePillars.length
      ? `Emphasize Pillars: ${r.q3EmphasizePillars.join(', ')}${r.q3Other ? ` (${r.q3Other})` : ''}`
      : '',
    r.q4AvoidPillars.length || r.q4AvoidItems.length || r.q4Other
      ? `Avoid: ${[
          ...r.q4AvoidPillars.map((p) => `No ${p} pillar`),
          ...r.q4AvoidItems,
          r.q4Other,
        ]
          .filter(Boolean)
          .join('; ')}`
      : '',
    r.q5Goals.length || r.q5Other
      ? `Primary Goals: ${[...r.q5Goals, r.q5Other].filter(Boolean).join('; ')}`
      : '',
    r.q6Challenge ? `#1 Challenge: ${r.q6Challenge}` : '',
    r.q7Approval || r.q7Other
      ? `Approvals: ${[r.q7Approval, r.q7Other].filter(Boolean).join(' | ')}`
      : '',
    r.q8Autopost ? `Autoposting: ${r.q8Autopost}` : '',
    r.q1Disagreed ? `Disagreed With: ${r.q1Disagreed}` : '',
    r.q2Standout ? `Standout ("Aha"): ${r.q2Standout}` : '',
    r.q10AnythingElse ? `Other Notes: ${r.q10AnythingElse}` : '',
    ``,
    `SELECTED TEMPLATES (${r.selectedTemplates.length})`,
  ].filter((line) => line !== '');

  for (const t of r.selectedTemplates) {
    lines.push(`- [${t.pillar.toUpperCase()}] ${t.title}${t.handle ? ` (@${t.handle})` : ''}`);
    if (t.status === 'skipped') {
      lines.push(`  Skipped`);
    } else {
      if (t.liked.length) lines.push(`  Liked: ${t.liked.join(', ')}`);
      if (t.disliked.length) lines.push(`  Disliked: ${t.disliked.join(', ')}`);
      if (t.notes) lines.push(`  Notes: ${t.notes}`);
    }
  }

  return lines.join('\n');
}
