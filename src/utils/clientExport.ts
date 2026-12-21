import { PILLAR_MAP } from '../data/questions';
import { SheetResponse, formatReadableDate } from './sheetParser';

function makeSlug(r: SheetResponse): string {
  const base = (r.handle || r.clientName || 'client')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const datePart = r.submittedAt ? r.submittedAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
  return `single-origin-${base || 'client'}-${datePart}`;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsv(val: string): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeHtml(val: string): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Exports a single client's response as a clean, vertically structured CSV
 * (Profile & Strategy section followed by a Selected Templates breakdown table).
 */
export function downloadClientCsv(r: SheetResponse) {
  const rows: string[][] = [
    ['Section', 'Field', 'Response'],
    ['Client Info', 'Client Name', r.clientName],
    ['Client Info', 'Instagram Handle', r.handle ? `@${r.handle}` : ''],
    ['Client Info', 'Submitted At', formatReadableDate(r.submittedAt)],
    ['Client Info', 'Templates Selected', String(r.selectedTemplates.length)],
    ['Client Info', 'Section 2 Skipped', r.section2Skipped ? 'Yes' : 'No'],
    ['Strategy', 'Q1 Disagreed With', r.q1Disagreed],
    ['Strategy', 'Q2 Standout ("Aha")', r.q2Standout],
    ['Strategy', 'Q3 Emphasize Pillars', r.q3EmphasizePillars.map((p) => PILLAR_MAP[p].label).join(', ')],
    ['Strategy', 'Q3 Other', r.q3Other],
    ['Strategy', 'Q4 Avoid Pillars', r.q4AvoidPillars.map((p) => `No ${PILLAR_MAP[p].label} pillar`).join(', ')],
    ['Strategy', 'Q4 Avoid Items', r.q4AvoidItems.join('; ')],
    ['Strategy', 'Q4 Other', r.q4Other],
    ['Strategy', 'Q5 Primary Goals', r.q5Goals.join('; ')],
    ['Strategy', 'Q5 Other', r.q5Other],
    ['Strategy', 'Q6 #1 Challenge', r.q6Challenge],
    ['Strategy', 'Q7 Approval Style', r.q7Approval],
    ['Strategy', 'Q7 Other', r.q7Other],
    ['Strategy', 'Q8 Autoposting', r.q8Autopost],
    ['Strategy', 'Q9 Next Meeting', r.q9Meeting],
    ['Strategy', 'Q10 Anything Else', r.q10AnythingElse],
    [],
    ['Template #', 'Pillar', 'Template Title', 'Creator Handle', 'Status', 'Liked', 'Disliked', 'Notes'],
  ];

  r.selectedTemplates.forEach((t, idx) => {
    rows.push([
      String(idx + 1),
      PILLAR_MAP[t.pillar].label,
      t.title,
      t.handle ? `@${t.handle}` : '',
      t.status === 'skipped' ? 'Skipped' : 'Reviewed',
      t.liked.join('; '),
      t.disliked.join('; '),
      t.notes,
    ]);
  });

  // Include UTF-8 BOM so Excel displays all characters properly.
  const csv = '\uFEFF' + rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `${makeSlug(r)}.csv`);
}

/**
 * Exports a single client's response as a cleanly formatted Word-compatible (.doc) file
 * that opens cleanly in Microsoft Word, Google Docs, and LibreOffice Writer.
 */
