'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Circle, Eye, EyeOff, Globe, Lock, Mail, MailCheck, Plus, Search, User, X } from 'lucide-react';
import { css } from 'styled-system/css';
import { setAccessToken } from '@/lib/authClient';
import { evaluatePasswordRules } from '@/lib/passwordRules';
import { EXPERIENCE_OPTIONS, ROLE_CARDS } from '@/lib/scenarios';
import { useLikhiStore } from '@/store/likhiStore';
import type { ExperienceLevel, LikhiSession, RoleFocus, UserProfile } from '@/types/likhi';
import { LikhiCoinLogo } from './LikhiCoinLogo';

const TRANSITION = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

const DOMAINS = [
  'Banking / Financial Services',
  'Healthcare',
  'Retail / E-commerce',
  'Telecom',
  'CUSTOM'
];

// Dynamic role-based skills are fetched from /api/skills/suggest and combined with user-entered skills

export function OnboardingFlow({
  initialStep = 'auth',
  initialUser = null
}: {
  initialStep?: 'auth' | 'setup';
  initialUser?: { name: string; email: string } | null;
}) {
  const setSession = useLikhiStore((s) => s.setSession);
  const [step, setStep] = useState<'auth' | 'verify' | 'progressive-name' | 'setup'>(initialStep);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Auth fields
  const [email, setEmail] = useState(initialUser?.email || '');
  const [name, setName] = useState(initialUser?.name || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Signup 6-digit email verification state
  const [expectedCode, setExpectedCode] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [googleConflict, setGoogleConflict] = useState(false);

  useEffect(() => {
    if (initialUser) {
      setName(initialUser.name);
      setEmail(initialUser.email);
      setStep(initialUser.name ? 'setup' : 'progressive-name');
    }
  }, [initialUser]);

  // 1-Screen Setup State
  const [domainChoice, setDomainChoice] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [roleFocus, setRoleFocus] = useState<RoleFocus | ''>('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [skillQuery, setSkillQuery] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | ''>('');
  const [interviewScale, setInterviewScale] = useState<'Fresher' | '3+ Years' | ''>('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeDomain = domainChoice === 'CUSTOM' ? customDomain.trim() : domainChoice;

  const skillSuggestionsQuery = useQuery({
    queryKey: ['skill-suggestions', roleFocus, activeDomain, skillQuery],
    enabled: step === 'setup' && Boolean(roleFocus),
    queryFn: async () => {
      const params = new URLSearchParams({ role: roleFocus || 'BA' });
      if (activeDomain) params.set('domain', activeDomain);
      if (skillQuery.trim()) params.set('q', skillQuery.trim());
      const res = await fetch(`/api/skills/suggest?${params.toString()}`);
      if (!res.ok) throw new Error('Could not load skill suggestions');
      return res.json() as Promise<{
        skills: string[];
        source: 'online-esco' | 'offline-fallback';
      }>;
    },
    staleTime: 60_000
  });

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkills = () => {
    const entries = customSkillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) return;
    setSelectedSkills((prev) => Array.from(new Set([...prev, ...entries])));
    setCustomSkillInput('');
  };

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
        if (data.session) setSession(data.session);
        else setStep('setup');
      } else {
        setExpectedCode(data.verificationCode || '397615');
        setOtpDigits(['', '', '', '', '', '']);
        setStep('verify');
      }
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const googleOauthMutation = useMutation({
    mutationFn: async (linkExisting?: boolean) => {
      const res = await fetch('/api/auth/oauth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() || undefined, name: name.trim() || undefined, linkExisting })
      });
      const data = await res.json();
      if (res.status === 409) {
        setGoogleConflict(true);
        throw new Error(data.error);
      }
      if (!res.ok) throw new Error(data.error || 'Google sign-in failed');
      return data as {
        user: { name: string; email: string };
        accessToken: string;
        needsProfileName: boolean;
        session: LikhiSession | null;
      };
    },
    onSuccess: (data) => {
      setGoogleConflict(false);
      setAccessToken(data.accessToken);
      setEmail(data.user.email);
      setName(data.user.name);
      if (data.session) setSession(data.session);
      else if (data.needsProfileName) setStep('progressive-name');
      else setStep('setup');
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const domain = domainChoice === 'CUSTOM' ? customDomain.trim() : domainChoice;
      const profile: UserProfile = {
        name: name.trim(),
        email: email.trim(),
        targetTitle: roleFocus || 'BA / PM',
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
      if (!res.ok) throw new Error(data.error || 'Please complete all selections.');
      return data as LikhiSession;
    },
    onSuccess: (session) => setSession(session),
    onError: (err: Error) => setErrorMsg(err.message)
  });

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
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setOtpDigits(next);
    otpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (otpDigits.join('') !== expectedCode) {
      setErrorMsg('Verification code does not match. Please enter the 6-digit code.');
      return;
    }
    setStep('setup');
  };

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    createSessionMutation.mutate();
  };

  const isAuthCard = step === 'auth' || step === 'verify' || step === 'progressive-name';

  return (
    <div className={wrapStyle}>
      {isAuthCard && (
        <div className={css({ display: 'none', '@media (min-width: 860px)': { display: 'block', position: 'relative', zIndex: 1 } })}>
          <LikhiCoinLogo variant="emblem" size="xl" rollFrom="left" />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.985, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={TRANSITION}
        className={isAuthCard ? glassCardStyle : wideCardStyle}
      >
        {step === 'setup' && (
          <div className={headerRowStyle}>
            <div className={css({ display: 'inline-flex', alignItems: 'center', gap: '8px' })}>
              <img src="/likhi-emblem.png" alt="LIKHI" className={css({ width: '32px', height: 'auto' })} />
              <span className={css({ fontSize: '15px', fontWeight: 700, color: 'ink.primary' })}>
                Project Alignment Setup
              </span>
            </div>
            <span className={css({ fontSize: '11.5px', fontWeight: 600, color: 'ink.secondary' })}>
              Next: Guided Company &amp; KT Welcome
            </span>
          </div>
        )}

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
              <div className={css({ textAlign: 'center' })}>
                <h1 className={titleStyle}>
                  {authMode === 'login' ? 'Welcome back' : 'Create an account'}
                </h1>
                <p className={subStyle}>
                  {authMode === 'login'
                    ? 'Please enter your details to sign in.'
                    : 'Please enter your details to create an account.'}
                </p>
              </div>

              {authMode === 'signup' && (
                <div className={pillWrapStyle}>
                  <input
                    className={pillInputStyle}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    required
                  />
                  <User size={16} className={pillIconStyle} />
                </div>
              )}

              <div className={pillWrapStyle}>
                <input
                  className={pillInputStyle}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                />
                <Mail size={16} className={pillIconStyle} />
              </div>

              <div>
                <div className={pillWrapStyle}>
                  <input
                    className={css({ ...pillInputRaw, pr: '62px' })}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className={css({ position: 'absolute', right: '36px', top: '50%', transform: 'translateY(-50%)', bg: 'transparent', border: 'none', color: 'ink.muted', cursor: 'pointer', display: 'inline-flex' })}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <Lock size={16} className={pillIconStyle} />
                </div>

                <AnimatePresence>
                  {authMode === 'signup' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={TRANSITION}
                      className={css({ mt: '10px', p: '10px 14px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: '14px', overflow: 'hidden' })}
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
                          style={{ height: '100%', background: pwEvaluation.valid ? '#16A34A' : '#234176' }}
                        />
                      </div>
                      {pwEvaluation.rules.map((r) => (
                        <div key={r.id} className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: r.passed ? 'status.pass' : 'ink.muted', mb: '2px' })}>
                          {r.passed ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                          <span>{r.label}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {authMode === 'login' && (
                <label className={css({ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: 'ink.secondary', cursor: 'pointer', pl: '4px' })}>
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                  Remember me
                </label>
              )}

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              {googleConflict && (
                <button type="button" onClick={() => googleOauthMutation.mutate(true)} className={secondaryBtnStyle}>
                  Confirm Link Google to Existing Account
                </button>
              )}

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={authMutation.isPending}
                className={pillBtnStyle}
              >
                {authMutation.isPending ? 'Please wait...' : authMode === 'signup' ? 'Create account' : 'Sign in'}
              </motion.button>

              <div className={css({ textAlign: 'center', fontSize: '11px', color: 'ink.muted' })}>OR</div>
              <button type="button" onClick={() => googleOauthMutation.mutate(false)} className={socialBtnStyle}>
                Continue with Google
              </button>

              <div className={css({ textAlign: 'center', fontSize: '12.5px', color: 'ink.secondary', pt: '2px' })}>
                {authMode === 'login' ? (
                  <>
                    Don&apos;t have an account?{' '}
                    <button type="button" onClick={() => { setAuthMode('signup'); setErrorMsg(''); }} className={linkBtnStyle}>
                      Create Account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button type="button" onClick={() => { setAuthMode('login'); setErrorMsg(''); }} className={linkBtnStyle}>
                      Sign in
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
                <div className={css({ display: 'inline-flex', p: '10px', borderRadius: '999px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', mb: '8px', color: 'navy.highlight' })}>
                  <MailCheck size={20} />
                </div>
                <h1 className={titleStyle}>Check your email</h1>
                <p className={subStyle}>
                  Enter the 6-digit code sent to <strong className={css({ color: 'ink.primary' })}>{email}</strong>
                </p>
              </div>

              <div className={css({ display: 'flex', justifyContent: 'center', gap: '8px', my: '4px' })}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => { otpRefs.current[idx] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onPaste={handleOtpPaste}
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
                      borderColor: digit ? 'navy.cta' : 'navy.border',
                      borderRadius: '12px',
                      outline: 'none'
                    })}
                  />
                ))}
              </div>

              <div className={css({ p: '9px 12px', bg: 'navy.canvas', border: '1px dashed', borderColor: 'navy.border', borderRadius: '12px', fontSize: '12px', color: 'ink.secondary', textAlign: 'center' })}>
                Simulated Code: <strong className={css({ color: 'ink.primary', letterSpacing: '0.15em' })}>{expectedCode}</strong>{' '}
                <button type="button" onClick={() => setOtpDigits(expectedCode.split(''))} className={linkBtnStyle}>
                  Auto-fill
                </button>
              </div>

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit" className={pillBtnStyle}>
                Verify &amp; Continue
              </motion.button>
            </motion.form>
          )}

          {step === 'progressive-name' && (
            <motion.form
              key="progressive-name"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim()) return setErrorMsg('Please enter your Full Name.');
                setStep('setup');
              }}
              className={formStackStyle}
            >
              <div className={css({ textAlign: 'center' })}>
                <h1 className={titleStyle}>Complete your profile</h1>
                <p className={subStyle}>Add your Full Name to personalize your LIKHI workspace.</p>
              </div>
              <div className={pillWrapStyle}>
                <input className={pillInputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required />
                <User size={16} className={pillIconStyle} />
              </div>
              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <button type="submit" className={pillBtnStyle}>Continue</button>
            </motion.form>
          )}

          {step === 'setup' && (
            <motion.form
              key="setup"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={handleLaunch}
              className={formStackStyle}
            >
              <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' })}>
                <div>
                  <label className={labelStyle}>1. Industry Domain</label>
                  <select className={inputStyle} value={domainChoice} onChange={(e) => setDomainChoice(e.target.value)}>
                    <option value="">-- Select Domain --</option>
                    {DOMAINS.map((d) => (
                      <option key={d} value={d}>{d === 'CUSTOM' ? 'Other (Specify below)' : d}</option>
                    ))}
                  </select>
                  {domainChoice === 'CUSTOM' && (
                    <input className={css({ ...inputRaw, mt: '8px' })} value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} placeholder="Enter custom industry" />
                  )}
                </div>

                <div>
                  <label className={labelStyle}>2. Experience Level</label>
                  <select className={inputStyle} value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
                    <option value="">-- Select Level --</option>
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>{opt.id}</option>
                    ))}
                  </select>
                  {experienceLevel === 'Interview-Focused' && (
                    <div className={subToggleStyle}>
                      <span className={css({ fontSize: '12px', fontWeight: 600 })}>Scale:</span>
                      {(['Fresher', '3+ Years'] as const).map((sc) => (
                        <label key={sc} className={css({ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', cursor: 'pointer' })}>
                          <input type="radio" name="interviewScale" checked={interviewScale === sc} onChange={() => setInterviewScale(sc)} />
                          {sc}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className={labelStyle}>3. Primary Role Focus</label>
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
                          borderColor: selected ? 'navy.cta' : 'navy.border',
                          bg: selected ? 'rgba(35, 65, 118, 0.08)' : 'navy.canvas',
                          cursor: 'pointer'
                        })}
                      >
                        <div className={css({ fontSize: '13.5px', fontWeight: 700, mb: '4px', color: selected ? 'navy.cta' : 'ink.primary' })}>{card.title}</div>
                        <div className={css({ fontSize: '11.5px', color: 'ink.secondary' })}>{card.summary}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', mb: '6px' })}>
                  <label className={css({ fontSize: '12.5px', fontWeight: 600, color: 'ink.primary', m: 0 })}>
                    4. Target Skill Set (Select online suggestions or add your own)
                  </label>
                  {roleFocus && (
                    <span className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 600, color: 'navy.cta' })}>
                      <Globe size={12} />
                      {skillSuggestionsQuery.isFetching
                        ? 'Fetching online suggestions...'
                        : skillSuggestionsQuery.data?.source === 'online-esco'
                          ? 'Live online suggestions (ESCO)'
                          : 'Role-based suggestions'}
                    </span>
                  )}
                </div>

                {!roleFocus ? (
                  <div className={css({ p: '12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px dashed', borderColor: 'navy.border', fontSize: '12px', color: 'ink.muted' })}>
                    Select a Primary Role Focus above to pull live role-based skill suggestions, or type your own skills below.
                  </div>
                ) : (
                  <div className={css({ display: 'flex', flexDirection: 'column', gap: '10px' })}>
                    <div className={css({ position: 'relative' })}>
                      <Search size={14} className={css({ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'ink.muted', pointerEvents: 'none' })} />
                      <input
                        type="text"
                        value={skillQuery}
                        onChange={(e) => setSkillQuery(e.target.value)}
                        placeholder={`Filter online ${roleFocus} skills (e.g., SQL, Agile, Stakeholder, UAT)...`}
                        className={css({ ...inputRaw, pl: '34px', fontSize: '12.5px', py: '7px' })}
                      />
                    </div>

                    <div className={css({ display: 'flex', flexWrap: 'wrap', gap: '7px' })}>
                      {(skillSuggestionsQuery.data?.skills || []).map((skill) => {
                        const active = selectedSkills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            className={css({
                              fontSize: '12px',
                              fontWeight: 600,
                              py: '6px',
                              px: '11px',
                              borderRadius: '999px',
                              border: '1px solid',
                              borderColor: active ? 'navy.cta' : 'navy.border',
                              bg: active ? 'navy.cta' : 'navy.canvas',
                              color: active ? '#FDFCFB' : 'ink.secondary',
                              cursor: 'pointer'
                            })}
                          >
                            {active ? `✓ ${skill}` : `+ ${skill}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className={css({ display: 'flex', gap: '8px', mt: '10px' })}>
                  <input
                    type="text"
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSkills();
                      }
                    }}
                    placeholder="Or enter custom skill(s), e.g., Salesforce CRM, SQL, JIRA..."
                    className={css({ ...inputRaw, flex: 1, fontSize: '12.5px', py: '8px' })}
                  />
                  <button
                    type="button"
                    onClick={addCustomSkills}
                    className={css({
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      px: '14px',
                      py: '8px',
                      borderRadius: 'md',
                      border: '1px solid',
                      borderColor: 'navy.cta',
                      bg: 'transparent',
                      color: 'navy.cta',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    })}
                  >
                    <Plus size={14} /> Add Skill
                  </button>
                </div>

                {selectedSkills.length > 0 && (
                  <div className={css({ mt: '10px', p: '10px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                    <div className={css({ fontSize: '11.5px', fontWeight: 700, color: 'ink.primary', mb: '6px' })}>
                      Assigned Project Skill Set ({selectedSkills.length})
                    </div>
                    <div className={css({ display: 'flex', flexWrap: 'wrap', gap: '6px' })}>
                      {selectedSkills.map((skill) => (
                        <span
                          key={skill}
                          className={css({
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            px: '10px',
                            py: '4px',
                            borderRadius: '999px',
                            bg: 'rgba(35, 65, 118, 0.12)',
                            color: 'navy.cta'
                          })}
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            aria-label={`Remove ${skill}`}
                            className={css({ bg: 'transparent', border: 'none', color: 'navy.cta', cursor: 'pointer', p: 0, display: 'inline-flex' })}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <button type="submit" disabled={createSessionMutation.isPending} className={pillBtnStyle}>
                {createSessionMutation.isPending ? 'Preparing Company & KT...' : 'Continue to Guided Company & KT'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>

      {isAuthCard && (
        <div className={css({ display: 'none', '@media (min-width: 860px)': { display: 'block', position: 'relative', zIndex: 1 } })}>
          <LikhiCoinLogo variant="wordmark" size="xl" rollFrom="right" />
        </div>
      )}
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

const pillInputRaw = {
  width: '100%',
  bg: 'navy.canvas',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '999px',
  px: '16px',
  py: '10px',
  pr: '42px',
  fontSize: '13.5px',
  outline: 'none'
};

const wrapStyle = css({ minHeight: '100vh', bg: 'navy.canvas', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '44px', flexWrap: 'wrap', p: '24px' });
const glassCardStyle = css({ position: 'relative', zIndex: 2, maxWidth: '430px', width: '100%', bg: 'rgba(243, 245, 250, 0.92)', backdropFilter: 'blur(14px)', border: '1px solid', borderColor: 'navy.border', borderRadius: '24px', p: '26px', boxShadow: '0 18px 45px rgba(13, 17, 39, 0.08)' });
const wideCardStyle = css({ maxWidth: '820px', width: '100%', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: 'lg', p: '26px' });
const headerRowStyle = css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', pb: '14px', mb: '16px', borderBottom: '1px solid', borderColor: 'navy.border' });
const formStackStyle = css({ display: 'flex', flexDirection: 'column', gap: '13px' });
const titleStyle = css({ fontSize: '20px', fontWeight: 700, m: 0, color: 'ink.primary' });
const subStyle = css({ fontSize: '12.5px', color: 'ink.muted', mt: '4px', mb: 0 });
const labelStyle = css({ display: 'block', fontSize: '12.5px', fontWeight: 600, mb: '5px', color: 'ink.primary' });
const inputStyle = css(inputRaw);
const pillWrapStyle = css({ position: 'relative' });
const pillInputStyle = css(pillInputRaw);
const pillIconStyle = css({ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'ink.muted', pointerEvents: 'none' });
const subToggleStyle = css({ display: 'flex', alignItems: 'center', gap: '12px', mt: '8px', p: '7px 10px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md' });
const errorStyle = css({ p: '9px 14px', borderRadius: '14px', bg: 'rgba(239, 68, 68, 0.1)', border: '1px solid', borderColor: 'status.danger', color: '#991B1B', fontSize: '12px' });
const pillBtnStyle = css({ width: '100%', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '18px', py: '11px', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer' });
const secondaryBtnStyle = css({ bg: 'navy.canvas', color: 'ink.secondary', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', px: '18px', py: '10px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' });
const socialBtnStyle = css({ width: '100%', bg: 'navy.canvas', color: 'ink.primary', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', py: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' });
const linkBtnStyle = css({ bg: 'transparent', border: 'none', color: 'navy.cta', textDecoration: 'underline', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', p: 0 });
