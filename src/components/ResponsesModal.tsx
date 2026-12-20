import { Copy, Download, FileSpreadsheet, Trash2, X } from 'lucide-react';
import { SavedSubmission } from '../types';
import { buildSummaryText, downloadCsv, downloadJson } from '../utils/summary';

interface ResponsesModalProps {
  open: boolean;
  submissions: SavedSubmission[];
  onClose: () => void;
  onClearAll: () => void;
  onNotify: (msg: string) => void;
}

export function ResponsesModal({
  open,
  submissions,
  onClose,
  onClearAll,
  onNotify,
}: ResponsesModalProps) {
  if (!open) return null;

  const copyOne = async (sub: SavedSubmission) => {
    try {
      await navigator.clipboard.writeText(buildSummaryText(sub));
      onNotify(`Copied summary for ${sub.clientName}!`);
    } catch {
      onNotify('Could not copy automatically.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <div>
            <h2 className="section-heading" style={{ fontSize: '1.3rem' }}>
              Saved Client Responses ({submissions.length})
            </h2>
            <p className="section-subtext">
              Submissions collected in this browser. Export as CSV for Excel/Google Sheets or copy
              a WhatsApp-ready summary anytime.
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </button>
        </div>

        {submissions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--ink-muted)' }}>
            <strong>No submissions yet.</strong>
            <p style={{ margin: '6px 0 0', fontSize: '0.88rem' }}>
              Once a client completes Section 3 and hits Submit, their responses will appear here.
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                onClick={() => {
                  downloadCsv(submissions);
                  onNotify('Exported CSV for Excel / Google Sheets.');
                }}
              >
                <FileSpreadsheet size={15} /> Export CSV
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                onClick={() => {
                  downloadJson(submissions, 'single-origin-responses.json');
                  onNotify('Exported all responses JSON.');
                }}
              >
                <Download size={15} /> Export JSON
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '8px 14px', fontSize: '0.82rem', marginLeft: 'auto' }}
                onClick={onClearAll}
              >
                <Trash2 size={14} /> Clear All
              </button>
            </div>

            <div style={{ maxHeight: 380, overflowY: 'auto' }}>
              {submissions.map((sub) => {
                const doneCount = Object.values(sub.templateFeedback).filter(
                  (f) => f.status === 'done',
                ).length;
                return (
                  <div key={sub.id} className="manage-row">
                    <div>
                      <strong style={{ fontSize: '0.94rem' }}>{sub.clientName}</strong>{' '}
                      <span style={{ color: 'var(--maroon)', fontWeight: 700, fontSize: '0.84rem' }}>
                        @{sub.instagramHandle}
                      </span>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                        {new Date(sub.submittedAt).toLocaleString()} ·{' '}
                        {sub.selectedTemplateIds.length} templates ·{' '}
                        {sub.section2SkippedAll ? 'Breakdown skipped' : `${doneCount} reviewed`} ·
                        Next call: {sub.nextMeetingDate || 'TBD'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="icon-text-btn"
                        onClick={() => copyOne(sub)}
                      >
                        <Copy size={13} /> Copy Summary
                      </button>
                      <button
                        type="button"
                        className="icon-text-btn"
                        onClick={() => downloadJson(sub, `response-${sub.instagramHandle}.json`)}
                      >
                        <Download size={13} /> JSON
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
