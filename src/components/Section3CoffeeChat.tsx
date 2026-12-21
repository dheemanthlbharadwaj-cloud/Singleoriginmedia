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
  const allAvoidSelected =
    PILLARS.every((p) => form.avoidPillars.includes(p.id)) &&
    AVOID_OPTIONS.every((o) => form.avoidItems.includes(o.id));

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
      <h1
        className="hero-title"
        style={{ fontSize: 'clamp(1.5rem, 2.8vw, 1.9rem)', marginBottom: 18 }}
      >
        About Our <span>Coffee Chat</span> &amp; Next Steps
      </h1>

      {/* Q1 */}
      <div className="q-card">
        <h2 className="q-title" style={{ marginBottom: 10 }}>
          <span className="section-num-badge">1</span>
          <span>
            Was there anything from the brand analysis you disagreed with or felt didn&apos;t quite
            fit?
          </span>
        </h2>
        <textarea
          className="textarea-input"
          placeholder="Optional"
          value={form.analysisDisagree}
          onChange={(e) => onChange({ analysisDisagree: e.target.value })}
        />
      </div>

      {/* Q2 */}
      <div className="q-card">
        <h2 className="q-title" style={{ marginBottom: 10 }}>
          <span className="section-num-badge">2</span>
          <span>
            Was there anything that stood out significantly (an &ldquo;aha&rdquo; moment or
            direction you loved)?
          </span>
        </h2>
        <textarea
          className="textarea-input"
          placeholder="Optional"
          value={form.analysisStandout}
          onChange={(e) => onChange({ analysisStandout: e.target.value })}
        />
      </div>

      {/* Q3 */}
      <div className="q-card">
        <div className="mcq-header" style={{ marginBottom: 12 }}>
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
                  <strong>{pillar.label}</strong>:{' '}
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
            placeholder="Other..."
            value={form.emphasizeOther}
            onChange={(e) => onChange({ emphasizeOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q4 */}
      <div className="q-card">
        <div className="mcq-header" style={{ marginBottom: 12 }}>
          <h2 className="q-title" style={{ margin: 0 }}>
            <span className="section-num-badge">4</span>
            Is there anything you definitely DO NOT want me to do?
          </h2>
          <ToggleSwitch
            checked={allAvoidSelected}
            onChange={(next) =>
              onChange({
                avoidPillars: next ? PILLARS.map((p) => p.id) : [],
                avoidItems: next ? AVOID_OPTIONS.map((o) => o.id) : [],
              })
            }
          />
        </div>

        <div className="checkbox-grid single-col">
          {PILLARS.map((pillar) => {
            const checked = form.avoidPillars.includes(pillar.id);
            return (
              <button
                key={`avoid-pillar-${pillar.id}`}
                type="button"
                className={`check-option ${checked ? 'checked' : ''}`}
                onClick={() => toggleAvoidPillar(pillar.id)}
              >
                <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                <span className="check-label">
                  I do not want the <strong>{pillar.label}</strong> content pillar
                </span>
              </button>
            );
          })}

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
        <h2 className="q-title" style={{ marginBottom: 12 }}>
          <span className="section-num-badge">5</span>
          What is your primary goal / main success metric right now?
        </h2>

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
            placeholder="Other..."
            value={form.primaryGoalOther}
            onChange={(e) => onChange({ primaryGoalOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q6 */}
      <div className="q-card">
        <h2 className="q-title" style={{ marginBottom: 10 }}>
          <span className="section-num-badge">6</span>
          What&apos;s the #1 thing making content hard for you right now?
        </h2>
        <input
          type="text"
          className="text-input"
          placeholder="Optional"
          value={form.biggestChallenge}
          onChange={(e) => onChange({ biggestChallenge: e.target.value })}
        />
      </div>

      {/* Q7 */}
      <div className="q-card">
        <h2 className="q-title" style={{ marginBottom: 12 }}>
          <span className="section-num-badge">7</span>
          How would you like to handle approvals?
        </h2>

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
            placeholder="Other..."
            value={form.approvalOther}
            onChange={(e) => onChange({ approvalOther: e.target.value })}
          />
        </div>
      </div>

      {/* Q8 */}
      <div className="q-card">
        <h2 className="q-title" style={{ marginBottom: 10 }}>
          <span className="section-num-badge">8</span>
          Would you like me to handle autoposting for you?
        </h2>
        <div className="callout-note">
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Autoposting is not available yet, but will be available during the contract.</span>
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
        <h2 className="q-title" style={{ marginBottom: 12 }}>
          <span className="section-num-badge">9</span>
          When works best for our next meeting (Online)?
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 320, opacity: form.nextMeetingLater ? 0.45 : 1 }}>
          <CalendarDays size={20} color="#9E1B32" />
          <input
            type="date"
            className="text-input"
            min={minMeetingDate}
            disabled={form.nextMeetingLater}
            value={form.nextMeetingDate}
            onChange={(e) => onChange({ nextMeetingDate: e.target.value })}
          />
        </div>

        <div className="time-slot-row" style={{ opacity: form.nextMeetingLater ? 0.45 : 1 }}>
          {TIME_SLOT_OPTIONS.map((slot) => (
            <button
              key={slot}
              type="button"
              disabled={form.nextMeetingLater}
              className={`avoid-pill ${form.nextMeetingTime === slot ? 'active' : ''}`}
              onClick={() =>
                onChange({ nextMeetingTime: form.nextMeetingTime === slot ? '' : slot })
              }
            >
              {slot}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`check-option ${form.nextMeetingLater ? 'checked' : ''}`}
          style={{ marginTop: 14, width: '100%', maxWidth: 360 }}
          onClick={() => onChange({ nextMeetingLater: !form.nextMeetingLater })}
        >
          <span className="check-box">
            {form.nextMeetingLater && <Check size={13} strokeWidth={3} />}
          </span>
          <span className="check-label">I&apos;ll let you know at a later date</span>
        </button>
      </div>

      {/* Q10 */}
      <div className="q-card">
        <h2 className="q-title" style={{ marginBottom: 10 }}>
          <span className="section-num-badge">10</span>
          Anything else on your mind?
        </h2>
        <textarea
          className="textarea-input"
          placeholder="Optional"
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
          Submit <Send size={16} />
        </button>
      </div>
    </div>
  );
}
