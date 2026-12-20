import { useState } from 'react';
import { Download, Instagram, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { InspirationTemplate, Pillar, PostFormat, TemplateSource } from '../types';
import { PILLARS, PILLAR_MAP } from '../data/questions';
import { extractInstagramEmbed } from '../data/templates';

interface ManageEmbedsModalProps {
  open: boolean;
  templates: InspirationTemplate[];
  onClose: () => void;
  onUpdateTemplate: (id: string, patch: Partial<InspirationTemplate>) => void;
  onAddTemplate: (template: InspirationTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onResetDefaults: () => void;
  onNotify: (msg: string) => void;
}

export function ManageEmbedsModal({
  open,
  templates,
  onClose,
  onUpdateTemplate,
  onAddTemplate,
  onDeleteTemplate,
  onResetDefaults,
  onNotify,
}: ManageEmbedsModalProps) {
  const [source, setSource] = useState<TemplateSource>('mine');
  const [pillar, setPillar] = useState<Pillar>('authority');
  const [format, setFormat] = useState<PostFormat>('carousel');
  const [title, setTitle] = useState('');
  const [handle, setHandle] = useState('singleoriginmedia.sg');
  const [embedInput, setEmbedInput] = useState('');
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});

  if (!open) return null;

  const handleAdd = () => {
    const parsed = extractInstagramEmbed(embedInput);
    if (!title.trim()) {
      onNotify('Please add a short title for the template.');
      return;
    }
    if (!parsed) {
      onNotify('Paste a valid Instagram post/reel link or embed code.');
      return;
    }
    const cleanHandle = handle.trim().replace(/^@+/, '') || 'singleoriginmedia.sg';
    onAddTemplate({
      id: `custom-${Date.now()}`,
      source,
      pillar,
      format: parsed.type === 'reel' ? 'reel' : format,
      creatorHandle: cleanHandle,
      creatorName: cleanHandle,
      title: title.trim(),
      captionPreview: `Live Instagram embed added for @${cleanHandle}.`,
      instagramUrl: `https://www.instagram.com/${parsed.type}/${parsed.shortcode}/`,
      embedShortcode: parsed.shortcode,
      embedType: parsed.type,
      vibeTag: parsed.type === 'reel' ? 'Live IG Reel' : 'Live IG Embed',
    });
    setTitle('');
    setEmbedInput('');
    onNotify('Added new Instagram embed!');
  };

  const handleAttachUrl = (tpl: InspirationTemplate) => {
    const raw = draftUrls[tpl.id] ?? '';
    const parsed = extractInstagramEmbed(raw);
    if (!parsed) {
      onNotify('Paste a valid Instagram post/reel URL or <blockquote> embed code.');
      return;
    }
    onUpdateTemplate(tpl.id, {
      embedShortcode: parsed.shortcode,
      embedType: parsed.type,
      instagramUrl: `https://www.instagram.com/${parsed.type}/${parsed.shortcode}/`,
      isPlaceholder: false,
      vibeTag: parsed.type === 'reel' ? 'Live IG Reel' : 'Live IG Embed',
    });
    setDraftUrls((prev) => ({ ...prev, [tpl.id]: '' }));
    onNotify(`Updated @${tpl.creatorHandle} with live Instagram embed!`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(templates, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'single-origin-templates.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded templates JSON.');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <div>
            <h2 className="section-heading" style={{ fontSize: '1.3rem' }}>
              <Instagram size={20} color="#9E1B32" /> Manage Instagram Embeds
            </h2>
            <p className="section-subtext">
              Paste any Instagram post/reel URL or full <code>&lt;blockquote&gt;</code> embed code
              to turn any card into a live swipeable Instagram embed. Saved in your browser.
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </button>
        </div>

        {/* Add New Embed */}
        <div className="mcq-box" style={{ background: 'var(--maroon-soft)', borderColor: 'var(--maroon-border)' }}>
          <h3 className="mcq-title" style={{ marginBottom: 12 }}>
            Add a New Live Instagram Post
          </h3>

          <div className="form-grid-2" style={{ gap: 12, marginBottom: 12 }}>
            <div className="field-group">
              <label className="field-label">Section</label>
              <select
                className="select-input"
                value={source}
                onChange={(e) => {
                  const val = e.target.value as TemplateSource;
                  setSource(val);
                  if (val === 'mine') setHandle('singleoriginmedia.sg');
                }}
              >
                <option value="mine">From My Content (@singleoriginmedia.sg)</option>
                <option value="other">From Other Content</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Content Pillar</label>
              <select
                className="select-input"
                value={pillar}
                onChange={(e) => setPillar(e.target.value as Pillar)}
              >
                {PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Format</label>
              <select
                className="select-input"
                value={format}
                onChange={(e) => setFormat(e.target.value as PostFormat)}
              >
                <option value="carousel">Carousel</option>
                <option value="reel">Reel / Video</option>
                <option value="static">Static Post</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Creator Handle</label>
              <input
                type="text"
                className="text-input"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="singleoriginmedia.sg"
              />
            </div>
          </div>

          <div className="field-group" style={{ marginBottom: 12 }}>
            <label className="field-label">Short Card Title</label>
            <input
              type="text"
              className="text-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How to Plan 30 Days of Content in 1 Hour"
            />
          </div>

          <div className="field-group" style={{ marginBottom: 14 }}>
            <label className="field-label">Instagram Post URL or Embed Code</label>
            <textarea
              className="textarea-input"
              style={{ minHeight: 72 }}
              value={embedInput}
              onChange={(e) => setEmbedInput(e.target.value)}
              placeholder="https://www.instagram.com/p/XXXXX/ or paste <blockquote class='instagram-media'..."
            />
          </div>

          <button type="button" className="btn-primary" onClick={handleAdd}>
            <Plus size={16} /> Add Live Embed
          </button>
        </div>

        {/* Existing Templates List */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <strong style={{ fontSize: '0.92rem' }}>Current Templates ({templates.length})</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="icon-text-btn" onClick={handleExportJson}>
              <Download size={14} /> Export JSON
            </button>
            <button type="button" className="icon-text-btn" onClick={onResetDefaults}>
              <RotateCcw size={14} /> Reset Defaults
            </button>
          </div>
        </div>

        <div style={{ maxHeight: 320, overflowY: 'auto', paddingRight: 4 }}>
          {templates.map((tpl) => {
            const p = PILLAR_MAP[tpl.pillar];
            return (
              <div key={tpl.id} className="manage-row">
                <div style={{ minWidth: 200, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.88rem' }}>{tpl.title}</strong>
                    <span
                      className="pillar-badge"
                      style={{ background: p.badgeBg, color: p.badgeText, fontSize: '0.68rem' }}
                    >
                      {p.label}
                    </span>
                    {tpl.embedShortcode && (
                      <span
                        className="pillar-badge"
                        style={{ background: '#eaf5ef', color: '#2a7052', fontSize: '0.68rem' }}
                      >
                        Live Embed
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                    @{tpl.creatorHandle} · {tpl.source === 'mine' ? 'My Content' : 'Other Content'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 220 }}>
                  <input
                    type="text"
                    className="text-input"
                    style={{ padding: '7px 10px', fontSize: '0.8rem' }}
                    placeholder={
                      tpl.embedShortcode
                        ? `Linked: ${tpl.embedShortcode} (paste to swap)`
                        : 'Paste IG link / embed code…'
                    }
                    value={draftUrls[tpl.id] ?? ''}
                    onChange={(e) => setDraftUrls((prev) => ({ ...prev, [tpl.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '7px 12px', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                    onClick={() => handleAttachUrl(tpl)}
                  >
                    Link
                  </button>
                  <button
                    type="button"
                    className="modal-close"
                    style={{ width: 32, height: 32 }}
                    title="Remove template"
                    onClick={() => onDeleteTemplate(tpl.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
