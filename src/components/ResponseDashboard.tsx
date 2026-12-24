import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Search,
  ThumbsDown,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { GOOGLE_SHEET_CSV_URL, GOOGLE_SHEET_URL } from '../config';
import { INITIAL_TEMPLATES } from '../data/templates';
import { ARCHIVED_SINGLE_ORIGIN_TEMPLATES } from '../data/archivedSingleOriginTemplates';
import { PILLAR_MAP, PILLARS } from '../data/questions';
import {
  SheetResponse,
  buildReadableBrief,
  formatReadableDate,
  parseSheetResponses,
} from '../utils/sheetParser';
import { downloadClientCsv, downloadClientDoc } from '../utils/clientExport';
import { Pillar } from '../types';

interface ResponseDashboardProps {
  onBackToForm: () => void;
  onNotify: (msg: string) => void;
}

function countSorted(items: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    counts.set(clean, (counts.get(clean) ?? 0) + 1);
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
}

export function ResponseDashboard({ onBackToForm, onNotify }: ResponseDashboardProps) {
  const [responses, setResponses] = useState<SheetResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [tab, setTab] = useState<'clients' | 'insights'>('clients');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Lookup thumbnail & permalink from template catalog
  const templateLookup = useMemo(() => {
    const map = new Map<string, { imageUrl?: string; instagramUrl?: string }>();
    for (const t of [...INITIAL_TEMPLATES, ...ARCHIVED_SINGLE_ORIGIN_TEMPLATES]) {
      map.set(`${t.title} (@${t.creatorHandle})`.toLowerCase(), {
        imageUrl: t.imageUrl,
        instagramUrl: t.instagramUrl,
      });
    }
    return map;
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${GOOGLE_SHEET_CSV_URL}&t=${Date.now()}`);
      if (!res.ok) throw new Error(`Google Sheet returned ${res.status}`);
      const text = await res.text();
      const parsed = parseSheetResponses(text);
      setResponses(parsed);
      setLastUpdated(new Date());
      setSelectedId((prev) =>
        prev && parsed.some((r) => r.id === prev) ? prev : parsed[0]?.id ?? null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load responses from Google Sheet.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return responses;
    return responses.filter(
      (r) =>
        r.clientName.toLowerCase().includes(q) ||
        r.handle.toLowerCase().includes(q) ||
        r.selectedTemplates.some(
          (t) => t.title.toLowerCase().includes(q) || t.handle.toLowerCase().includes(q),
        ),
    );
  }, [responses, search]);

  const activeClient = useMemo(
    () => filtered.find((r) => r.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  // Aggregate metrics
  const insights = useMemo(() => {
    const total = responses.length;
    const avgPicked =
      total > 0
        ? Math.round(responses.reduce((acc, r) => acc + r.selectedCount, 0) / total)
        : 0;
    const scheduledCount = responses.filter(
      (r) => r.q9Meeting && !r.q9Meeting.toLowerCase().includes('later date'),
    ).length;

    const pillarSelected: Record<Pillar, number> = {
      proof: 0,
      authority: 0,
      personal: 0,
      trends: 0,
    };
    const templateCounts: string[] = [];
    const goals: string[] = [];
    const avoids: string[] = [];
    const likes: string[] = [];
    const dislikes: string[] = [];
    const approvals: string[] = [];
    const autoposts: string[] = [];

    for (const r of responses) {
      for (const t of r.selectedTemplates) {
        pillarSelected[t.pillar] = (pillarSelected[t.pillar] ?? 0) + 1;
        templateCounts.push(`${t.title}${t.handle ? ` (@${t.handle})` : ''}`);
        for (const l of t.liked) likes.push(l);
        for (const d of t.disliked) dislikes.push(d);
      }
      for (const g of r.q5Goals) goals.push(g);
      if (r.q5Other) goals.push(r.q5Other);
      for (const p of r.q4AvoidPillars) avoids.push(`No ${PILLAR_MAP[p].label} pillar`);
      for (const a of r.q4AvoidItems) avoids.push(a);
      if (r.q7Approval) approvals.push(r.q7Approval);
      if (r.q8Autopost) autoposts.push(r.q8Autopost);
    }

    const topPillarEntry = PILLARS.map((p) => ({
      pillar: p,
      count: pillarSelected[p.id] ?? 0,
    })).sort((a, b) => b.count - a.count)[0];

    return {
      total,
      avgPicked,
      scheduledCount,
      topPillar: topPillarEntry && topPillarEntry.count > 0 ? topPillarEntry.pillar.label : 'None',
      pillarBars: PILLARS.map((p) => ({ pillar: p, count: pillarSelected[p.id] ?? 0 })),
      topTemplates: countSorted(templateCounts).slice(0, 10),
      topGoals: countSorted(goals).slice(0, 8),
      topAvoids: countSorted(avoids).slice(0, 8),
      topLikes: countSorted(likes).slice(0, 8),
      topDislikes: countSorted(dislikes).slice(0, 8),
      approvals: countSorted(approvals),
      autoposts: countSorted(autoposts),
    };
  }, [responses]);

  const copyBrief = async (r: SheetResponse) => {
    try {
      await navigator.clipboard.writeText(buildReadableBrief(r));
      setCopiedId(r.id);
      onNotify(`Copied brief for ${r.clientName}`);
      window.setTimeout(() => setCopiedId((p) => (p === r.id ? null : p)), 2000);
    } catch {
      onNotify('Could not copy automatically.');
    }
  };

  return (
    <div className="dash-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <div className="brand-mark" style={{ cursor: 'default' }}>
            <img
              src="/images/som-logo.jpg"
              alt="Single Origin Media"
              className="brand-logo-img"
            />
            <span>
              <div className="brand-title">Client Responses</div>
              <div className="brand-subtitle">
                {lastUpdated
                  ? `Synced ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : 'Single Origin Media'}
              </div>
            </span>
          </div>

          <div className="header-actions" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="icon-text-btn" onClick={fetchData} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <a
              href={GOOGLE_SHEET_URL}
              target="_blank"
              rel="noreferrer"
              className="icon-text-btn"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={14} />
              <span>Google Sheet</span>
            </a>
            <button type="button" className="icon-text-btn" onClick={onBackToForm}>
              <ArrowLeft size={14} />
              <span>Form</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container" style={{ maxWidth: 1200 }}>
        {/* KPI Row */}
        <div className="dash-kpi-grid">
          <div className="dash-kpi-card">
            <div className="dash-kpi-val">{insights.total}</div>
            <div className="dash-kpi-label">Total Responses</div>
          </div>
          <div className="dash-kpi-card">
            <div className="dash-kpi-val">{insights.avgPicked}</div>
            <div className="dash-kpi-label">Avg Templates Picked</div>
          </div>
          <div className="dash-kpi-card">
            <div className="dash-kpi-val" style={{ fontSize: '1.35rem' }}>{insights.topPillar}</div>
            <div className="dash-kpi-label">Top Content Pillar</div>
          </div>
          <div className="dash-kpi-card">
            <div className="dash-kpi-val">{insights.scheduledCount}</div>
            <div className="dash-kpi-label">Calls Scheduled</div>
          </div>
        </div>

        {/* Tabs + Search */}
        <div className="dash-toolbar">
          <div className="view-toggle-group" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'clients'}
              className={`view-toggle-btn ${tab === 'clients' ? 'active' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
              onClick={() => setTab('clients')}
            >
              <Users size={14} /> Clients ({responses.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'insights'}
              className={`view-toggle-btn ${tab === 'insights' ? 'active' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
              onClick={() => setTab('insights')}
            >
              <BarChart3 size={14} /> Insights
            </button>
          </div>

          {tab === 'clients' && (
            <div className="dash-search-wrap">
              <Search size={15} className="dash-search-icon" />
              <input
                type="text"
                className="text-input"
                placeholder="Search client, @handle, or post..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9, fontSize: '0.88rem' }}
              />
            </div>
          )}
        </div>

        {error && (
          <div className="callout-note" style={{ marginBottom: 18 }}>
            <strong>Could not load sheet:</strong> {error}. Make sure the Google Sheet sharing is
            set to &ldquo;Anyone with the link can view&rdquo;.
          </div>
        )}

        {loading && responses.length === 0 ? (
          <div className="section-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
            <RefreshCw size={24} className="spin" color="#9E1B32" />
            <p style={{ marginTop: 10, color: 'var(--ink-secondary)', fontWeight: 700 }}>
              Loading responses from Google Sheet...
            </p>
          </div>
        ) : responses.length === 0 ? (
          <div className="section-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
            <h2 className="section-heading" style={{ justifyContent: 'center', marginBottom: 6 }}>
              No responses yet
            </h2>
            <p className="section-subtext">
              New client submissions will appear here automatically once submitted.
            </p>
          </div>
        ) : tab === 'clients' ? (
          <div className="dash-split">
            {/* Left client list */}
            <aside className="dash-client-list">
              {filtered.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
                  No matches found.
                </div>
              ) : (
                filtered.map((r) => {
                  const isActive = activeClient?.id === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`dash-client-item ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedId(r.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: '0.94rem', color: isActive ? '#fff' : 'var(--ink)' }}>
                          {r.clientName}
                        </strong>
                        <span className={`dash-count-pill ${isActive ? 'active' : ''}`}>
                          {r.selectedCount} picks
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          color: isActive ? 'rgba(255,255,255,0.85)' : 'var(--maroon)',
                        }}
                      >
                        {r.handle ? `@${r.handle}` : 'No handle'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 600,
                          color: isActive ? 'rgba(255,255,255,0.75)' : 'var(--ink-muted)',
                          marginTop: 2,
                        }}
                      >
                        {formatReadableDate(r.submittedAt)}
                      </div>
                    </button>
                  );
                })
              )}
            </aside>

            {/* Right client dossier */}
            {activeClient && (
              <section className="dash-detail">
                <div className="section-card" style={{ marginBottom: 16 }}>
                  <div className="card-header-row" style={{ marginBottom: 14 }}>
                    <div>
                      <h1 className="hero-title" style={{ fontSize: '1.6rem', marginBottom: 4 }}>
                        {activeClient.clientName}
                      </h1>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: '0.86rem', fontWeight: 700 }}>
                        {activeClient.handle && (
                          <a
                            href={`https://www.instagram.com/${activeClient.handle}/`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            @{activeClient.handle}
                          </a>
                        )}
                        <span style={{ color: 'var(--ink-muted)' }}>
                          Submitted {formatReadableDate(activeClient.submittedAt)}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '8px 13px', fontSize: '0.82rem' }}
                        onClick={() => copyBrief(activeClient)}
                      >
                        {copiedId === activeClient.id ? <Check size={14} /> : <Copy size={14} />}
                        {copiedId === activeClient.id ? 'Copied' : 'Copy Brief'}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '8px 13px', fontSize: '0.82rem' }}
                        onClick={() => {
                          downloadClientCsv(activeClient);
                          onNotify(`Downloaded CSV for ${activeClient.clientName}`);
                        }}
                      >
                        <FileSpreadsheet size={14} /> CSV
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ padding: '8px 15px', fontSize: '0.82rem' }}
                        onClick={() => {
                          downloadClientDoc(activeClient);
                          onNotify(`Downloaded Doc for ${activeClient.clientName}`);
                        }}
                      >
                        <FileText size={14} /> Export Doc
                      </button>
                    </div>
                  </div>

                  {/* Next Meeting callout */}
                  <div className="dash-meeting-chip">
                    <CalendarDays size={16} color="#9E1B32" />
                    <span>
                      <strong>Next call:</strong>{' '}
                      {activeClient.q9Meeting || 'Not selected'}
                    </span>
                  </div>
                </div>

                {/* Strategy Overview Grid */}
                <div className="dash-strategy-grid">
                  <div className="dash-info-box">
                    <h3>Emphasize Pillars</h3>
                    {activeClient.q3EmphasizePillars.length === 0 && !activeClient.q3Other ? (
                      <span className="dash-empty">Not specified</span>
                    ) : (
                      <div className="dash-chip-wrap">
                        {activeClient.q3EmphasizePillars.map((p) => (
                          <span
                            key={p}
                            className="pillar-badge"
                            style={{ background: PILLAR_MAP[p].badgeBg, color: PILLAR_MAP[p].badgeText }}
                          >
                            {PILLAR_MAP[p].label}
                          </span>
                        ))}
                        {activeClient.q3Other && (
                          <span className="dash-neutral-chip">{activeClient.q3Other}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="dash-info-box">
                    <h3>Avoid / Off-Limits</h3>
                    {activeClient.q4AvoidPillars.length === 0 &&
                    activeClient.q4AvoidItems.length === 0 &&
                    !activeClient.q4Other ? (
                      <span className="dash-empty">None listed</span>
                    ) : (
                      <div className="dash-chip-wrap">
                        {activeClient.q4AvoidPillars.map((p) => (
                          <span key={p} className="dash-avoid-chip">
                            No {PILLAR_MAP[p].label} pillar
                          </span>
                        ))}
                        {activeClient.q4AvoidItems.map((item) => (
                          <span key={item} className="dash-avoid-chip">
                            {item}
                          </span>
                        ))}
                        {activeClient.q4Other && (
                          <span className="dash-avoid-chip">{activeClient.q4Other}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="dash-info-box">
                    <h3>Primary Goals</h3>
                    {activeClient.q5Goals.length === 0 && !activeClient.q5Other ? (
                      <span className="dash-empty">Not specified</span>
                    ) : (
                      <div className="dash-chip-wrap">
                        {activeClient.q5Goals.map((g) => (
                          <span key={g} className="dash-neutral-chip">{g}</span>
                        ))}
                        {activeClient.q5Other && (
                          <span className="dash-neutral-chip">{activeClient.q5Other}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="dash-info-box">
                    <h3>Workflow &amp; Challenge</h3>
                    <div className="dash-kv-list">
                      <div>
                        <span className="dash-kv-k">Approvals:</span>{' '}
                        <span>{activeClient.q7Approval || activeClient.q7Other || 'Not set'}</span>
                        {activeClient.q7Approval && activeClient.q7Other && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                            Note: {activeClient.q7Other}
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="dash-kv-k">Autoposting:</span>{' '}
                        <span>{activeClient.q8Autopost || 'Not set'}</span>
                      </div>
                      {activeClient.q6Challenge && (
                        <div>
                          <span className="dash-kv-k">#1 Challenge:</span>{' '}
                          <span>{activeClient.q6Challenge}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Open Text Answers */}
                {(activeClient.q1Disagreed || activeClient.q2Standout || activeClient.q10AnythingElse) && (
                  <div className="section-card" style={{ marginBottom: 16 }}>
                    <h2 className="section-heading" style={{ marginBottom: 12 }}>
                      Written Notes
                    </h2>
                    <div className="dash-notes-grid">
                      {activeClient.q1Disagreed && (
                        <div className="dash-note-card">
                          <div className="dash-note-label">Q1: Disagreed with</div>
                          <p>{activeClient.q1Disagreed}</p>
                        </div>
                      )}
                      {activeClient.q2Standout && (
                        <div className="dash-note-card">
                          <div className="dash-note-label">Q2: Standout (&ldquo;Aha&rdquo;) moment</div>
                          <p>{activeClient.q2Standout}</p>
                        </div>
                      )}
                      {activeClient.q10AnythingElse && (
                        <div className="dash-note-card">
                          <div className="dash-note-label">Q10: Anything else</div>
                          <p>{activeClient.q10AnythingElse}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Selected Templates & Breakdown */}
                <div className="section-card">
                  <div className="card-header-row" style={{ marginBottom: 14 }}>
                    <h2 className="section-heading">
                      Selected Templates ({activeClient.selectedTemplates.length})
                    </h2>
                    {activeClient.section2Skipped && (
                      <span className="status-pill skipped">Section 2 skipped</span>
                    )}
                  </div>

                  <div className="dash-tpl-list">
                    {activeClient.selectedTemplates.map((t, idx) => {
                      const pillar = PILLAR_MAP[t.pillar];
                      const meta = templateLookup.get(`${t.title} (@${t.handle})`.toLowerCase());
                      return (
                        <div key={`${t.title}-${idx}`} className="dash-tpl-row">
                          {meta?.imageUrl ? (
                            <img src={meta.imageUrl} alt={t.title} className="dash-tpl-thumb" />
                          ) : (
                            <div
                              className="dash-tpl-thumb dash-tpl-thumb-fallback"
                              style={{ background: pillar.badgeBg, color: pillar.badgeText }}
                            >
                              {pillar.label.charAt(0)}
                            </div>
                          )}

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 4 }}>
                              <span
                                className="pillar-badge"
                                style={{ background: pillar.badgeBg, color: pillar.badgeText }}
                              >
                                {pillar.label}
                              </span>
                              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--maroon)' }}>
                                {t.handle ? `@${t.handle}` : ''}
                              </span>
                              <span
                                className={`dash-status-tag ${t.status === 'skipped' ? 'skipped' : 'reviewed'}`}
                              >
                                {t.status === 'skipped' ? 'Skipped' : 'Reviewed'}
                              </span>
                            </div>

                            <div style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--ink)', marginBottom: 6 }}>
                              {t.title}
                            </div>

                            {t.liked.length > 0 && (
                              <div className="dash-fb-line">
                                <ThumbsUp size={13} color="var(--success)" />
                                <div className="dash-chip-wrap">
                                  {t.liked.map((l) => (
                                    <span key={l} className="dash-like-chip">{l}</span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {t.disliked.length > 0 && (
                              <div className="dash-fb-line">
                                <ThumbsDown size={13} color="var(--maroon)" />
                                <div className="dash-chip-wrap">
                                  {t.disliked.map((d) => (
                                    <span key={d} className="dash-avoid-chip">{d}</span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {t.notes && (
                              <div className="dash-tpl-note">{t.notes}</div>
                            )}
                          </div>

                          {meta?.instagramUrl && (
                            <a
                              href={meta.instagramUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="ig-ext-link"
                              title="Open on Instagram"
                            >
                              <ExternalLink size={15} />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </div>
        ) : (
          /* INSIGHTS TAB */
          <div className="dash-insights-grid">
            <BarCard
              title="Selected Posts by Pillar"
              rows={insights.pillarBars.map((b) => [b.pillar.label, b.count])}
              color="var(--maroon)"
            />
            <BarCard
              title="Most Selected Templates"
              rows={insights.topTemplates}
              color="#7d1e2e"
            />
            <BarCard
              title="Most Liked Traits"
              rows={insights.topLikes}
              color="var(--success)"
            />
            <BarCard
              title="Most Disliked Traits"
              rows={insights.topDislikes}
              color="#b31f3a"
            />
            <BarCard
              title="Primary Goals"
              rows={insights.topGoals}
              color="#b05d2a"
            />
            <BarCard
              title="Top Off-Limits / Avoids"
              rows={insights.topAvoids}
              color="#7a4b8a"
            />
          </div>
        )}
      </main>
    </div>
  );
}

function BarCard({
  title,
  rows,
  color,
}: {
  title: string;
  rows: [string, number][];
  color: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <div className="section-card" style={{ marginBottom: 0 }}>
      <h2 className="section-heading" style={{ marginBottom: 14, fontSize: '1.08rem' }}>
        {title}
      </h2>
      {rows.length === 0 ? (
        <span className="dash-empty">No data yet</span>
      ) : (
        <div className="dash-bar-list">
          {rows.map(([label, count]) => (
            <div key={label} className="dash-bar-row">
              <div className="dash-bar-meta">
                <span className="dash-bar-label">{label}</span>
                <strong className="dash-bar-count">{count}</strong>
              </div>
              <div className="dash-bar-track">
                <div
                  className="dash-bar-fill"
                  style={{ width: `${Math.max(8, (count / max) * 100)}%`, background: color }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
