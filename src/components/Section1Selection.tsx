import { useMemo, useState } from 'react';
import {
  ArrowRight,
  GalleryHorizontalEnd,
  LayoutGrid,
  Sparkles,
  User,
} from 'lucide-react';
import { InspirationTemplate, Pillar } from '../types';
import { PILLARS } from '../data/questions';
import { ToggleSwitch } from './ToggleSwitch';
import { TemplateCard } from './TemplateCard';

interface Section1SelectionProps {
  templates: InspirationTemplate[];
  clientName: string;
  instagramHandle: string;
  selectedIds: string[];
  errors: { name?: string; handle?: string; selection?: string };
  onChangeName: (value: string) => void;
  onChangeHandle: (value: string) => void;
  onToggleTemplate: (id: string) => void;
  onSetManyTemplates: (ids: string[], select: boolean) => void;
  onPreview: (template: InspirationTemplate) => void;
  onOpenManage: () => void;
  onContinue: () => void;
}

export function Section1Selection({
  templates,
  clientName,
  instagramHandle,
  selectedIds,
  errors,
  onChangeName,
  onChangeHandle,
  onToggleTemplate,
  onSetManyTemplates,
  onPreview,
  onOpenManage,
  onContinue,
}: Section1SelectionProps) {
  const [activePillarFilter, setActivePillarFilter] = useState<'all' | Pillar>('all');
  const [viewMode, setViewMode] = useState<'scroll' | 'grid'>('scroll');

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const myTemplates = useMemo(() => templates.filter((t) => t.source === 'mine'), [templates]);
  const otherTemplates = useMemo(() => templates.filter((t) => t.source === 'other'), [templates]);

  const myIds = myTemplates.map((t) => t.id);
  const allMineSelected = myIds.length > 0 && myIds.every((id) => selectedSet.has(id));

  const visiblePillars =
    activePillarFilter === 'all' ? PILLARS : PILLARS.filter((p) => p.id === activePillarFilter);

  const selectedMineCount = myIds.filter((id) => selectedSet.has(id)).length;
  const selectedOtherCount = otherTemplates.filter((t) => selectedSet.has(t.id)).length;

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> Single Origin Media · Client Onboarding
        </div>
        <h1 className="hero-title">
          Let&apos;s find your <span>content vibe</span> before our next chat
        </h1>
        <p className="hero-desc">
          Select the Instagram posts, carousels, and reels that feel closest to what you&apos;d
          love to create. Next, you can quickly tell us what stood out — or skip straight to our
          strategy questions.
        </p>
      </section>

      {/* 1. Client Info */}
      <section className="section-card">
        <div className="card-header-row" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="section-heading">
              <span className="section-num-badge">1</span>
              About You
            </h2>
            <p className="section-subtext">So we can pair your picks with your brand profile.</p>
          </div>
          <User size={20} color="#9E1B32" />
        </div>

        <div className="form-grid-2">
          <div className="field-group">
            <label htmlFor="client-name" className="field-label">
              Your Name / Brand Name <span className="req-star">*</span>
            </label>
            <input
              id="client-name"
              type="text"
              className="text-input"
              placeholder="e.g. Sarah Tan Advisory"
              value={clientName}
              onChange={(e) => onChangeName(e.target.value)}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="ig-handle" className="field-label">
              Instagram Username <span className="req-star">*</span>
            </label>
            <div className="handle-input-wrap">
              <span className="handle-prefix">@</span>
              <input
                id="ig-handle"
                type="text"
                className="text-input"
                placeholder="yourhandle.sg"
                value={instagramHandle}
                onChange={(e) => onChangeHandle(e.target.value.replace(/^@+/, ''))}
              />
            </div>
            {errors.handle && <span className="field-error">{errors.handle}</span>}
          </div>
        </div>
      </section>

      {/* 2. From My Content */}
      <section className="section-card">
        <div className="card-header-row">
          <div>
            <h2 className="section-heading">
              <span className="section-num-badge">2</span>
              Inspiration Templates — From My Content
            </h2>
            <p className="section-subtext">
              Posts from{' '}
              <a
                href="https://www.instagram.com/singleoriginmedia.sg/"
                target="_blank"
                rel="noreferrer"
                style={{ fontWeight: 800 }}
              >
                @singleoriginmedia.sg
              </a>
              . Each card is tagged with its content pillar.
            </p>
          </div>
          <ToggleSwitch
            checked={allMineSelected}
            onChange={(next) => onSetManyTemplates(myIds, next)}
            label={`Select All (${selectedMineCount}/${myIds.length})`}
          />
        </div>

        <div className={viewMode === 'scroll' ? 'template-scroll-row' : 'template-grid'}>
          {myTemplates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              selected={selectedSet.has(tpl.id)}
              onToggleSelect={onToggleTemplate}
              onPreview={onPreview}
              showPillarBadge
              onOpenManage={onOpenManage}
            />
          ))}
        </div>
      </section>

      {/* 3. From Other Content (categorized by pillar) */}
      <section className="section-card">
        <div className="card-header-row">
          <div>
            <h2 className="section-heading">
              <span className="section-num-badge">3</span>
              Inspiration Templates — From Other Content
            </h2>
            <p className="section-subtext">
              Browse {otherTemplates.length} curated references grouped by content pillar.{' '}
              <strong>{selectedOtherCount}</strong> selected so far.
            </p>
          </div>

          <div className="view-toggle-group" role="group" aria-label="Layout toggle">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'scroll' ? 'active' : ''}`}
              onClick={() => setViewMode('scroll')}
            >
              <GalleryHorizontalEnd size={14} /> Swipe Row
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={14} /> Grid
            </button>
          </div>
        </div>

        {/* Pillar Quick-Filter Tabs */}
        <div className="pillar-jump-bar">
          <button
            type="button"
            className={`pillar-tab ${activePillarFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActivePillarFilter('all')}
          >
            All Pillars <span className="count-dot">{otherTemplates.length}</span>
          </button>
          {PILLARS.map((pillar) => {
            const count = otherTemplates.filter((t) => t.pillar === pillar.id).length;
            const picked = otherTemplates.filter(
              (t) => t.pillar === pillar.id && selectedSet.has(t.id),
            ).length;
            return (
              <button
                key={pillar.id}
                type="button"
                className={`pillar-tab ${activePillarFilter === pillar.id ? 'active' : ''}`}
                onClick={() => setActivePillarFilter(pillar.id)}
              >
                {pillar.label}
                <span className="count-dot">
                  {picked > 0 ? `${picked}/` : ''}
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {visiblePillars.map((pillar) => {
          const items = otherTemplates.filter((t) => t.pillar === pillar.id);
          const itemIds = items.map((t) => t.id);
          const allSelected = itemIds.length > 0 && itemIds.every((id) => selectedSet.has(id));
          const pickedCount = itemIds.filter((id) => selectedSet.has(id)).length;

          return (
            <div key={pillar.id} className="pillar-block">
              <div className="pillar-header">
                <div className="pillar-title-group">
                  <span
                    className="pillar-badge"
                    style={{
                      background: pillar.badgeBg,
                      color: pillar.badgeText,
                      fontSize: '0.84rem',
                      padding: '5px 13px',
                    }}
                  >
                    {pillar.label}
                  </span>
                  <span className="pillar-desc">{pillar.shortDesc}</span>
                </div>

                <ToggleSwitch
                  checked={allSelected}
                  onChange={(next) => onSetManyTemplates(itemIds, next)}
                  label={`Select All (${pickedCount}/${items.length})`}
                />
              </div>

              <div className={viewMode === 'scroll' ? 'template-scroll-row' : 'template-grid'}>
                {items.map((tpl) => (
                  <TemplateCard
                    key={tpl.id}
                    template={tpl}
                    selected={selectedSet.has(tpl.id)}
                    onToggleSelect={onToggleTemplate}
                    onPreview={onPreview}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {errors.selection && (
          <p className="field-error" style={{ marginTop: 14 }}>
            {errors.selection}
          </p>
        )}
      </section>

      {/* Sticky Proceed Bar */}
      <div className="sticky-bottom-bar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <strong style={{ fontSize: '0.92rem', color: 'var(--ink)' }}>
            {selectedIds.length === 0
              ? 'No templates selected yet'
              : `${selectedIds.length} inspiration template${selectedIds.length === 1 ? '' : 's'} selected`}
          </strong>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
            {selectedIds.length === 0
              ? 'Pick at least one template — or continue straight to Section 3'
              : 'Next: Share what you like or dislike about each pick (or skip anytime)'}
          </span>
        </div>
        <button type="button" className="btn-primary" onClick={onContinue}>
          {selectedIds.length > 0 ? 'Continue to Breakdown' : 'Skip to Section 3'}
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
