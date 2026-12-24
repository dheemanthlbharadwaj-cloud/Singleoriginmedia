import { useMemo, useState } from 'react';
import {
  ArrowRight,
  GalleryHorizontalEnd,
  LayoutGrid,
} from 'lucide-react';
import { InspirationTemplate, Pillar } from '../types';
import { PILLARS } from '../data/questions';
import { ToggleSwitch } from './ToggleSwitch';
import { TemplateCard } from './TemplateCard';
import { ScrollableTemplateRow } from './ScrollableTemplateRow';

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
  onOpenManage?: () => void;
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

  return (
    <div>
      {/* 1. Client Info */}
      <section className="section-card">
        <div className="card-header-row" style={{ marginBottom: 16 }}>
          <h2 className="section-heading">
            <span className="section-num-badge">1</span>
            About You
          </h2>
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
              placeholder="Name or brand"
              value={clientName}
              onChange={(e) => onChangeName(e.target.value)}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="ig-handle" className="field-label">
              Username <span className="req-star">*</span>
            </label>
            <div className="handle-input-wrap">
              <span className="handle-prefix">@</span>
              <input
                id="ig-handle"
                type="text"
                className="text-input"
                placeholder="yourhandle"
                value={instagramHandle}
                onChange={(e) => onChangeHandle(e.target.value.replace(/^@+/, ''))}
              />
            </div>
            {errors.handle && <span className="field-error">{errors.handle}</span>}
          </div>
        </div>
      </section>

      {/* 2. From My Content (auto-hidden while archived / empty) */}
      {myTemplates.length > 0 && (
        <section className="section-card">
          <div className="card-header-row">
            <h2 className="section-heading">
              <span className="section-num-badge">2</span>
              Inspiration Templates: From My Content
            </h2>
            <ToggleSwitch
              checked={allMineSelected}
              onChange={(next) => onSetManyTemplates(myIds, next)}
              label={`Select All (${selectedMineCount}/${myIds.length})`}
            />
          </div>

          {viewMode === 'scroll' ? (
            <ScrollableTemplateRow itemCount={myTemplates.length}>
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
            </ScrollableTemplateRow>
          ) : (
            <div className="template-grid">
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
          )}
        </section>
      )}

      {/* From Other Content (categorized by pillar) */}
      <section className="section-card">
        <div className="card-header-row">
          <h2 className="section-heading">
            <span className="section-num-badge">{myTemplates.length > 0 ? '3' : '2'}</span>
            Inspiration Templates: From Other Content
          </h2>

          <div className="view-toggle-group" role="group" aria-label="Layout toggle">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'scroll' ? 'active' : ''}`}
              onClick={() => setViewMode('scroll')}
            >
              <GalleryHorizontalEnd size={14} /> Swipe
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

        <div className="pillar-jump-bar">
          <button
            type="button"
            className={`pillar-tab ${activePillarFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActivePillarFilter('all')}
          >
            All <span className="count-dot">{otherTemplates.length}</span>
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
                <span
                  className="pillar-badge"
                  style={{
                    background: pillar.badgeBg,
                    color: pillar.badgeText,
                    fontSize: '0.86rem',
                    padding: '5px 14px',
                  }}
                >
                  {pillar.label}
                </span>

                <ToggleSwitch
                  checked={allSelected}
                  onChange={(next) => onSetManyTemplates(itemIds, next)}
                  label={`Select All (${pickedCount}/${items.length})`}
                />
              </div>

              {viewMode === 'scroll' ? (
                <ScrollableTemplateRow itemCount={items.length}>
                  {items.map((tpl) => (
                    <TemplateCard
                      key={tpl.id}
                      template={tpl}
                      selected={selectedSet.has(tpl.id)}
                      onToggleSelect={onToggleTemplate}
                      onPreview={onPreview}
                    />
                  ))}
                </ScrollableTemplateRow>
              ) : (
                <div className="template-grid">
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
              )}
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
        <strong style={{ fontSize: '0.94rem', color: 'var(--ink)' }}>
          {selectedIds.length} selected
        </strong>
        <button type="button" className="btn-primary" onClick={onContinue}>
          Continue
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
