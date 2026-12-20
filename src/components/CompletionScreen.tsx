import {
  CheckCircle2,
  Copy,
  Download,
  FolderUp,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SavedSubmission } from '../types';

interface CompletionScreenProps {
  submission: SavedSubmission;
  onCopySummary: () => void;
  onDownloadJson: () => void;
  onStartOver: () => void;
}

export function CompletionScreen({
  submission,
  onCopySummary,
  onDownloadJson,
  onStartOver,
}: CompletionScreenProps) {
  const feedbackValues = Object.values(submission.templateFeedback);
  const doneCount = feedbackValues.filter((f) => f.status === 'done').length;

  return (
    <section className="complete-card">
      <div className="complete-icon">
        <CheckCircle2 size={36} />
      </div>

      <div className="hero-eyebrow" style={{ marginBottom: 10 }}>
        <Sparkles size={13} /> Saved for Single Origin Media
      </div>

      <h1 className="hero-title" style={{ marginBottom: 8 }}>
        Thank you for filling this out, <span>{submission.clientName || 'friend'}</span>!
      </h1>

      <p
        style={{
          maxWidth: 540,
          margin: '0 auto 24px',
          color: 'var(--ink-secondary)',
          fontSize: '1rem',
        }}
      >
        I&apos;ve got everything I need from our chat to start mapping out your content direction.
      </p>

      <div className="summary-grid">
        <div className="summary-stat">
          <div className="summary-stat-val">{submission.selectedTemplateIds.length}</div>
          <div className="summary-stat-label">Templates Picked</div>
        </div>
        <div className="summary-stat">
          <div className="summary-stat-val">
            {submission.section2SkippedAll ? 'Skipped' : doneCount}
          </div>
          <div className="summary-stat-label">Breakdowns Done</div>
        </div>
        <div className="summary-stat">
          <div className="summary-stat-val" style={{ fontSize: '1.1rem', paddingTop: 6 }}>
            {submission.nextMeetingDate || 'TBD'}
          </div>
          <div className="summary-stat-label">Next Online Call</div>
        </div>
      </div>

      <div className="next-step-box">
        <h3>
          <FolderUp size={18} /> Your Next Step
        </h3>
        <p style={{ margin: '0 0 10px', fontSize: '0.94rem', color: 'var(--ink)' }}>
          To get things moving before our next call, please send over your raw photos (and any
          existing brand assets or clips you want me to use). You can drop them in a{' '}
          <strong>Google Drive folder</strong> and share the link with me, or send them directly
          via chat!
        </p>
        <p style={{ margin: 0, fontWeight: 800, color: 'var(--maroon)' }}>
          Talk to you next week! ☕️
        </p>
      </div>

      <div className="complete-actions">
        <button type="button" className="btn-primary" onClick={onCopySummary}>
          <Copy size={16} /> Copy Response Summary
        </button>
        <button type="button" className="btn-secondary" onClick={onDownloadJson}>
          <Download size={16} /> Download JSON
        </button>
        <button type="button" className="btn-ghost" onClick={onStartOver}>
          <RotateCcw size={15} /> Start Another Form
        </button>
      </div>
    </section>
  );
}
