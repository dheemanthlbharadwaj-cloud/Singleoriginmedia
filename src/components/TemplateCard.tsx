import {
  Check,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Instagram,
  Layers,
  Maximize2,
  Plus,
} from 'lucide-react';
import { InspirationTemplate } from '../types';
import { PILLAR_MAP } from '../data/questions';
import { InstagramEmbedFrame } from './InstagramEmbedFrame';

interface TemplateCardProps {
  template: InspirationTemplate;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onPreview: (template: InspirationTemplate) => void;
  showPillarBadge?: boolean;
  onOpenManage?: () => void;
}

export function formatLabel(template: InspirationTemplate) {
  if (template.format === 'carousel') {
    return template.slideCount ? `Carousel · ${template.slideCount} slides` : 'Carousel';
  }
  if (template.format === 'reel') return 'Reel / Video';
  return 'Static Post';
}

export function FormatIcon({ format }: { format: InspirationTemplate['format'] }) {
  if (format === 'carousel') return <Layers size={12} />;
  if (format === 'reel') return <Film size={12} />;
  return <ImageIcon size={12} />;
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
  const hasLiveEmbed = Boolean(template.embedShortcode);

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
              <span className="tpl-format-pill">
                <FormatIcon format={template.format} />
                {formatLabel(template)}
              </span>
              <button
                type="button"
                className="tpl-zoom-btn"
                title="Preview larger"
                onClick={() => onPreview(template)}
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </>
        ) : (
          <div className="tpl-placeholder">
            <div className="tpl-placeholder-icon">
              <Instagram size={24} />
            </div>
            <div className="tpl-placeholder-title">{template.title}</div>
            <div className="tpl-placeholder-note">{template.captionPreview}</div>
            {onOpenManage && (
              <button
                type="button"
                className="icon-text-btn"
                style={{ marginTop: 4 }}
                onClick={onOpenManage}
              >
                <Plus size={13} /> Paste IG Link
              </button>
            )}
          </div>
        )}
      </div>

      <div className="tpl-body">
        <div className="tpl-meta-row">
          {!showPillarBadge && (
            <span
              className="pillar-badge"
              style={{ background: pillar.badgeBg, color: pillar.badgeText }}
            >
              {pillar.label}
            </span>
          )}
          {hasLiveEmbed && (
            <span
              className="pillar-badge"
              style={{ background: '#FBF0F2', color: '#9E1B32' }}
            >
              <Instagram size={11} /> Live Embed
            </span>
          )}
          {template.vibeTag && !hasLiveEmbed && (
            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
              {template.vibeTag}
            </span>
          )}
        </div>

        <h4 className="tpl-title">{template.title}</h4>
        <p className="tpl-caption">{template.captionPreview}</p>

        <div className="tpl-footer">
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
