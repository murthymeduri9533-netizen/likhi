'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { css } from 'styled-system/css';

export interface WizardStepDef {
  title: string;
  subtitle: string;
  fields: Array<{ name: string; label: string; placeholder: string; type?: string }>;
}

export function MultiStepWizard({
  title,
  steps,
  submitLabel = 'Complete & Submit'
}: {
  title: string;
  steps: WizardStepDef[];
  submitLabel?: string;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const current = steps[stepIdx];

  if (done) {
    return (
      <div className={boxStyle}>
        <h2 className={css({ fontSize: '20px', fontWeight: 700, m: 0, color: 'ink.primary' })}>
          {title} — Completed
        </h2>
        <p className={css({ fontSize: '13px', color: 'ink.secondary', mt: '6px' })}>
          All {steps.length} steps submitted successfully.
        </p>
        <div className={css({ bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', p: '12px', mt: '12px', fontSize: '12.5px' })}>
          {Object.entries(values).map(([k, v]) => (
            <div key={k} className={css({ mb: '4px' })}>
              <strong>{k}:</strong> {v || '—'}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setStepIdx(0);
          }}
          className={primaryBtn}
        >
          Start Again
        </button>
      </div>
    );
  }

  return (
    <div className={boxStyle}>
      <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '14px', flexWrap: 'wrap', gap: '8px' })}>
        <h2 className={css({ fontSize: '18px', fontWeight: 700, m: 0, color: 'ink.primary' })}>{title}</h2>
        <span className={css({ fontSize: '12px', fontWeight: 600, color: 'navy.cta' })}>
          Step {stepIdx + 1} of {steps.length}
        </span>
      </div>

      {/* Stepper */}
      <div className={css({ display: 'flex', gap: '6px', mb: '18px', flexWrap: 'wrap' })}>
        {steps.map((s, idx) => (
          <div
            key={s.title}
            className={css({
              flex: 1,
              minWidth: '100px',
              p: '8px 10px',
              borderRadius: 'md',
              border: '1px solid',
              borderColor: idx === stepIdx ? 'navy.cta' : 'navy.border',
              bg: idx === stepIdx ? 'navy.cta' : 'navy.canvas',
              color: idx === stepIdx ? '#FDFCFB' : 'ink.secondary',
              fontSize: '11.5px',
              fontWeight: 600
            })}
          >
            {idx + 1}. {s.title}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.form
          key={stepIdx}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.18 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (stepIdx < steps.length - 1) setStepIdx(stepIdx + 1);
            else setDone(true);
          }}
          className={css({ display: 'flex', flexDirection: 'column', gap: '12px' })}
        >
          <p className={css({ fontSize: '13px', color: 'ink.muted', m: 0 })}>{current.subtitle}</p>
          {current.fields.map((f) => (
            <div key={f.name}>
              <label className={css({ display: 'block', fontSize: '12.5px', fontWeight: 600, mb: '4px', color: 'ink.primary' })}>
                {f.label}
              </label>
              <input
                type={f.type || 'text'}
                placeholder={f.placeholder}
                value={values[f.name] || ''}
                onChange={(e) => setValues((prev) => ({ ...prev, [f.name]: e.target.value }))}
                required
                className={css({
                  width: '100%',
                  bg: 'navy.canvas',
                  color: 'ink.primary',
                  border: '1px solid',
                  borderColor: 'navy.border',
                  borderRadius: 'md',
                  px: '12px',
                  py: '9px',
                  fontSize: '13.5px',
                  outline: 'none'
                })}
              />
            </div>
          ))}
          <div className={css({ display: 'flex', justifyContent: 'space-between', mt: '6px' })}>
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className={secondaryBtn}
            >
              Previous
            </button>
            <button type="submit" className={primaryBtn}>
              {stepIdx < steps.length - 1 ? 'Next Step' : submitLabel}
            </button>
          </div>
        </motion.form>
      </AnimatePresence>
    </div>
  );
}

const boxStyle = css({
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '20px',
  p: '24px',
  maxWidth: '640px',
  width: '100%',
  mx: 'auto'
});
const primaryBtn = css({
  bg: 'navy.cta',
  color: '#FDFCFB',
  border: 'none',
  borderRadius: '999px',
  px: '18px',
  py: '9px',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer'
});
const secondaryBtn = css({
  bg: 'navy.canvas',
  color: 'ink.secondary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '999px',
  px: '16px',
  py: '9px',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer'
});
