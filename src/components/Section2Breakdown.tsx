import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FastForward,
  Instagram,
  SkipForward,
} from 'lucide-react';
import { InspirationTemplate, TemplateFeedback } from '../types';
import {
  DISLIKE_OPTIONS,
  LIKE_OPTIONS,
  PILLAR_MAP,
} from '../data/questions';
import { ToggleSwitch } from './ToggleSwitch';
import { InstagramEmbedFrame } from './InstagramEmbedFrame';
import { shouldUseLiveEmbed } from '../data/templates';

interface Section2BreakdownProps {
  selectedTemplates: InspirationTemplate[];
  feedbackMap: Record<string, TemplateFeedback>;
  onUpdateFeedback: (id: string, patch: Partial<TemplateFeedback>) => void;
  onSkipEntireSection: () => void;
  onBackToSection1: () => void;
  onFinishBreakdown: () => void;
}

const EMPTY_FEEDBACK: TemplateFeedback = {
  liked: [],
  likedOther: '',
  disliked: [],
  dislikedOther: '',
  comments: '',
  status: 'pending',
};

export function Section2Breakdown({
  selectedTemplates,
  feedbackMap,
  onUpdateFeedback,
  onSkipEntireSection,
  onBackToSection1,
  onFinishBreakdown,
}: Section2BreakdownProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    if (activeIndex >= selectedTemplates.length && selectedTemplates.length > 0) {
      setActiveIndex(selectedTemplates.length - 1);
    }
  }, [activeIndex, selectedTemplates.length]);

  if (selectedTemplates.length === 0) {
    return (
      <div className="breakdown-card" style={{ textAlign: 'center', padding: '48px 28px' }}>
        <h2 className="breakdown-title" style={{ marginBottom: 18 }}>No templates selected</h2>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={onBackToSection1}>
            <ArrowLeft size={16} /> Back
          </button>
          <button type="button" className="btn-primary" onClick={onFinishBreakdown}>
            Continue <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const doneCount = selectedTemplates.filter((t) => feedbackMap[t.id]?.status === 'done').length;
  const skippedCount = selectedTemplates.filter(
    (t) => feedbackMap[t.id]?.status === 'skipped',
  ).length;
  const remainingCount = selectedTemplates.length - doneCount - skippedCount;

  // Summary page shown after reaching the end of selected templates
  if (showSummary) {
    return (
      <section className="breakdown-card" style={{ textAlign: 'center', padding: '40px 28px' }}>
        <h1 className="breakdown-title" style={{ marginBottom: 22 }}>Breakdown Summary</h1>

        <div className="summary-grid" style={{ maxWidth: 520, marginBottom: 28 }}>
          <div className="summary-stat">
            <div className="summary-stat-val" style={{ color: 'var(--success)' }}>{doneCount}</div>
            <div className="summary-stat-label">Done</div>
          </div>
          <div className="summary-stat">
            <div className="summary-stat-val" style={{ color: 'var(--warn)' }}>{skippedCount}</div>
            <div className="summary-stat-label">Skipped</div>
          </div>
          <div className="summary-stat">
            <div className="summary-stat-val">{remainingCount}</div>
            <div className="summary-stat-label">Remaining</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setShowSummary(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <ArrowLeft size={16} /> Review Templates
          </button>
          <button type="button" className="btn-primary" onClick={onFinishBreakdown}>
            Continue to Section 3 <ArrowRight size={17} />
          </button>
        </div>
      </section>
    );
  }

  const currentTemplate = selectedTemplates[activeIndex] ?? selectedTemplates[0];
  const currentFeedback = feedbackMap[currentTemplate.id] ?? EMPTY_FEEDBACK;
  const pillar = PILLAR_MAP[currentTemplate.pillar];
  const hasLiveEmbed = shouldUseLiveEmbed(currentTemplate);

  const allLiked = LIKE_OPTIONS.every((o) => currentFeedback.liked.includes(o.id));
  const allDisliked = DISLIKE_OPTIONS.every((o) => currentFeedback.disliked.includes(o.id));

  const toggleLike = (optionId: string) => {
    const next = currentFeedback.liked.includes(optionId)
      ? currentFeedback.liked.filter((id) => id !== optionId)
      : [...currentFeedback.liked, optionId];
    onUpdateFeedback(currentTemplate.id, { liked: next });
  };

  const toggleDislike = (optionId: string) => {
    const next = currentFeedback.disliked.includes(optionId)
      ? currentFeedback.disliked.filter((id) => id !== optionId)
      : [...currentFeedback.disliked, optionId];
    onUpdateFeedback(currentTemplate.id, { disliked: next });
  };

  const advance = () => {
    if (activeIndex < selectedTemplates.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      setShowSummary(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveAndNext = () => {
    onUpdateFeedback(currentTemplate.id, { status: 'done' });
    advance();
  };

  const handleSkipCurrent = () => {
    onUpdateFeedback(currentTemplate.id, { status: 'skipped' });
    advance();
  };

  // Clicking ">" naturally skips the current template if it hasn't been completed yet
  const handleRightArrow = () => {
    if (currentFeedback.status !== 'done') {
      onUpdateFeedback(currentTemplate.id, { status: 'skipped' });
    }
    advance();
  };

  const isLast = activeIndex === selectedTemplates.length - 1;

  return (
    <div>
      {/* Counters + Skip Entire Section */}
      <div className="breakdown-top-bar">
        <div className="status-pills">
          <span className="status-pill done">
            <CheckCircle2 size={14} /> {doneCount} Done
          </span>
          <span className="status-pill skipped">
            <SkipForward size={14} /> {skippedCount} Skipped
          </span>
          <span className="status-pill remaining">
            <Clock size={14} /> {remainingCount} Remaining
          </span>
        </div>

        <button type="button" className="btn-ghost" onClick={onSkipEntireSection}>
          <FastForward size={15} /> Skip Entire Breakdown
        </button>
      </div>

      {/* Main Breakdown Card */}
      <section className="breakdown-card">
        <div className="breakdown-header">
          <h1 className="breakdown-title">Template Breakdown</h1>
          <p className="breakdown-subtitle">
            {activeIndex + 1} of {selectedTemplates.length} · @{currentTemplate.creatorHandle}
          </p>
        </div>

        {selectedTemplates.length > 1 && (
          <div className="thumb-strip" role="tablist" aria-label="Selected templates">
            {selectedTemplates.map((tpl, idx) => {
              const st = feedbackMap[tpl.id]?.status ?? 'pending';
              return (
                <button
                  key={tpl.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  className={`thumb-chip ${idx === activeIndex ? 'active' : ''} ${
                    st === 'done' ? 'done' : st === 'skipped' ? 'skipped' : ''
                  }`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {st === 'done' && idx !== activeIndex && <Check size={12} strokeWidth={3} />}
                  <span>#{idx + 1}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Centered Template Stage with Previous / Next arrows */}
        <div className="breakdown-stage">
          <button
            type="button"
            className="stage-nav-btn"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            aria-label="Previous template"
          >
            <span className="stage-arrow-box">
              <ChevronLeft size={22} />
            </span>
            <span className="stage-nav-label">Previous</span>
          </button>

          <div className={`stage-preview-frame ${hasLiveEmbed ? 'is-embed' : ''}`}>
            {hasLiveEmbed ? (
              <InstagramEmbedFrame
                shortcode={currentTemplate.embedShortcode!}
                embedType={currentTemplate.embedType}
                creatorHandle={currentTemplate.creatorHandle}
                title={currentTemplate.title}
              />
            ) : currentTemplate.imageUrl ? (
              <>
                <img src={currentTemplate.imageUrl} alt={currentTemplate.title} />
                <span className="stage-pillar-overlay">Pillar: {pillar.label}</span>
              </>
            ) : (
              <div className="tpl-placeholder">
                <div className="tpl-placeholder-icon">
                  <Instagram size={26} />
                </div>
                <div className="tpl-placeholder-title">{pillar.label}</div>
                <div className="tpl-placeholder-note">@{currentTemplate.creatorHandle}</div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="stage-nav-btn"
            onClick={handleRightArrow}
            aria-label={isLast ? 'Finish breakdown' : 'Skip to next template'}
          >
            <span className="stage-arrow-box">
              <ChevronRight size={22} />
            </span>
            <span className="stage-nav-label">{isLast ? 'Summary' : 'Skip'}</span>
          </button>
        </div>

        {/* 1. LIKE MCQ */}
        <div className="mcq-box">
          <div className="mcq-header">
            <h2 className="mcq-title">1. What did you LIKE about this template?</h2>
            <ToggleSwitch
              checked={allLiked}
              onChange={(next) =>
                onUpdateFeedback(currentTemplate.id, {
                  liked: next ? LIKE_OPTIONS.map((o) => o.id) : [],
                })
              }
            />
          </div>

          <div className="checkbox-grid">
            {LIKE_OPTIONS.map((opt) => {
              const checked = currentFeedback.liked.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`check-option ${checked ? 'checked' : ''}`}
                  onClick={() => toggleLike(opt.id)}
                >
                  <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                  <span className="check-label">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="other-inline-wrap">
            <span className="other-inline-label">Other:</span>
            <input
              type="text"
              className="text-input"
              placeholder="Other..."
              value={currentFeedback.likedOther}
              onChange={(e) =>
                onUpdateFeedback(currentTemplate.id, { likedOther: e.target.value })
              }
              style={{ padding: '9px 12px', fontSize: '0.88rem' }}
            />
          </div>
        </div>

        {/* 2. DISLIKE MCQ */}
        <div className="mcq-box">
          <div className="mcq-header">
            <h2 className="mcq-title">2. What did you NOT like about this template?</h2>
            <ToggleSwitch
              checked={allDisliked}
              onChange={(next) =>
                onUpdateFeedback(currentTemplate.id, {
                  disliked: next ? DISLIKE_OPTIONS.map((o) => o.id) : [],
                })
              }
            />
          </div>

          <div className="checkbox-grid">
            {DISLIKE_OPTIONS.map((opt) => {
              const checked = currentFeedback.disliked.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`check-option ${checked ? 'checked' : ''}`}
                  onClick={() => toggleDislike(opt.id)}
                >
                  <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                  <span className="check-label">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="other-inline-wrap">
            <span className="other-inline-label">Other:</span>
            <input
              type="text"
              className="text-input"
              placeholder="Other..."
              value={currentFeedback.dislikedOther}
              onChange={(e) =>
                onUpdateFeedback(currentTemplate.id, { dislikedOther: e.target.value })
              }
              style={{ padding: '9px 12px', fontSize: '0.88rem' }}
            />
          </div>
        </div>

        {/* Comments */}
        <div className="field-group" style={{ marginBottom: 24 }}>
          <label htmlFor="tpl-comments" className="field-label" style={{ fontSize: '0.96rem' }}>
            Your Comments / Additional Thoughts
            <span className="opt-tag">(Optional)</span>
          </label>
          <textarea
            id="tpl-comments"
            className="textarea-input"
            placeholder="Any notes..."
            value={currentFeedback.comments}
            onChange={(e) =>
              onUpdateFeedback(currentTemplate.id, { comments: e.target.value })
            }
          />
        </div>

        {/* Action buttons */}
        <div className="form-nav-footer" style={{ marginTop: 0 }}>
          <button type="button" className="btn-secondary" onClick={onBackToSection1}>
            <ArrowLeft size={16} /> Back
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-ghost" onClick={handleSkipCurrent}>
              <SkipForward size={15} /> Skip
            </button>
            <button type="button" className="btn-primary" onClick={handleSaveAndNext}>
              {isLast ? 'Save & View Summary' : 'Save & Next'}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
