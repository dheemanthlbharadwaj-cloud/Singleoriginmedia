import { Check, ExternalLink, Plus, X } from 'lucide-react';
import { InspirationTemplate } from '../types';
import { PILLAR_MAP } from '../data/questions';
import { shouldUseLiveEmbed } from '../data/templates';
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
  const hasLiveEmbed = shouldUseLiveEmbed(template);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="modal-top" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              className="pillar-badge"
              style={{ background: pillar.badgeBg, color: pillar.badgeText }}
            >
              {pillar.label}
            </span>
            <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--ink)' }}>
              @{template.creatorHandle}
            </span>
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
            height: hasLiveEmbed ? 480 : 'auto',
          }}
        >
          {hasLiveEmbed ? (
            <InstagramEmbedFrame
              shortcode={template.embedShortcode!}
              embedType={template.embedType}
              creatorHandle={template.creatorHandle}
              title={template.title}
            />
          ) : (
            template.imageUrl && (
              <img
                src={template.imageUrl}
                alt={template.title}
                style={{ width: '100%', maxHeight: '64vh', objectFit: 'contain', display: 'block' }}
              />
            )
          )}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className={`select-tpl-btn ${selected ? 'selected' : ''}`}
            onClick={() => onToggleSelect(template.id)}
          >
            {selected ? <Check size={16} strokeWidth={2.8} /> : <Plus size={16} strokeWidth={2.4} />}
            {selected ? 'Selected' : 'Select'}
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
