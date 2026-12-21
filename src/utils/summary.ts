import { SavedSubmission } from '../types';
import {
  APPROVAL_OPTIONS,
  AUTOPOST_OPTIONS,
  AVOID_OPTIONS,
  DISLIKE_OPTIONS,
  GOAL_OPTIONS,
  LIKE_OPTIONS,
} from '../data/questions';

export function getDatePlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function labelFor(options: { id: string; label: string }[], id: string): string {
  return options.find((o) => o.id === id)?.label ?? id;
}

export function buildSummaryText(sub: SavedSubmission): string {
  const lines: string[] = [
    `SINGLE ORIGIN MEDIA: CLIENT CONTENT BRIEF`,
    `Client: ${sub.clientName} (@${sub.instagramHandle})`,
    `Submitted: ${new Date(sub.submittedAt).toLocaleString()}`,
    ``,
    `1. SELECTED INSPIRATIONS (${sub.selectedTemplateTitles.length})`,
  ];

  for (const tpl of sub.selectedTemplateTitles) {
    lines.push(`- [${tpl.pillar.toUpperCase()}] ${tpl.title} (@${tpl.handle})`);
    const fb = sub.templateFeedback[tpl.id];
    if (fb && !sub.section2SkippedAll) {
      if (fb.status === 'skipped') {
        lines.push(`  Status: Skipped`);
      } else if (fb.liked.length || fb.disliked.length || fb.comments || fb.likedOther || fb.dislikedOther) {
        if (fb.liked.length || fb.likedOther) {
          const likes = [
            ...fb.liked.map((id) => labelFor(LIKE_OPTIONS, id)),
            ...(fb.likedOther ? [`Other: ${fb.likedOther}`] : []),
          ];
          lines.push(`  Liked: ${likes.join('; ')}`);
        }
        if (fb.disliked.length || fb.dislikedOther) {
          const dislikes = [
            ...fb.disliked.map((id) => labelFor(DISLIKE_OPTIONS, id)),
            ...(fb.dislikedOther ? [`Other: ${fb.dislikedOther}`] : []),
          ];
          lines.push(`  Disliked: ${dislikes.join('; ')}`);
        }
        if (fb.comments) lines.push(`  Notes: ${fb.comments}`);
      }
    }
  }

  lines.push(``);
  lines.push(`2. STRATEGY & NEXT STEPS`);
  if (sub.analysisDisagree) lines.push(`- Disagreed with: ${sub.analysisDisagree}`);
  if (sub.analysisStandout) lines.push(`- Stood out ("aha"): ${sub.analysisStandout}`);
  if (sub.emphasizePillars.length || sub.emphasizeOther) {
    lines.push(
      `- Emphasize pillars: ${[...sub.emphasizePillars, sub.emphasizeOther].filter(Boolean).join(', ')}`,
    );
  }
  if (sub.avoidPillars.length || sub.avoidItems.length || sub.avoidOther) {
    lines.push(
      `- Definitely avoid: ${[
        ...sub.avoidPillars.map((p) => `Pillar: ${p}`),
        ...sub.avoidItems.map((id) => labelFor(AVOID_OPTIONS, id)),
        sub.avoidOther,
      ]
        .filter(Boolean)
        .join('; ')}`,
    );
  }
  if (sub.primaryGoals.length || sub.primaryGoalOther) {
    lines.push(
      `- Primary goals: ${[
        ...sub.primaryGoals.map((id) => labelFor(GOAL_OPTIONS, id)),
        sub.primaryGoalOther,
      ]
        .filter(Boolean)
        .join('; ')}`,
    );
  }
  if (sub.biggestChallenge) lines.push(`- #1 challenge: ${sub.biggestChallenge}`);
  if (sub.approvalStyle || sub.approvalOther) {
    lines.push(
      `- Approvals: ${[
        sub.approvalStyle ? labelFor(APPROVAL_OPTIONS, sub.approvalStyle) : '',
        sub.approvalOther,
      ]
        .filter(Boolean)
        .join(' | ')}`,
    );
  }
  if (sub.autoposting) {
    lines.push(`- Autoposting: ${labelFor(AUTOPOST_OPTIONS, sub.autoposting)}`);
  }
  lines.push(
    `- Next meeting: ${
      sub.nextMeetingLater
        ? "I'll let you know at a later date"
        : `${sub.nextMeetingDate || 'TBD'}${sub.nextMeetingTime ? ` (${sub.nextMeetingTime})` : ''}`
    }`,
  );
  if (sub.anythingElse) lines.push(`- Anything else: ${sub.anythingElse}`);

  return lines.join('\n');
}

export function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeCsv(val: string): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function downloadCsv(submissions: SavedSubmission[]) {
  const headers = [
    'Submitted At',
    'Client Name',
    'Instagram Handle',
    'Selected Count',
    'Selected Templates',
    'Section 2 Skipped',
    'Emphasize Pillars',
    'Avoid Pillars',
    'Avoid Items',
    'Avoid Other',
    'Primary Goals',
    'Biggest Challenge',
    'Approval Style',
    'Autoposting',
    'Next Meeting Date',
    'Next Meeting Time',
    'Disagreed With',
    'Standout',
    'Anything Else',
  ];

  const rows = submissions.map((s) =>
    [
      s.submittedAt,
      s.clientName,
      `@${s.instagramHandle}`,
      String(s.selectedTemplateIds.length),
      s.selectedTemplateTitles.map((t) => `${t.title} (@${t.handle})`).join(' | '),
      s.section2SkippedAll ? 'Yes' : 'No',
      [...s.emphasizePillars, s.emphasizeOther].filter(Boolean).join('; '),
      s.avoidPillars.join('; '),
      s.avoidItems.map((id) => labelFor(AVOID_OPTIONS, id)).join('; '),
      s.avoidOther,
      [...s.primaryGoals.map((id) => labelFor(GOAL_OPTIONS, id)), s.primaryGoalOther]
        .filter(Boolean)
        .join('; '),
      s.biggestChallenge,
      s.approvalStyle ? labelFor(APPROVAL_OPTIONS, s.approvalStyle) : '',
      s.autoposting ? labelFor(AUTOPOST_OPTIONS, s.autoposting) : '',
      s.nextMeetingLater ? "I'll let you know at a later date" : s.nextMeetingDate,
      s.nextMeetingLater ? '' : s.nextMeetingTime,
      s.analysisDisagree,
      s.analysisStandout,
      s.anythingElse,
    ]
      .map(escapeCsv)
      .join(','),
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'single-origin-media-responses.csv';
  a.click();
  URL.revokeObjectURL(url);
}
