import { Check, ExternalLink, Plus, X } from 'lucide-react';
import { InspirationTemplate } from '../types';
import { PILLAR_MAP } from '../data/questions';
import { FormatIcon, formatLabel } from './TemplateCard';
import { InstagramEmbedFrame } from './InstagramEmbedFrame';

interface ImagePreviewModalProps {
  template: InspirationTemplate | null;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onClose: () => void;
}

export function ImagePreviewModal({
  template,
  selected,
  onToggleSelect,
  onClose,
}: ImagePreviewModalProps) {
  if (!template) return null;
  const pillar = PILLAR_MAP[template.pillar];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="modal-top" style={{ marginBottom: 12 }}>
          <div>
            <span
              className="pillar-badge"
              style={{ background: pillar.badgeBg, color: pillar.badgeText, marginBottom: 6 }}
            >
              {pillar.label}
            </span>
            <h3 className="section-heading" style={{ fontSize: '1.12rem' }}>
              {template.title}
            </h3>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
              @{template.creatorHandle} ·{' '}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <FormatIcon format={template.format} /> {formatLabel(template)}
              </span>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close preview">
            <X size={17} />
          </button>
        </div>

        <div
          style={{
            borderRadius: 16,
            overflow: 'hidden',
            border: '1.5px solid var(--line)',
            marginBottom: 14,
            background: '#fff',
            height: template.embedShortcode ? 440 : 'auto',
          }}
        >
          {template.embedShortcode ? (
            <InstagramEmbedFrame
              shortcode={template.embedShortcode}
              embedType={template.embedType}
              creatorHandle={template.creatorHandle}
              title={template.title}
            />
          ) : (
            template.imageUrl && (
              <img
                src={template.imageUrl}
                alt={template.title}
                style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', display: 'block' }}
              />
            )
          )}
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
          {template.captionPreview}
        </p>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className={`select-tpl-btn ${selected ? 'selected' : ''}`}
            onClick={() => onToggleSelect(template.id)}
          >
            {selected ? <Check size={16} strokeWidth={2.8} /> : <Plus size={16} strokeWidth={2.4} />}
            {selected ? 'Selected' : 'Select Template'}
          </button>
          {template.instagramUrl && (
            <a
              href={template.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ padding: '9px 14px', fontSize: '0.84rem' }}
            >
              Instagram <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
