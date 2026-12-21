import {
  Check,
  ExternalLink,
  Instagram,
  Maximize2,
  Plus,
} from 'lucide-react';
import { InspirationTemplate } from '../types';
import { PILLAR_MAP } from '../data/questions';
import { shouldUseLiveEmbed } from '../data/templates';
import { InstagramEmbedFrame } from './InstagramEmbedFrame';

interface TemplateCardProps {
  template: InspirationTemplate;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onPreview: (template: InspirationTemplate) => void;
  showPillarBadge?: boolean;
  onOpenManage?: () => void;
}

export function TemplateCard({
  template,
  selected,
  onToggleSelect,
  onPreview,
  showPillarBadge = false,
  onOpenManage,
}: TemplateCardProps) {
  const pillar = PILLAR_MAP[template.pillar];
  const initial = template.creatorHandle.charAt(0).toUpperCase();
  const hasLiveEmbed = shouldUseLiveEmbed(template);

  return (
    <article className={`tpl-card ${selected ? 'selected' : ''}`}>
      <div className="tpl-card-head">
        <div className="tpl-creator">
          <div className="tpl-avatar">{initial}</div>
          <span className="tpl-handle">@{template.creatorHandle}</span>
        </div>
        {showPillarBadge && (
          <span
            className="pillar-badge"
            style={{ background: pillar.badgeBg, color: pillar.badgeText }}
          >
            {pillar.label}
          </span>
        )}
      </div>

      <div className={`tpl-media ${hasLiveEmbed ? 'is-embed' : ''}`}>
        {hasLiveEmbed ? (
          <InstagramEmbedFrame
            shortcode={template.embedShortcode!}
            embedType={template.embedType}
            creatorHandle={template.creatorHandle}
            title={template.title}
          />
        ) : template.imageUrl ? (
          <>
            <img src={template.imageUrl} alt={template.title} loading="lazy" />
            <div className="tpl-media-overlay-top">
              <button
                type="button"
                className="tpl-zoom-btn"
                title="View larger"
                onClick={() => onPreview(template)}
                style={{ marginLeft: 'auto' }}
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </>
        ) : (
          <div className="tpl-placeholder">
            <div className="tpl-placeholder-icon">
              <Instagram size={22} />
            </div>
            <div className="tpl-placeholder-title">{pillar.label}</div>
            {onOpenManage && (
              <button
                type="button"
                className="icon-text-btn"
                style={{ marginTop: 4 }}
                onClick={onOpenManage}
              >
                <Plus size={13} /> Add IG Link
              </button>
            )}
          </div>
        )}
      </div>

      <div className="tpl-body" style={{ paddingTop: 10 }}>
        <div className="tpl-footer" style={{ paddingTop: 0 }}>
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
              className="ig-ext-link"
              title="Open on Instagram"
            >
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
