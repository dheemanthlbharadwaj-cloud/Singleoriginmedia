import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  ClipboardList,
  Instagram,
  SlidersHorizontal,
} from 'lucide-react';
import {
  FormState,
  InspirationTemplate,
  SavedSubmission,
  TemplateFeedback,
} from './types';
import { INITIAL_TEMPLATES } from './data/templates';
import { GOOGLE_SHEET_WEBHOOK_URL } from './config';
import { Section1Selection } from './components/Section1Selection';
import { Section2Breakdown } from './components/Section2Breakdown';
import { Section3CoffeeChat } from './components/Section3CoffeeChat';
import { CompletionScreen } from './components/CompletionScreen';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { ManageEmbedsModal } from './components/ManageEmbedsModal';
import { ResponsesModal } from './components/ResponsesModal';
import { ResponseDashboard } from './components/ResponseDashboard';
import { getDatePlusDays } from './utils/summary';

const STORAGE_TEMPLATES = 'som_templates_v7';
const STORAGE_RESPONSES = 'som_responses_v1';
const STORAGE_DRAFT = 'som_draft_v2';

type Step = 1 | 2 | 3 | 4;

function makeInitialForm(minDate: string): FormState {
  return {
    clientName: '',
    instagramHandle: '',
    selectedTemplateIds: [],
    templateFeedback: {},
    section2SkippedAll: false,
    analysisDisagree: '',
    analysisStandout: '',
    emphasizePillars: [],
    emphasizeOther: '',
    avoidItems: [],
    avoidPillars: [],
    avoidOther: '',
    primaryGoals: [],
    primaryGoalOther: '',
    biggestChallenge: '',
    approvalStyle: '',
    approvalOther: '',
    autoposting: '',
    nextMeetingDate: minDate,
    nextMeetingTime: '',
    nextMeetingLater: false,
    anythingElse: '',
  };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const minMeetingDate = useMemo(() => getDatePlusDays(7), []);

  // Admin tools & Response Dashboard stay completely hidden from clients.
  // Visit /#dashboard for the live Google Sheet dashboard, or /#admin for embed management.
  const [hashRoute, setHashRoute] = useState(
    () => (typeof window !== 'undefined' ? window.location.hash : ''),
  );
  const isAdmin = hashRoute === '#admin';
  const isDashboard = hashRoute === '#dashboard';

  useEffect(() => {
    const onHash = () => setHashRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const [templates, setTemplates] = useState<InspirationTemplate[]>(() =>
    loadJson<InspirationTemplate[]>(STORAGE_TEMPLATES, INITIAL_TEMPLATES),
  );
  const [submissions, setSubmissions] = useState<SavedSubmission[]>(() =>
    loadJson<SavedSubmission[]>(STORAGE_RESPONSES, []),
  );
  const [form, setForm] = useState<FormState>(() => {
    const draft = loadJson<Partial<FormState> | null>(STORAGE_DRAFT, null);
    const base = makeInitialForm(minMeetingDate);
    if (!draft) return base;
    return {
      ...base,
      ...draft,
      nextMeetingDate:
        draft.nextMeetingDate && draft.nextMeetingDate >= minMeetingDate
          ? draft.nextMeetingDate
          : minMeetingDate,
    };
  });

  const [step, setStep] = useState<Step>(1);
  const [errors, setErrors] = useState<{ name?: string; handle?: string; selection?: string }>({});
  const [previewTemplate, setPreviewTemplate] = useState<InspirationTemplate | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [responsesOpen, setResponsesOpen] = useState(false);
  const [latestSubmission, setLatestSubmission] = useState<SavedSubmission | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_TEMPLATES, JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RESPONSES, JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    if (step !== 4) {
      localStorage.setItem(STORAGE_DRAFT, JSON.stringify(form));
    }
  }, [form, step]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const selectedTemplates = useMemo(() => {
    const byId = new Map(templates.map((t) => [t.id, t]));
    return form.selectedTemplateIds
      .map((id) => byId.get(id))
      .filter((t): t is InspirationTemplate => Boolean(t));
  }, [templates, form.selectedTemplateIds]);

  const toggleTemplateSelection = (id: string) => {
    setForm((prev) => {
      const exists = prev.selectedTemplateIds.includes(id);
      return {
        ...prev,
        selectedTemplateIds: exists
          ? prev.selectedTemplateIds.filter((x) => x !== id)
          : [...prev.selectedTemplateIds, id],
      };
    });
  };

  const setManyTemplates = (ids: string[], select: boolean) => {
    setForm((prev) => {
      const next = new Set(prev.selectedTemplateIds);
      for (const id of ids) {
        if (select) next.add(id);
        else next.delete(id);
      }
      return { ...prev, selectedTemplateIds: Array.from(next) };
    });
  };

  const updateFeedback = (id: string, patch: Partial<TemplateFeedback>) => {
    setForm((prev) => {
      const existing = prev.templateFeedback[id] ?? {
        liked: [],
        likedOther: '',
        disliked: [],
        dislikedOther: '',
        comments: '',
        status: 'pending' as const,
      };
      return {
        ...prev,
        section2SkippedAll: false,
        templateFeedback: {
          ...prev.templateFeedback,
          [id]: { ...existing, ...patch },
        },
      };
    });
  };

  const handleContinueFromSection1 = () => {
    const nextErrors: { name?: string; handle?: string } = {};
    if (!form.clientName.trim()) {
      nextErrors.name = 'Please enter your name or brand name.';
    }
    if (!form.instagramHandle.trim()) {
      nextErrors.handle = 'Please enter your Instagram username.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify('Please fill in your name and username first.');
      return;
    }

    if (selectedTemplates.length === 0) {
      setForm((prev) => ({ ...prev, section2SkippedAll: true }));
      setStep(3);
    } else {
      setStep(2);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    const submission: SavedSubmission = {
      ...form,
      id: `sub-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      selectedTemplateTitles: selectedTemplates.map((t) => ({
        id: t.id,
        title: t.title,
        pillar: t.pillar,
        source: t.source,
        handle: t.creatorHandle,
      })),
    };
    setSubmissions((prev) => [submission, ...prev]);

    if (GOOGLE_SHEET_WEBHOOK_URL) {
      try {
        await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(submission),
        });
      } catch {
        // Keep local save even if network call fails
      }
    }

    setLatestSubmission(submission);
    localStorage.removeItem(STORAGE_DRAFT);
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartOver = () => {
    setForm(makeInitialForm(minMeetingDate));
    setLatestSubmission(null);
    setErrors({});
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateTemplate = (id: string, patch: Partial<InspirationTemplate>) => {
    setTemplates((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleAddTemplate = (template: InspirationTemplate) => {
    setTemplates((prev) => [template, ...prev]);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    setForm((prev) => ({
      ...prev,
      selectedTemplateIds: prev.selectedTemplateIds.filter((x) => x !== id),
    }));
  };

  const handleResetDefaults = () => {
    setTemplates(INITIAL_TEMPLATES);
    notify('Restored default template library.');
  };

  const goToStep = (target: Step) => {
    if (target === 4) return;
    if (target > 1 && (!form.clientName.trim() || !form.instagramHandle.trim())) {
      setStep(1);
      setErrors({
        name: !form.clientName.trim() ? 'Please enter your name or brand name.' : undefined,
        handle: !form.instagramHandle.trim() ? 'Please enter your Instagram username.' : undefined,
      });
      notify('Fill in your name and username first.');
      return;
    }
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isDashboard) {
    return (
      <>
        <ResponseDashboard
          onBackToForm={() => {
            window.location.hash = '';
          }}
          onNotify={notify}
        />
        {toast && (
          <div className="toast" role="status">
            <Check size={15} /> {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => setStep(1)}
            aria-label="Single Origin Media home"
          >
            <img
              src="/images/som-logo.jpg"
              alt="Single Origin Media"
              className="brand-logo-img"
            />
            <span>
              <div className="brand-title">Single Origin Media</div>
              <div className="brand-subtitle">
                <Instagram size={11} /> @singleoriginmedia.sg
              </div>
            </span>
          </button>

          {step !== 4 && (
            <nav className="stepper" aria-label="Form sections">
              <button
                type="button"
                className={`step-pill ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}
                onClick={() => goToStep(1)}
              >
                <span className="step-num">
                  {step > 1 ? <Check size={12} strokeWidth={3} /> : '1'}
                </span>
                Selection
              </button>
              <span className="step-sep" />
              <button
                type="button"
                className={`step-pill ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}
                onClick={() => goToStep(2)}
                disabled={selectedTemplates.length === 0}
              >
                <span className="step-num">
                  {step > 2 ? <Check size={12} strokeWidth={3} /> : '2'}
                </span>
                Breakdown
              </button>
              <span className="step-sep" />
              <button
                type="button"
                className={`step-pill ${step === 3 ? 'active' : ''}`}
                onClick={() => goToStep(3)}
              >
                <span className="step-num">3</span>
                Coffee Chat
              </button>
            </nav>
          )}

          <div className="header-actions">
            {step === 1 && form.selectedTemplateIds.length > 0 && (
              <button
                type="button"
                className="selection-counter-chip"
                onClick={handleContinueFromSection1}
              >
                {form.selectedTemplateIds.length} picked
              </button>
            )}
            {isAdmin && (
              <>
                <button
                  type="button"
                  className="icon-text-btn"
                  onClick={() => {
                    window.location.hash = '#dashboard';
                  }}
                  title="Open live Google Sheet dashboard"
                >
                  <BarChart3 size={15} />
                  <span>Dashboard</span>
                </button>
                <button
                  type="button"
                  className="icon-text-btn"
                  onClick={() => setResponsesOpen(true)}
                  title="View local browser responses"
                >
                  <ClipboardList size={15} />
                  <span>Local{submissions.length > 0 ? ` (${submissions.length})` : ''}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={`main-container ${step === 3 || step === 4 ? 'narrow' : ''}`}>
        {step === 1 && (
          <Section1Selection
            templates={templates}
            clientName={form.clientName}
            instagramHandle={form.instagramHandle}
            selectedIds={form.selectedTemplateIds}
            errors={errors}
            onChangeName={(val) => {
              setForm((prev) => ({ ...prev, clientName: val }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            onChangeHandle={(val) => {
              setForm((prev) => ({ ...prev, instagramHandle: val }));
              if (errors.handle) setErrors((prev) => ({ ...prev, handle: undefined }));
            }}
            onToggleTemplate={toggleTemplateSelection}
            onSetManyTemplates={setManyTemplates}
            onPreview={setPreviewTemplate}
            onOpenManage={isAdmin ? () => setManageOpen(true) : undefined}
            onContinue={handleContinueFromSection1}
          />
        )}

        {step === 2 && (
          <Section2Breakdown
            selectedTemplates={selectedTemplates}
            feedbackMap={form.templateFeedback}
            onUpdateFeedback={updateFeedback}
            onSkipEntireSection={() => {
              setForm((prev) => {
                const nextFb = { ...prev.templateFeedback };
                for (const t of selectedTemplates) {
                  if (!nextFb[t.id] || nextFb[t.id].status === 'pending') {
                    nextFb[t.id] = {
                      ...(nextFb[t.id] ?? {
                        liked: [],
                        likedOther: '',
                        disliked: [],
                        dislikedOther: '',
                        comments: '',
                      }),
                      status: 'skipped',
                    };
                  }
                }
                return { ...prev, section2SkippedAll: true, templateFeedback: nextFb };
              });
              setStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSection1={() => {
              setStep(1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onFinishBreakdown={() => {
              setStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {step === 3 && (
          <Section3CoffeeChat
            form={form}
            minMeetingDate={minMeetingDate}
            onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
            onBack={() => {
              setStep(selectedTemplates.length > 0 ? 2 : 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSubmit={handleSubmit}
          />
        )}

        {step === 4 && latestSubmission && (
          <CompletionScreen submission={latestSubmission} onStartOver={handleStartOver} />
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <a
            href="https://www.instagram.com/singleoriginmedia.sg/"
            target="_blank"
            rel="noreferrer"
          >
            Single Origin Media (@singleoriginmedia.sg)
          </a>

          {isAdmin && (
            <div className="footer-links">
              <button
                type="button"
                className="icon-text-btn"
                onClick={() => setManageOpen(true)}
              >
                <SlidersHorizontal size={14} /> Manage Embeds
              </button>
            </div>
          )}
        </div>
      </footer>

      <ImagePreviewModal
        template={previewTemplate}
        selected={previewTemplate ? form.selectedTemplateIds.includes(previewTemplate.id) : false}
        onToggleSelect={toggleTemplateSelection}
        onClose={() => setPreviewTemplate(null)}
      />

      {isAdmin && (
        <>
          <ManageEmbedsModal
            open={manageOpen}
            templates={templates}
            onClose={() => setManageOpen(false)}
            onUpdateTemplate={handleUpdateTemplate}
            onAddTemplate={handleAddTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onResetDefaults={handleResetDefaults}
            onNotify={notify}
          />

          <ResponsesModal
            open={responsesOpen}
            submissions={submissions}
            onClose={() => setResponsesOpen(false)}
            onClearAll={() => {
              setSubmissions([]);
              notify('Cleared saved responses.');
            }}
            onNotify={notify}
          />
        </>
      )}

      {toast && (
        <div className="toast" role="status">
          <Check size={15} /> {toast}
        </div>
      )}
    </div>
  );
}
export default App;
