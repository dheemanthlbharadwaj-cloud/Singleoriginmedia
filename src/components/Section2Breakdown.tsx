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
  getOptionLabel,
} from '../data/questions';
import { ToggleSwitch } from './ToggleSwitch';
import { InstagramEmbedFrame } from './InstagramEmbedFrame';
import { FormatIcon, formatLabel } from './TemplateCard';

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

  useEffect(() => {
    if (activeIndex >= selectedTemplates.length && selectedTemplates.length > 0) {
      setActiveIndex(selectedTemplates.length - 1);
    }
  }, [activeIndex, selectedTemplates.length]);

  if (selectedTemplates.length === 0) {
    return (
      <div className="breakdown-card" style={{ textAlign: 'center', padding: '48px 28px' }}>
        <h2 className="breakdown-title">No templates selected</h2>
        <p className="breakdown-subtitle" style={{ marginBottom: 22 }}>
          Go back to pick a few inspiration templates, or head straight to Section 3.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={onBackToSection1}>
            <ArrowLeft size={16} /> Back to Selection
          </button>
          <button type="button" className="btn-primary" onClick={onFinishBreakdown}>
            Go to Section 3 <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const currentTemplate = selectedTemplates[activeIndex] ?? selectedTemplates[0];
  const currentFeedback = feedbackMap[currentTemplate.id] ?? EMPTY_FEEDBACK;
  const pillar = PILLAR_MAP[currentTemplate.pillar];
  const isVideo = currentTemplate.format === 'reel';
  const hasLiveEmbed = Boolean(currentTemplate.embedShortcode);

  const visibleLikeOptions = isVideo ? LIKE_OPTIONS : LIKE_OPTIONS.filter((o) => !o.videoOnly);
  const visibleDislikeOptions = isVideo
    ? DISLIKE_OPTIONS
    : DISLIKE_OPTIONS.filter((o) => !o.videoOnly);

  const doneCount = selectedTemplates.filter((t) => feedbackMap[t.id]?.status === 'done').length;
  const skippedCount = selectedTemplates.filter(
    (t) => feedbackMap[t.id]?.status === 'skipped',
  ).length;
  const remainingCount = selectedTemplates.length - doneCount - skippedCount;

  const allLiked =
    visibleLikeOptions.length > 0 &&
    visibleLikeOptions.every((o) => currentFeedback.liked.includes(o.id));
  const allDisliked =
    visibleDislikeOptions.length > 0 &&
    visibleDislikeOptions.every((o) => currentFeedback.disliked.includes(o.id));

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

  const handleSaveAndNext = () => {
    onUpdateFeedback(currentTemplate.id, { status: 'done' });
    if (activeIndex < selectedTemplates.length - 1) {
      setActiveIndex(activeIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onFinishBreakdown();
    }
  };

  const handleSkipCurrent = () => {
    onUpdateFeedback(currentTemplate.id, { status: 'skipped' });
    if (activeIndex < selectedTemplates.length - 1) {
      setActiveIndex(activeIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onFinishBreakdown();
    }
  };

  const isLast = activeIndex === selectedTemplates.length - 1;

  return (
    <div>
      {/* Progress counters + Skip Entire Section */}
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
            Reviewing {activeIndex + 1} of {selectedTemplates.length}:{' '}
            <strong style={{ color: 'var(--maroon)' }}>{currentTemplate.title}</strong> · @
            {currentTemplate.creatorHandle}
          </p>
        </div>

        {/* Clickable quick-jump chips */}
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
                  title={tpl.title}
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
                <span className="stage-pillar-overlay">
                  Pillar: {pillar.label}
                </span>
              </>
            ) : (
              <div className="tpl-placeholder">
                <div className="tpl-placeholder-icon">
                  <Instagram size={26} />
                </div>
                <div className="tpl-placeholder-title">{currentTemplate.title}</div>
                <div className="tpl-placeholder-note">@{currentTemplate.creatorHandle}</div>
                <span className="pillar-badge" style={{ background: pillar.badgeBg, color: pillar.badgeText }}>
                  Pillar: {pillar.label}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="stage-nav-btn"
            disabled={isLast}
            onClick={() => setActiveIndex((i) => Math.min(selectedTemplates.length - 1, i + 1))}
          >
            <span className="stage-arrow-box">
              <ChevronRight size={22} />
            </span>
            <span className="stage-nav-label">Next</span>
          </button>
        </div>

        <div style={{ textAlign: 'center' }}>
          <span className="stage-format-note">
            <FormatIcon format={currentTemplate.format} />
            {formatLabel(currentTemplate)} ·{' '}
            {isVideo
              ? 'Showing all 10 video & audio options'
              : 'Tailored for carousel / static (audio option hidden)'}
          </span>
        </div>

        {/* 1. LIKE MCQ */}
        <div className="mcq-box">
          <div className="mcq-header">
            <h2 className="mcq-title">1. What did you LIKE about this template?</h2>
            <ToggleSwitch
              checked={allLiked}
              onChange={(next) =>
                onUpdateFeedback(currentTemplate.id, {
                  liked: next ? visibleLikeOptions.map((o) => o.id) : [],
                })
              }
            />
          </div>

          <div className="checkbox-grid">
            {visibleLikeOptions.map((opt) => {
              const checked = currentFeedback.liked.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`check-option ${checked ? 'checked' : ''}`}
                  onClick={() => toggleLike(opt.id)}
                >
                  <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                  <span className="check-label">
                    {getOptionLabel(opt, currentTemplate.format)}
                    {opt.videoOnly && <span className="video-tag">Video</span>}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="other-inline-wrap">
            <span className="other-inline-label">Other:</span>
            <input
              type="text"
              className="text-input"
              placeholder="Anything else you liked about this post?"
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
                  disliked: next ? visibleDislikeOptions.map((o) => o.id) : [],
                })
              }
            />
          </div>

          <div className="checkbox-grid">
            {visibleDislikeOptions.map((opt) => {
              const checked = currentFeedback.disliked.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`check-option ${checked ? 'checked' : ''}`}
                  onClick={() => toggleDislike(opt.id)}
                >
                  <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                  <span className="check-label">
                    {getOptionLabel(opt, currentTemplate.format)}
                    {opt.videoOnly && <span className="video-tag">Video</span>}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="other-inline-wrap">
            <span className="other-inline-label">Other:</span>
            <input
              type="text"
              className="text-input"
              placeholder="Anything else that felt off?"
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
            placeholder="Add any specific notes, ideas, or changes you'd want for your version of this template..."
            value={currentFeedback.comments}
            onChange={(e) =>
              onUpdateFeedback(currentTemplate.id, { comments: e.target.value })
            }
          />
        </div>

        {/* Action buttons */}
        <div className="form-nav-footer" style={{ marginTop: 0 }}>
          <button type="button" className="btn-secondary" onClick={onBackToSection1}>
            <ArrowLeft size={16} /> Edit Selection
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-ghost" onClick={handleSkipCurrent}>
              <SkipForward size={15} /> {isLast ? 'Skip & Continue' : 'Skip This Template'}
            </button>
            <button type="button" className="btn-primary" onClick={handleSaveAndNext}>
              {isLast ? 'Save & Continue to Section 3' : 'Save & Next Template'}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