export function downloadClientDoc(r: SheetResponse) {
  const reviewedCount = r.selectedTemplates.filter((t) => t.status === 'reviewed').length;
  const skippedCount = r.selectedTemplates.filter((t) => t.status === 'skipped').length;

  const emphasizeText = [
    ...r.q3EmphasizePillars.map((p) => PILLAR_MAP[p].label),
    r.q3Other,
  ]
    .filter(Boolean)
    .join(', ');

  const avoidText = [
    ...r.q4AvoidPillars.map((p) => `No ${PILLAR_MAP[p].label} pillar`),
    ...r.q4AvoidItems,
    r.q4Other,
  ]
    .filter(Boolean)
    .join('; ');

  const goalsText = [...r.q5Goals, r.q5Other].filter(Boolean).join('; ');
  const approvalText = [r.q7Approval, r.q7Other].filter(Boolean).join(' | ');

  const templateRowsHtml = r.selectedTemplates
    .map((t, idx) => {
      const statusBg = t.status === 'skipped' ? '#FDF4E4' : '#EAF5EF';
      const statusColor = t.status === 'skipped' ? '#9C6218' : '#2A7052';
      const statusLabel = t.status === 'skipped' ? 'Skipped' : 'Reviewed';
      const details: string[] = [];
      if (t.liked.length) {
        details.push(
          `<div style="margin-bottom:4px;"><strong style="color:#2A7052;">Liked:</strong> ${escapeHtml(
            t.liked.join(', '),
          )}</div>`,
        );
      }
      if (t.disliked.length) {
        details.push(
          `<div style="margin-bottom:4px;"><strong style="color:#9E1B32;">Disliked:</strong> ${escapeHtml(
            t.disliked.join(', '),
          )}</div>`,
        );
      }
      if (t.notes) {
        details.push(
          `<div style="margin-top:4px;padding:6px 8px;background:#FAF5EE;border-left:3px solid #9E1B32;"><strong>Notes:</strong> ${escapeHtml(
            t.notes,
          )}</div>`,
        );
      }
      if (details.length === 0) {
        details.push(
          `<span style="color:#8A7679;font-style:italic;">${
            t.status === 'skipped' ? 'Skipped during breakdown' : 'No specific tags selected'
          }</span>`,
        );
      }

      return `
        <tr>
          <td style="padding:9px 8px;border:1px solid #E2D5C7;vertical-align:top;width:36px;text-align:center;font-weight:bold;color:#9E1B32;">${
            idx + 1
          }</td>
          <td style="padding:9px 10px;border:1px solid #E2D5C7;vertical-align:top;width:90px;">
            <span style="display:inline-block;padding:2px 8px;background:${
              PILLAR_MAP[t.pillar].badgeBg
            };color:${
              PILLAR_MAP[t.pillar].badgeText
            };font-size:9pt;font-weight:bold;">${escapeHtml(PILLAR_MAP[t.pillar].label)}</span>
          </td>
          <td style="padding:9px 10px;border:1px solid #E2D5C7;vertical-align:top;">
            <div style="font-weight:bold;color:#2B1A1D;margin-bottom:2px;">${escapeHtml(t.title)}</div>
            <div style="font-size:9pt;color:#9E1B32;">${t.handle ? `@${escapeHtml(t.handle)}` : ''}</div>
          </td>
          <td style="padding:9px 8px;border:1px solid #E2D5C7;vertical-align:top;width:78px;text-align:center;">
            <span style="display:inline-block;padding:2px 8px;background:${statusBg};color:${statusColor};font-size:8.5pt;font-weight:bold;">${statusLabel}</span>
          </td>
          <td style="padding:9px 10px;border:1px solid #E2D5C7;vertical-align:top;font-size:9.5pt;">
            ${details.join('')}
          </td>
        </tr>
      `;
    })
    .join('');

  const strategyRow = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 12px;border:1px solid #E2D5C7;background:#FAF5EE;font-weight:bold;color:#5A4347;width:210px;vertical-align:top;">${escapeHtml(
        label,
      )}</td>
      <td style="padding:8px 12px;border:1px solid #E2D5C7;color:#2B1A1D;vertical-align:top;">${
        value
          ? escapeHtml(value).replace(/\n/g, '<br/>')
          : '<span style="color:#9A8689;font-style:italic;">Not specified</span>'
      }</td>
    </tr>
  `;

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>Client Content Brief: ${escapeHtml(r.clientName)}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }
    body {
      font-family: Calibri, Arial, sans-serif;
      font-size: 10.5pt;
      color: #2B1A1D;
      line-height: 1.45;
      margin: 0;
    }
    h1 {
      font-size: 20pt;
      color: #9E1B32;
      margin: 0 0 4px 0;
    }
    h2 {
      font-size: 13pt;
      color: #9E1B32;
      margin: 22px 0 8px 0;
      padding-bottom: 4px;
      border-bottom: 2px solid #9E1B32;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
    }
    p {
      margin: 0 0 8px 0;
    }
  </style>
</head>
<body>
  <table style="border:none;margin-bottom:16px;">
    <tr>
      <td style="padding:14px 18px;background:#9E1B32;color:#FFFFFF;border:none;">
        <div style="font-size:9pt;letter-spacing:1px;text-transform:uppercase;opacity:0.9;">Single Origin Media (@singleoriginmedia.sg)</div>
        <div style="font-size:20pt;font-weight:bold;margin-top:2px;">Client Content Brief</div>
        <div style="font-size:11pt;margin-top:4px;">${escapeHtml(r.clientName)}${
          r.handle ? ` &middot; @${escapeHtml(r.handle)}` : ''
        }</div>
      </td>
    </tr>
  </table>

  <table>
    <tr>
      <td style="padding:10px 12px;border:1px solid #E2D5C7;background:#FAF5EE;width:25%;text-align:center;">
        <div style="font-size:15pt;font-weight:bold;color:#9E1B32;">${r.selectedTemplates.length}</div>
        <div style="font-size:8.5pt;color:#654E52;">Templates Picked</div>
      </td>
      <td style="padding:10px 12px;border:1px solid #E2D5C7;background:#FAF5EE;width:25%;text-align:center;">
        <div style="font-size:15pt;font-weight:bold;color:#2A7052;">${reviewedCount}</div>
        <div style="font-size:8.5pt;color:#654E52;">Reviewed</div>
      </td>
      <td style="padding:10px 12px;border:1px solid #E2D5C7;background:#FAF5EE;width:25%;text-align:center;">
        <div style="font-size:15pt;font-weight:bold;color:#9C6218;">${skippedCount}</div>
        <div style="font-size:8.5pt;color:#654E52;">Skipped</div>
      </td>
      <td style="padding:10px 12px;border:1px solid #E2D5C7;background:#FAF5EE;width:25%;text-align:center;">
        <div style="font-size:10pt;font-weight:bold;color:#2B1A1D;">${escapeHtml(
          formatReadableDate(r.submittedAt),
        )}</div>
        <div style="font-size:8.5pt;color:#654E52;">Submitted</div>
      </td>
    </tr>
  </table>

  <h2>Strategy &amp; Next Steps</h2>
  <table>
    ${strategyRow('Next Online Meeting', r.q9Meeting)}
    ${strategyRow('Emphasize Pillars (Q3)', emphasizeText)}
    ${strategyRow('Avoid / Off-Limits (Q4)', avoidText)}
    ${strategyRow('Primary Goals (Q5)', goalsText)}
    ${strategyRow('#1 Challenge (Q6)', r.q6Challenge)}
    ${strategyRow('Approval Style (Q7)', approvalText)}
    ${strategyRow('Autoposting (Q8)', r.q8Autopost)}
    ${strategyRow('Disagreed With Analysis (Q1)', r.q1Disagreed)}
    ${strategyRow('Standout "Aha" Moment (Q2)', r.q2Standout)}
    ${strategyRow('Anything Else (Q10)', r.q10AnythingElse)}
  </table>

  <h2>Selected Templates &amp; Feedback (${r.selectedTemplates.length})</h2>
  ${
    r.section2Skipped
      ? '<p style="padding:8px 12px;background:#FDF4E4;border:1px solid #EDD2A4;color:#9C6218;font-weight:bold;">Note: Client skipped the entire Template Breakdown section.</p>'
      : ''
  }
  <table>
    <thead>
      <tr style="background:#9E1B32;color:#FFFFFF;">
        <th style="padding:8px;border:1px solid #9E1B32;font-size:9pt;">#</th>
        <th style="padding:8px;border:1px solid #9E1B32;font-size:9pt;text-align:left;">Pillar</th>
        <th style="padding:8px;border:1px solid #9E1B32;font-size:9pt;text-align:left;">Template</th>
        <th style="padding:8px;border:1px solid #9E1B32;font-size:9pt;">Status</th>
        <th style="padding:8px;border:1px solid #9E1B32;font-size:9pt;text-align:left;">Feedback &amp; Notes</th>
      </tr>
    </thead>
    <tbody>
      ${templateRowsHtml || '<tr><td colspan="5" style="padding:12px;border:1px solid #E2D5C7;text-align:center;color:#8A7679;">No templates selected.</td></tr>'}
    </tbody>
  </table>

  <p style="margin-top:20px;font-size:8.5pt;color:#917B7F;text-align:center;">
    Generated from Single Origin Media client onboarding responses.
  </p>
</body>
</html>`;

  const blob = new Blob(['\uFEFF', html], { type: 'application/msword;charset=utf-8' });
  triggerDownload(blob, `${makeSlug(r)}.doc`);
}
