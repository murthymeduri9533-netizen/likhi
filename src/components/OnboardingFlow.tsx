'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Circle, Eye, EyeOff, Lock, MailCheck, Zap } from 'lucide-react';
import { css } from 'styled-system/css';
import { evaluatePasswordRules } from '@/lib/passwordRules';
import { EXPERIENCE_OPTIONS, ROLE_CARDS, SKILL_OPTIONS } from '@/lib/scenarios';
import { useLikhiStore } from '@/store/likhiStore';
import type { ExperienceLevel, LikhiSession, RoleFocus, UserProfile } from '@/types/likhi';

const TRANSITION = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

const DOMAINS = [
  'Banking / Financial Services',
  'Healthcare',
  'Retail / E-commerce',
  'Telecom',
  'CUSTOM'
];

export function OnboardingFlow({
  initialStep = 'auth',
  initialUser = null
}: {
  initialStep?: 'auth' | 'profile' | 'domain';
  initialUser?: { name: string; email: string } | null;
}) {
  const setSession = useLikhiStore((s) => s.setSession);
  const [step, setStep] = useState<'auth' | 'verify' | 'profile' | 'domain'>(initialStep);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');

  // Auth fields
  const [email, setEmail] = useState(initialUser?.email || '');
  const [name, setName] = useState(initialUser?.name || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 6-digit email verification state
  const [expectedCode, setExpectedCode] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (initialUser) {
      setName(initialUser.name);
      setEmail(initialUser.email);
      setStep('profile');
    }
  }, [initialUser]);

  // Step 2: Profile
  const [targetTitle, setTargetTitle] = useState('Junior / Mid-Level BA-PM');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'Elicitation & stakeholder interviews',
    'Real-time use cases & functional cases'
  ]);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | ''>('');
  const [interviewScale, setInterviewScale] = useState<'Fresher' | '3+ Years' | ''>('');

  // Step 3: Domain & Role
  const [domainChoice, setDomainChoice] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [roleFocus, setRoleFocus] = useState<RoleFocus | ''>('');
  const [errorMsg, setErrorMsg] = useState('');

  const pwEvaluation = evaluatePasswordRules(password);

  const authMutation = useMutation({
    mutationFn: async () => {
      const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        authMode === 'signup'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      return data as {
        user: { name: string; email: string };
        session: LikhiSession | null;
        verificationCode?: string;
      };
    },
    onSuccess: (data) => {
      setPassword('');
      setName(data.user.name);
      setEmail(data.user.email);
      if (authMode === 'login') {
        if (data.session) {
          setSession(data.session);
        } else {
          setStep('profile');
        }
      } else {
        setExpectedCode(data.verificationCode || '397615');
        setOtpDigits(['', '', '', '', '', '']);
        setStep('verify');
      }
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const domain = domainChoice === 'CUSTOM' ? customDomain.trim() : domainChoice;
      const profile: UserProfile = {
        name: name.trim(),
        email: email.trim(),
        targetTitle: targetTitle.trim(),
        targetSkills: selectedSkills,
        experienceLevel: experienceLevel as ExperienceLevel,
        interviewScale:
          experienceLevel === 'Interview-Focused' ? (interviewScale as 'Fresher' | '3+ Years') : null
      };
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, domain, roleFocus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Onboarding validation failed');
      return data as LikhiSession;
    },
    onSuccess: (session) => setSession(session),
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (authMode === 'signup' && !pwEvaluation.valid) {
      setErrorMsg('Please satisfy all password rules before creating your account.');
      return;
    }
    authMutation.mutate();
  };

  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const entered = otpDigits.join('');
    if (entered !== expectedCode) {
      setErrorMsg('Verification code does not match. Please enter the 6-digit code.');
      return;
    }
    setStep('profile');
  };

  const handleProfileNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (selectedSkills.length === 0) {
      setErrorMsg('Select at least one target competency.');
      return;
    }
    if (!experienceLevel) {
      setErrorMsg('Select your Experience Level.');
      return;
    }
    if (experienceLevel === 'Interview-Focused' && !interviewScale) {
      setErrorMsg('Select Interview Scale (Fresher or 3+ Years).');
      return;
    }
    setStep('domain');
  };

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    createSessionMutation.mutate();
  };

  return (
    <div className={wrapStyle}>
      <motion.div
        initial={{ opacity: 0, scale: 0.985, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={TRANSITION}
        className={step === 'auth' || step === 'verify' ? compactCardStyle : wideCardStyle}
      >
        <div className={headerRowStyle}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
            <span className={badgeStyle}>
              <Zap size={12} /> LIKHI
            </span>
            <span className={css({ fontSize: '11px', color: 'ink.secondary', fontWeight: 600, letterSpacing: '0.05em' })}>
              IT DELIVERY SIMULATOR
            </span>
          </div>
          <span className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'ink.muted' })}>
            <Lock size={11} /> Secure Session
          </span>
        </div>

        <AnimatePresence mode="wait">
          {step === 'auth' && (
            <motion.form
              key={`auth-${authMode}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={handleAuthSubmit}
              className={formStackStyle}
            >
              {/* Mode Switcher */}
              <div className={css({ display: 'flex', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', p: '4px', position: 'relative' })}>
                {(['signup', 'login'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setAuthMode(m);
                      setErrorMsg('');
                    }}
                    className={css({
                      flex: 1,
                      position: 'relative',
                      py: '8px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      bg: 'transparent',
                      border: 'none',
                      color: authMode === m ? 'ink.primary' : 'ink.secondary',
                      cursor: 'pointer',
                      zIndex: 1
                    })}
                  >
                    {authMode === m && (
                      <motion.span
                        layoutId="authTabIndicator"
                        transition={TRANSITION}
                        className={css({
                          position: 'absolute',
                          inset: 0,
                          bg: 'navy.cta',
                          border: '1px solid',
                          borderColor: 'navy.highlight',
                          borderRadius: 'sm',
                          zIndex: -1
                        })}
                      />
                    )}
                    {m === 'signup' ? 'New User' : 'Existing User'}
                  </button>
                ))}
              </div>

              <div className={css({ textAlign: 'center', py: '4px' })}>
                <h1 className={titleStyle}>
                  {authMode === 'signup' ? 'Create an account' : 'Welcome back'}
                </h1>
                <p className={subStyle}>
                  {authMode === 'signup'
                    ? 'Please enter your details to create an account.'
                    : 'Enter your details to sign in to your LIKHI workspace.'}
                </p>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className={labelStyle}>Full Name</label>
                  <input
                    className={inputStyle}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              )}

              <div>
                <label className={labelStyle}>Email</label>
                <input
                  className={inputStyle}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Password</label>
                <div className={css({ position: 'relative' })}>
                  <input
                    className={css({ ...inputRaw, pr: '38px' })}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authMode === 'signup' ? 'Create a strong password' : 'Enter your password'}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className={css({
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      bg: 'transparent',
                      border: 'none',
                      color: 'ink.secondary',
                      cursor: 'pointer',
                      display: 'inline-flex'
                    })}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <AnimatePresence>
                  {authMode === 'signup' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={TRANSITION}
                      className={css({
                        mt: '10px',
                        p: '10px 12px',
                        bg: 'navy.canvas',
                        border: '1px solid',
                        borderColor: 'navy.border',
                        borderRadius: 'md',
                        overflow: 'hidden'
                      })}
                    >
                      <div className={css({ display: 'flex', justifyContent: 'space-between', fontSize: '11px', mb: '6px', color: 'ink.secondary' })}>
                        <span>Password Rules</span>
                        <strong className={css({ color: pwEvaluation.valid ? 'status.pass' : 'ink.primary' })}>
                          {pwEvaluation.score} / {pwEvaluation.rules.length}
                        </strong>
                      </div>
                      <div className={css({ height: '4px', bg: 'navy.surface', borderRadius: 'sm', overflow: 'hidden', mb: '8px' })}>
                        <motion.div
                          animate={{ width: `${(pwEvaluation.score / pwEvaluation.rules.length) * 100}%` }}
                          transition={{ duration: 0.2 }}
                          style={{
                            height: '100%',
                            background: pwEvaluation.valid ? '#22C55E' : '#FDFCFB'
                          }}
                        />
                      </div>
                      <div className={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                        {pwEvaluation.rules.map((r) => (
                          <div
                            key={r.id}
                            className={css({
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '11px',
                              color: r.passed ? 'status.pass' : 'ink.muted',
                              transition: 'color 0.15s ease'
                            })}
                          >
                            {r.passed ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                            <span>{r.label}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={authMutation.isPending}
                className={primaryBtnStyle}
              >
                {authMutation.isPending
                  ? 'Please wait...'
                  : authMode === 'signup'
                    ? 'Send verification code'
                    : 'Sign In'}
              </motion.button>

              <div className={css({ textAlign: 'center', fontSize: '12px', color: 'ink.secondary', pt: '4px' })}>
                {authMode === 'signup' ? (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setErrorMsg('');
                      }}
                      className={linkBtnStyle}
                    >
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    New to LIKHI?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setErrorMsg('');
                      }}
                      className={linkBtnStyle}
                    >
                      Create an account
                    </button>
                  </>
                )}
              </div>
            </motion.form>
          )}

          {step === 'verify' && (
            <motion.form
              key="verify"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={handleVerifySubmit}
              className={formStackStyle}
            >
              <div className={css({ textAlign: 'center' })}>
                <div className={css({ display: 'inline-flex', p: '10px', borderRadius: '999px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', mb: '10px', color: 'navy.highlight' })}>
                  <MailCheck size={20} />
                </div>
                <h1 className={titleStyle}>Check your email</h1>
                <p className={subStyle}>
                  Enter the 6-digit code sent to <strong className={css({ color: 'ink.primary' })}>{email}</strong>
                </p>
              </div>

              <div className={css({ display: 'flex', justifyContent: 'center', gap: '8px', my: '6px' })}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={css({
                      width: '44px',
                      height: '48px',
                      textAlign: 'center',
                      fontSize: '18px',
                      fontWeight: 700,
                      bg: 'navy.canvas',
                      color: 'ink.primary',
                      border: '1px solid',
                      borderColor: digit ? 'navy.highlight' : 'navy.border',
                      borderRadius: 'md',
                      outline: 'none'
                    })}
                  />
                ))}
              </div>

              {/* Simulated Local Email Notice */}
              <div className={css({ p: '10px 12px', bg: 'navy.canvas', border: '1px dashed', borderColor: 'navy.border', borderRadius: 'md', fontSize: '12px', color: 'ink.secondary', textAlign: 'center' })}>
                Simulated Email Code (expires in 10 min):{' '}
                <strong className={css({ color: 'ink.primary', letterSpacing: '0.15em' })}>{expectedCode}</strong>{' '}
                <button
                  type="button"
                  onClick={() => setOtpDigits(expectedCode.split(''))}
                  className={linkBtnStyle}
                >
                  Auto-fill
                </button>
              </div>

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className={primaryBtnStyle}
              >
                Verify &amp; Continue to Profile
              </motion.button>
            </motion.form>
          )}

          {step === 'profile' && (
            <motion.form
              key="profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={handleProfileNext}
              className={formStackStyle}
            >
              <div>
                <h1 className={titleStyle}>Profile, Competencies &amp; Experience</h1>
                <p className={subStyle}>
                  LIKHI automatically assigns realistic delivery tools—no tool configuration required.
                </p>
              </div>
              <div>
                <label className={labelStyle}>Current / Target Title</label>
                <input
                  className={inputStyle}
                  value={targetTitle}
                  onChange={(e) => setTargetTitle(e.target.value)}
                />
              </div>
              <div>
                <label className={labelStyle}>Target Skill Set (Multi-select)</label>
                <div className={chipGridStyle}>
                  {SKILL_OPTIONS.map((skill) => {
                    const active = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={css({
                          textAlign: 'left',
                          fontSize: '12px',
                          p: '8px 10px',
                          borderRadius: 'md',
                          border: '1px solid',
                          borderColor: active ? 'navy.highlight' : 'navy.border',
                          bg: active ? 'navy.cta' : 'navy.canvas',
                          color: active ? 'ink.primary' : 'ink.secondary',
                          cursor: 'pointer',
                          transition: 'all 0.16s ease'
                        })}
                      >
                        {active ? '✓ ' : '+ '}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className={labelStyle}>Experience Level</label>
                <select
                  className={inputStyle}
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                >
                  <option value="">-- Select Experience Level --</option>
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.id}
                    </option>
                  ))}
                </select>
                {experienceLevel && (
                  <p className={css({ fontSize: '12px', color: 'ink.secondary', mt: '6px' })}>
                    {EXPERIENCE_OPTIONS.find((x) => x.id === experienceLevel)?.description}
                  </p>
                )}
                {experienceLevel === 'Interview-Focused' && (
                  <div className={subToggleStyle}>
                    <span className={css({ fontSize: '12px', fontWeight: 600, color: 'navy.highlight' })}>
                      Interview Scale:
                    </span>
                    {(['Fresher', '3+ Years'] as const).map((sc) => (
                      <label key={sc} className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' })}>
                        <input
                          type="radio"
                          name="interviewScale"
                          checked={interviewScale === sc}
                          onChange={() => setInterviewScale(sc)}
                        />
                        {sc}
                      </label>
                    ))}
                  </div>
                )}
              </div>
              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <div className={css({ display: 'flex', justifyContent: 'flex-end', gap: '10px' })}>
                <button type="submit" className={primaryBtnStyle}>
                  Continue to Domain &amp; Role
                </button>
              </div>
            </motion.form>
          )}

          {step === 'domain' && (
            <motion.form
              key="domain"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={handleLaunch}
              className={formStackStyle}
            >
              <div>
                <h1 className={titleStyle}>Domain &amp; Primary Role Focus</h1>
                <p className={subStyle}>
                  Confirming locks one client scenario, delivery model, KT brief, and cross-functional team.
                </p>
              </div>
              <div>
                <label className={labelStyle}>Industry Domain</label>
                <select
                  className={inputStyle}
                  value={domainChoice}
                  onChange={(e) => setDomainChoice(e.target.value)}
                >
                  <option value="">-- Select Domain --</option>
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d === 'CUSTOM' ? 'Other (Specify below)' : d}
                    </option>
                  ))}
                </select>
                {domainChoice === 'CUSTOM' && (
                  <input
                    className={css({ ...inputRaw, mt: '8px' })}
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="Enter custom industry (e.g., Insurance, Logistics, EdTech)"
                  />
                )}
              </div>
              <div>
                <label className={labelStyle}>Primary Role Focus</label>
                <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' })}>
                  {ROLE_CARDS.map((card) => {
                    const selected = roleFocus === card.id;
                    return (
                      <div
                        key={card.id}
                        onClick={() => setRoleFocus(card.id)}
                        className={css({
                          p: '12px',
                          borderRadius: 'md',
                          border: '1px solid',
                          borderColor: selected ? 'navy.highlight' : 'navy.border',
                          bg: selected ? 'rgba(35, 65, 118, 0.55)' : 'navy.canvas',
                          cursor: 'pointer',
                          transition: 'border-color 0.16s ease'
                        })}
                      >
                        <div className={css({ fontSize: '14px', fontWeight: 700, mb: '4px', color: selected ? 'navy.highlight' : 'ink.primary' })}>
                          {card.title}
                        </div>
                        <div className={css({ fontSize: '12px', color: 'ink.secondary', mb: '6px' })}>
                          {card.summary}
                        </div>
                        <div className={css({ fontSize: '11px', color: 'navy.highlight' })}>{card.teamNote}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <div className={css({ display: 'flex', justifyContent: 'space-between', gap: '10px' })}>
                <button type="button" onClick={() => setStep('profile')} className={secondaryBtnStyle}>
                  Back
                </button>
                <button
                  type="submit"
                  disabled={createSessionMutation.isPending}
                  className={primaryBtnStyle}
                >
                  {createSessionMutation.isPending ? 'Aligning Scenario & KT...' : 'Auto-Align & Launch Simulator'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

const inputRaw = {
  width: '100%',
  bg: 'navy.canvas',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'md',
  px: '12px',
  py: '9px',
  fontSize: '14px',
  outline: 'none'
};

const wrapStyle = css({
  minHeight: '100vh',
  bg: 'navy.canvas',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: '24px'
});
const compactCardStyle = css({
  maxWidth: '460px',
  width: '100%',
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'lg',
  p: '26px'
});
const wideCardStyle = css({
  maxWidth: '860px',
  width: '100%',
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'lg',
  p: '28px'
});
const headerRowStyle = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px',
  pb: '14px',
  mb: '18px',
  borderBottom: '1px solid',
  borderColor: 'navy.border'
});
const badgeStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  bg: 'navy.cta',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.highlight',
  fontWeight: 700,
  fontSize: '12px',
  px: '9px',
  py: '3px',
  borderRadius: 'sm',
  letterSpacing: '0.06em'
});
const formStackStyle = css({ display: 'flex', flexDirection: 'column', gap: '14px' });
const titleStyle = css({ fontSize: '21px', fontWeight: 700, m: 0, color: 'ink.primary' });
const subStyle = css({ fontSize: '13px', color: 'ink.secondary', mt: '4px', mb: 0 });
const labelStyle = css({ display: 'block', fontSize: '12.5px', fontWeight: 600, mb: '5px', color: 'ink.primary' });
const inputStyle = css(inputRaw);
const chipGridStyle = css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '6px' });
const subToggleStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  mt: '8px',
  p: '8px 12px',
  bg: 'navy.canvas',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'md'
});
const errorStyle = css({
  p: '10px 12px',
  borderRadius: 'md',
  bg: 'rgba(239, 68, 68, 0.14)',
  border: '1px solid',
  borderColor: 'status.danger',
  color: '#FCA5A5',
  fontSize: '12.5px'
});
const primaryBtnStyle = css({
  width: '100%',
  bg: 'navy.cta',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.highlight',
  borderRadius: 'md',
  px: '16px',
  py: '10px',
  fontWeight: 600,
  fontSize: '14px',
  cursor: 'pointer'
});
const secondaryBtnStyle = css({
  bg: 'navy.canvas',
  color: 'ink.secondary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'md',
  px: '14px',
  py: '10px',
  fontWeight: 600,
  fontSize: '13px',
  cursor: 'pointer'
});
const linkBtnStyle = css({
  bg: 'transparent',
  border: 'none',
  color: 'navy.highlight',
  textDecoration: 'underline',
  fontWeight: 600,
  fontSize: '12px',
  cursor: 'pointer',
  p: 0
});
