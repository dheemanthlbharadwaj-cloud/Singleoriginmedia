import { ArrowLeft, CalendarDays, Check, Info, Send } from 'lucide-react';
import { FormState, Pillar } from '../types';
import {
  APPROVAL_OPTIONS,
  AUTOPOST_OPTIONS,
  AVOID_OPTIONS,
  GOAL_OPTIONS,
  PILLARS,
  TIME_SLOT_OPTIONS,
} from '../data/questions';
import { ToggleSwitch } from './ToggleSwitch';

interface Section3CoffeeChatProps {
  form: FormState;
  minMeetingDate: string;
  onChange: (patch: Partial<FormState>) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function Section3CoffeeChat({
  form,
  minMeetingDate,
  onChange,
  onBack,
  onSubmit,
}: Section3CoffeeChatProps) {
  const allPillarsEmphasized = PILLARS.every((p) => form.emphasizePillars.includes(p.id));
  const allAvoidSelected = AVOID_OPTIONS.every((o) => form.avoidItems.includes(o.id));

  const toggleInArray = (arr: string[], value: string) =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];

  const toggleAvoidPillar = (pillar: Pillar) => {
    const next = form.avoidPillars.includes(pillar)
      ? form.avoidPillars.filter((p) => p !== pillar)
      : [...form.avoidPillars, pillar];
    onChange({ avoidPillars: next });
  };

  return (
    <div>
      <section className="hero-card" style={{ padding: '26px 30px' }}>
        <div className="hero-eyebrow">Section 3 · Strategy Wrap-Up</div>
        <h1 className="hero-title" style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2rem)' }}>
          About our <span>coffee chat</span> &amp; next steps
        </h1>
        <p className="hero-desc">
          A few quick questions so we can walk into our next call with a sharp, tailored game plan
          for <strong>{form.clientName || 'your brand'}</strong>.
        </p>
      </section>

      {/* Q1 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">1</span>
          <span>
            Was there anything from the brand analysis you disagreed with or felt didn&apos;t quite
            fit?
          </span>
        </h2>
        <p className="q-help">
          Honest feedback helps me nail your voice faster — no feelings hurt! (Optional)
        </p>
        <textarea
          className="textarea-input"
          placeholder="Share anything that felt slightly off, or skip if everything resonated..."
          value={form.analysisDisagree}
          onChange={(e) => onChange({ analysisDisagree: e.target.value })}
        />
      </div>

      {/* Q2 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">2</span>
          <span>
            Was there anything that stood out significantly (an &ldquo;aha&rdquo; moment or
            direction you loved)?
          </span>
        </h2>
        <p className="q-help">Optional — tell us what excited you most.</p>
        <textarea
          className="textarea-input"
          placeholder="e.g. The myth-busting reel angle, the warm cream aesthetic..."
          value={form.analysisStandout}
          onChange={(e) => onChange({ analysisStandout: e.target.value })}
        />
      </div>

      {/* Q3 */}
      <div className="q-card">
        <div className="mcq-header" style={{ marginBottom: 6 }}>
          <h2 className="q-title" style={{ margin: 0 }}>
            <span className="section-num-badge">3</span>
            Which content pillars do you want to emphasize most moving forward?
          </h2>
          <ToggleSwitch
            checked={allPillarsEmphasized}
            onChange={(next) =>
              onChange({ emphasizePillars: next ? PILLARS.map((p) => p.id) : [] })
            }
          />
        </div>
        <p className="q-help">Select as many as apply.</p>

