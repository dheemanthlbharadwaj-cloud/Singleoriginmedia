import { CheckCircle2, FolderUp, RotateCcw } from 'lucide-react';
import { SavedSubmission } from '../types';

interface CompletionScreenProps {
  submission: SavedSubmission;
  onStartOver: () => void;
}

export function CompletionScreen({ submission, onStartOver }: CompletionScreenProps) {
  return (
    <section className="complete-card">
      <div className="complete-icon">
        <CheckCircle2 size={36} />
      </div>

      <h1 className="hero-title" style={{ marginBottom: 8 }}>
        Thank you for filling this out!
      </h1>

      <p
        style={{
          maxWidth: 520,
          margin: '0 auto 24px',
          color: 'var(--ink-secondary)',
          fontSize: '1rem',
        }}
      >
        I&apos;ve got everything I need from our chat to start mapping out your direction.
      </p>

      <div className="next-step-box">
        <h3>
          <FolderUp size={18} /> Your Next Step
        </h3>
        <p style={{ margin: '0 0 10px', fontSize: '0.94rem', color: 'var(--ink)' }}>
          To get things moving before our next call, please send over your raw photos (and any
          existing brand assets/clips you want me to use). You can drop them in a{' '}
          <strong>Google Drive folder</strong> and share the link with me, or send them directly
          via chat!
        </p>
        <p style={{ margin: 0, fontWeight: 800, color: 'var(--maroon)' }}>
          Talk to you next week!
        </p>
      </div>

      {submission.nextMeetingLater && (
        <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', fontWeight: 700, marginBottom: 18 }}>
          Next meeting date: to be confirmed later.
        </p>
      )}

      <div className="complete-actions">
        <button type="button" className="btn-secondary" onClick={onStartOver}>
          <RotateCcw size={15} /> Start Another Form
        </button>
      </div>
    </section>
  );
}