        <div className="checkbox-grid single-col">
          {PILLARS.map((pillar) => {
            const checked = form.emphasizePillars.includes(pillar.id);
            return (
              <button
                key={pillar.id}
                type="button"
                className={`check-option ${checked ? 'checked' : ''}`}
                onClick={() =>
                  onChange({ emphasizePillars: toggleInArray(form.emphasizePillars, pillar.id) })
                }
              >
                <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                <span className="check-label">
                  <strong>{pillar.label}</strong> —{' '}
                  <span style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {pillar.longDesc}
                  </span>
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
            placeholder="Any specific series or topic you'd love?"
            value={form.emphasizeOther}
            onChange={(e) => onChange({ emphasizeOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q4 */}
      <div className="q-card">
        <div className="mcq-header" style={{ marginBottom: 6 }}>
          <h2 className="q-title" style={{ margin: 0 }}>
            <span className="section-num-badge">4</span>
            Is there anything you definitely DO NOT want me to do?
          </h2>
          <ToggleSwitch
            checked={allAvoidSelected}
            onChange={(next) =>
              onChange({ avoidItems: next ? AVOID_OPTIONS.map((o) => o.id) : [] })
            }
          />
        </div>
        <p className="q-help">Pick any pillars or styles that are off-limits.</p>

        <div style={{ marginBottom: 10 }}>
          <div
            style={{
              fontSize: '0.8rem',
              fontWeight: 800,
              color: 'var(--ink-muted)',
              marginBottom: 7,
            }}
          >
            Content pillars to avoid:
          </div>
          <div className="pillar-avoid-row">
            {PILLARS.map((pillar) => {
              const active = form.avoidPillars.includes(pillar.id);
              return (
                <button
                  key={pillar.id}
                  type="button"
                  className={`avoid-pill ${active ? 'active' : ''}`}
                  onClick={() => toggleAvoidPillar(pillar.id)}
                >
                  {active ? `Avoid: ${pillar.label}` : pillar.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="checkbox-grid single-col">
          {AVOID_OPTIONS.map((opt) => {
            const checked = form.avoidItems.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                className={`check-option ${checked ? 'checked' : ''}`}
                onClick={() => onChange({ avoidItems: toggleInArray(form.avoidItems, opt.id) })}
              >
                <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                <span className="check-label">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="other-inline-wrap">
          <span className="other-inline-label">Other:</span>
          <input
            type="text"
            className="text-input"
            placeholder="Anything else off-limits?"
            value={form.avoidOther}
            onChange={(e) => onChange({ avoidOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q5 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">5</span>
          What is your primary goal / main success metric right now?
        </h2>
        <p className="q-help">Select one or more that matter most this quarter.</p>

        <div className="checkbox-grid">
          {GOAL_OPTIONS.map((opt) => {
            const checked = form.primaryGoals.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                className={`check-option ${checked ? 'checked' : ''}`}
                onClick={() =>
                  onChange({ primaryGoals: toggleInArray(form.primaryGoals, opt.id) })
                }
              >
                <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                <span className="check-label">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="other-inline-wrap">
          <span className="other-inline-label">Other:</span>
          <input
            type="text"
            className="text-input"
            placeholder="Any other goal you're aiming for?"
            value={form.primaryGoalOther}
            onChange={(e) => onChange({ primaryGoalOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q6 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">6</span>
          What&apos;s the #1 thing making content hard for you right now?
        </h2>
        <p className="q-help">Optional — e.g. no time, camera shy, running out of ideas.</p>
        <input
          type="text"
          className="text-input"
          placeholder="Write a quick line..."
          value={form.biggestChallenge}
          onChange={(e) => onChange({ biggestChallenge: e.target.value })}
        />
      </div>

      {/* Q7 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">7</span>
          How would you like to handle approvals?
        </h2>
        <p className="q-help">Choose the workflow that feels most comfortable.</p>

        <div className="checkbox-grid single-col">
          {APPROVAL_OPTIONS.map((opt) => {
            const checked = form.approvalStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`check-option ${checked ? 'checked' : ''}`}
                onClick={() => onChange({ approvalStyle: opt.id })}
              >
                <span className="radio-dot" />
                <span className="check-label">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="other-inline-wrap">
          <span className="other-inline-label">Other:</span>
          <input
            type="text"
            className="text-input"
            placeholder="Prefer a custom approval flow? Let us know..."
            value={form.approvalOther}
            onChange={(e) => onChange({ approvalOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q8 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">8</span>
          Would you like me to handle autoposting for you?
        </h2>
        <div className="callout-note" style={{ marginTop: 10 }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Note: Autoposting is not available right now, but will be available once our contract
            starts.
          </span>
        </div>

        <div className="checkbox-grid single-col">
          {AUTOPOST_OPTIONS.map((opt) => {
            const checked = form.autoposting === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`check-option ${checked ? 'checked' : ''}`}
                onClick={() => onChange({ autoposting: opt.id })}
              >
                <span className="radio-dot" />
                <span className="check-label">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Q9 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">9</span>
          When works best for our next meeting (Online)?
        </h2>
        <p className="q-help">
          Showing next week — earliest selectable date is <strong>{minMeetingDate}</strong> (7 days
          from today).
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 320 }}>
          <CalendarDays size={20} color="#9E1B32" />
          <input
            type="date"
            className="text-input"
            min={minMeetingDate}
            value={form.nextMeetingDate}
            onChange={(e) => onChange({ nextMeetingDate: e.target.value })}
          />
        </div>

        <div className="time-slot-row">
          {TIME_SLOT_OPTIONS.map((slot) => (
            <button
              key={slot}
              type="button"
              className={`avoid-pill ${form.nextMeetingTime === slot ? 'active' : ''}`}
              onClick={() =>
                onChange({ nextMeetingTime: form.nextMeetingTime === slot ? '' : slot })
              }
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {/* Q10 */}
      <div className="q-card">
        <h2 className="q-title">
          <span className="section-num-badge">10</span>
          Anything else on your mind?
        </h2>
        <p className="q-help">Optional — drop any links, ideas, or questions here.</p>
        <textarea
          className="textarea-input"
          placeholder="Tell us anything else we should know..."
          value={form.anythingElse}
          onChange={(e) => onChange({ anythingElse: e.target.value })}
        />
      </div>

      {/* Submit Bar */}
      <div className="form-nav-footer">
        <button type="button" className="btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} /> Back
        </button>

        <button type="button" className="btn-primary" onClick={onSubmit}>
          Submit Responses <Send size={16} />
        </button>
      </div>
    </div>
  );
}
