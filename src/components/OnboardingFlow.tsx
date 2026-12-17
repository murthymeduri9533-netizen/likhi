'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Circle, Eye, EyeOff, Lock, Mail, MailCheck, Smartphone, User } from 'lucide-react';
import { css } from 'styled-system/css';
import { setAccessToken } from '@/lib/authClient';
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
  const [step, setStep] = useState<'auth' | 'verify' | 'progressive-name' | 'profile' | 'domain'>(initialStep);
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Auth fields
  const [email, setEmail] = useState(initialUser?.email || '');
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [name, setName] = useState(initialUser?.name || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP state + 30s countdown
  const [otpSource, setOtpSource] = useState<'signup' | 'passwordless'>('passwordless');
  const [expectedCode, setExpectedCode] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // OAuth conflict state
  const [oauthConflictProvider, setOauthConflictProvider] = useState<'google' | 'apple' | null>(null);

  useEffect(() => {
    if (initialUser) {
      setName(initialUser.name);
      setEmail(initialUser.email);
      setStep(initialUser.name ? 'profile' : 'progressive-name');
    }
  }, [initialUser]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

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
        if (data.session) setSession(data.session);
        else setStep('profile');
      } else {
        setOtpSource('signup');
        setExpectedCode(data.verificationCode || '397615');
        setOtpDigits(['', '', '', '', '', '']);
        setCooldown(30);
        setStep('verify');
      }
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const sendOtpMutation = useMutation({
    mutationFn: async (identifier: string) => {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
      return data as { simulatedOtp: string; cooldownSeconds: number; identifier: string };
    },
    onSuccess: (data) => {
      setOtpSource('passwordless');
      setExpectedCode(data.simulatedOtp);
      setOtpDigits(['', '', '', '', '', '']);
      setCooldown(data.cooldownSeconds || 30);
      setStep('verify');
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: otpIdentifier.trim(), code })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid OTP');
      return data as {
        user: { name: string; email: string };
        accessToken: string;
        needsProfileName: boolean;
        session: LikhiSession | null;
      };
    },
    onSuccess: (data) => {
      setAccessToken(data.accessToken);
      setEmail(data.user.email);
      setName(data.user.name);
      if (data.session) setSession(data.session);
      else if (data.needsProfileName) setStep('progressive-name');
      else setStep('profile');
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  const oauthMutation = useMutation({
    mutationFn: async ({ provider, linkExisting }: { provider: 'google' | 'apple'; linkExisting?: boolean }) => {
      const res = await fetch(`/api/auth/oauth/${provider}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() || undefined, name: name.trim() || undefined, linkExisting })
      });
      const data = await res.json();
      if (res.status === 409) {
        setOauthConflictProvider(provider);
        throw new Error(data.error);
      }
      if (!res.ok) throw new Error(data.error || 'OAuth failed');
      return data as {
        user: { name: string; email: string };
        accessToken: string;
        needsProfileName: boolean;
        session: LikhiSession | null;
      };
    },
    onSuccess: (data) => {
      setOauthConflictProvider(null);
      setAccessToken(data.accessToken);
      setEmail(data.user.email);
      setName(data.user.name);
      if (data.session) setSession(data.session);
      else if (data.needsProfileName) setStep('progressive-name');
      else setStep('profile');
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
    if (authMethod === 'otp') {
      sendOtpMutation.mutate(otpIdentifier.trim());
      return;
    }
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
    const focusIdx = Math.min(5, pasted.length - 1);
    otpRefs.current[focusIdx]?.focus();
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
    if (otpSource === 'passwordless') {
      verifyOtpMutation.mutate(entered);
      return;
    }
    if (entered !== expectedCode) {
      setErrorMsg('Verification code does not match. Please enter the 6-digit code.');
      return;
    }
    setStep('profile');
  };

  const handleProfileNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (selectedSkills.length === 0) return setErrorMsg('Select at least one target competency.');
    if (!experienceLevel) return setErrorMsg('Select your Experience Level.');
    if (experienceLevel === 'Interview-Focused' && !interviewScale) {
      return setErrorMsg('Select Interview Scale (Fresher or 3+ Years).');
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
        className={step === 'auth' || step === 'verify' || step === 'progressive-name' ? glassCardStyle : wideCardStyle}
      >
        {(step === 'profile' || step === 'domain') && (
          <div className={headerRowStyle}>
            <span className={sinistreLogoStyle}>LIKHI</span>
            <span className={css({ fontSize: '11.5px', fontWeight: 600, color: 'ink.secondary' })}>
              {step === 'profile' ? 'Step 1 of 2 — Profile Setup' : 'Step 2 of 2 — Domain & Role'}
            </span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 'auth' && (
            <motion.form
              key={`auth-${authMethod}-${authMode}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={TRANSITION}
              onSubmit={handleAuthSubmit}
              className={formStackStyle}
            >
              {/* Centered Single Emblem + Sinistre-style LIKHI Wordmark */}
              <div className={css({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', mb: '2px' })}>
                <img
                  src="/likhi-emblem.png"
                  alt="LIKHI Logo"
                  className={css({ width: '78px', height: 'auto', objectFit: 'contain' })}
                />
                <div className={sinistreLogoStyle}>LIKHI</div>
              </div>

              {/* Unified Entry Method Switcher: Email+Password vs Passwordless OTP */}
              <div className={css({ display: 'flex', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', p: '3px', position: 'relative' })}>
                {([
                  { id: 'password', label: 'Email & Password' },
                  { id: 'otp', label: 'Phone / Email OTP' }
                ] as const).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setAuthMethod(m.id);
                      setErrorMsg('');
                    }}
                    className={css({
                      flex: 1,
                      position: 'relative',
                      py: '7px',
                      fontSize: '12px',
                      fontWeight: 600,
                      bg: 'transparent',
                      border: 'none',
                      color: authMethod === m.id ? '#FDFCFB' : 'ink.secondary',
                      cursor: 'pointer',
                      zIndex: 1
                    })}
                  >
                    {authMethod === m.id && (
                      <motion.span
                        layoutId="authMethodIndicator"
                        transition={TRANSITION}
                        className={css({ position: 'absolute', inset: 0, bg: 'navy.cta', borderRadius: '999px', zIndex: -1 })}
                      />
                    )}
                    {m.label}
                  </button>
                ))}
              </div>

              <div className={css({ textAlign: 'center' })}>
                <h1 className={titleStyle}>
                  {authMethod === 'otp'
                    ? 'Sign in with OTP'
                    : authMode === 'login'
                      ? 'Welcome back'
                      : 'Create an account'}
                </h1>
                <p className={subStyle}>
                  {authMethod === 'otp'
                    ? 'Passwordless sign-in. New users are registered automatically.'
                    : authMode === 'login'
                      ? 'Please enter your details to sign in.'
                      : 'Please enter your details to create an account.'}
                </p>
              </div>

              {authMethod === 'otp' ? (
                <div className={pillWrapStyle}>
                  <input
                    className={pillInputStyle}
                    value={otpIdentifier}
                    onChange={(e) => setOtpIdentifier(e.target.value)}
                    placeholder="Email or Phone number"
                    required
                  />
                  <Smartphone size={16} className={pillIconStyle} />
                </div>
              ) : (
                <>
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
                </>
              )}

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              {oauthConflictProvider && (
                <button
                  type="button"
                  onClick={() => oauthMutation.mutate({ provider: oauthConflictProvider, linkExisting: true })}
                  className={secondaryBtnStyle}
                >
                  Confirm Link {oauthConflictProvider.toUpperCase()} to Existing Account
                </button>
              )}

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={authMutation.isPending || sendOtpMutation.isPending}
                className={pillBtnStyle}
              >
                {authMutation.isPending || sendOtpMutation.isPending
                  ? 'Please wait...'
                  : authMethod === 'otp'
                    ? 'Send 6-digit OTP'
                    : authMode === 'signup'
                      ? 'Send email code'
                      : 'Sign in'}
              </motion.button>

              {/* Social OAuth Divider + Buttons */}
              <div className={css({ textAlign: 'center', fontSize: '11px', color: 'ink.muted' })}>OR</div>
              <div className={css({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' })}>
                <button
                  type="button"
                  onClick={() => oauthMutation.mutate({ provider: 'google' })}
                  className={socialBtnStyle}
                >
                  Continue with Google
                </button>
                <button
                  type="button"
                  onClick={() => oauthMutation.mutate({ provider: 'apple' })}
                  className={socialBtnStyle}
                >
                  Continue with Apple
                </button>
              </div>

              {authMethod === 'password' && (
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
              )}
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
              <button
                type="button"
                onClick={() => setStep('auth')}
                className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', bg: 'transparent', border: 'none', color: 'ink.secondary', fontSize: '12px', fontWeight: 600, cursor: 'pointer', alignSelf: 'flex-start', p: 0 })}
              >
                <ArrowLeft size={14} /> Edit Email / Phone
              </button>

              <div className={css({ textAlign: 'center' })}>
                <div className={css({ display: 'inline-flex', p: '10px', borderRadius: '999px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', mb: '8px', color: 'navy.highlight' })}>
                  <MailCheck size={20} />
                </div>
                <h1 className={titleStyle}>Check your {otpSource === 'passwordless' ? 'inbox / SMS' : 'email'}</h1>
                <p className={subStyle}>
                  Enter the 6-digit code sent to <strong className={css({ color: 'ink.primary' })}>{otpSource === 'passwordless' ? otpIdentifier : email}</strong>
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

              <div className={css({ textAlign: 'center', fontSize: '12px', color: 'ink.muted' })}>
                {cooldown > 0 ? (
                  `Resend OTP in ${cooldown}s`
                ) : (
                  <button
                    type="button"
                    onClick={() => sendOtpMutation.mutate(otpSource === 'passwordless' ? otpIdentifier : email)}
                    className={linkBtnStyle}
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={verifyOtpMutation.isPending}
                className={pillBtnStyle}
              >
                {verifyOtpMutation.isPending ? 'Verifying...' : 'Verify & Continue'}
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
                setStep('profile');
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
                <p className={subStyle}>LIKHI automatically assigns realistic delivery tools—no tool configuration required.</p>
              </div>
              <div>
                <label className={labelStyle}>Current / Target Title</label>
                <input className={inputStyle} value={targetTitle} onChange={(e) => setTargetTitle(e.target.value)} />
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
                          borderColor: active ? 'navy.cta' : 'navy.border',
                          bg: active ? 'navy.cta' : 'navy.canvas',
                          color: active ? '#FDFCFB' : 'ink.secondary',
                          cursor: 'pointer'
                        })}
                      >
                        {active ? '✓ ' : '+ '}{skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className={labelStyle}>Experience Level</label>
                <select className={inputStyle} value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
                  <option value="">-- Select Experience Level --</option>
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.id}</option>
                  ))}
                </select>
                {experienceLevel && (
                  <p className={css({ fontSize: '12px', color: 'ink.secondary', mt: '6px' })}>
                    {EXPERIENCE_OPTIONS.find((x) => x.id === experienceLevel)?.description}
                  </p>
                )}
                {experienceLevel === 'Interview-Focused' && (
                  <div className={subToggleStyle}>
                    <span className={css({ fontSize: '12px', fontWeight: 600, color: 'navy.highlight' })}>Interview Scale:</span>
                    {(['Fresher', '3+ Years'] as const).map((sc) => (
                      <label key={sc} className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' })}>
                        <input type="radio" name="interviewScale" checked={interviewScale === sc} onChange={() => setInterviewScale(sc)} />
                        {sc}
                      </label>
                    ))}
                  </div>
                )}
              </div>
              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <button type="submit" className={pillBtnStyle}>Continue to Domain &amp; Role</button>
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
                <p className={subStyle}>Confirming locks one client scenario, delivery model, KT brief, and cross-functional team.</p>
              </div>
              <div>
                <label className={labelStyle}>Industry Domain</label>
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
                          borderColor: selected ? 'navy.cta' : 'navy.border',
                          bg: selected ? 'rgba(35, 65, 118, 0.08)' : 'navy.canvas',
                          cursor: 'pointer'
                        })}
                      >
                        <div className={css({ fontSize: '14px', fontWeight: 700, mb: '4px', color: selected ? 'navy.cta' : 'ink.primary' })}>{card.title}</div>
                        <div className={css({ fontSize: '12px', color: 'ink.secondary', mb: '6px' })}>{card.summary}</div>
                        <div className={css({ fontSize: '11px', color: 'navy.highlight' })}>{card.teamNote}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {errorMsg && <div className={errorStyle}>{errorMsg}</div>}
              <div className={css({ display: 'flex', justifyContent: 'space-between', gap: '10px' })}>
                <button type="button" onClick={() => setStep('profile')} className={secondaryBtnStyle}>Back</button>
                <button type="submit" disabled={createSessionMutation.isPending} className={pillBtnStyle}>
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

const sinistreLogoStyle = css({
  fontFamily: '"Sinistre", var(--font-logo-serif), Georgia, serif',
  fontSize: '30px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  color: 'ink.primary',
  lineHeight: 1.05
});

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

const wrapStyle = css({ minHeight: '100vh', bg: 'navy.canvas', display: 'flex', alignItems: 'center', justifyContent: 'center', p: '24px' });
const glassCardStyle = css({ maxWidth: '430px', width: '100%', bg: 'rgba(243, 245, 250, 0.85)', backdropFilter: 'blur(14px)', border: '1px solid', borderColor: 'navy.border', borderRadius: '24px', p: '26px', boxShadow: '0 18px 45px rgba(13, 17, 39, 0.08)' });
const wideCardStyle = css({ maxWidth: '860px', width: '100%', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: 'lg', p: '28px' });
const headerRowStyle = css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', pb: '14px', mb: '18px', borderBottom: '1px solid', borderColor: 'navy.border' });
const formStackStyle = css({ display: 'flex', flexDirection: 'column', gap: '12px' });
const titleStyle = css({ fontSize: '20px', fontWeight: 700, m: 0, color: 'ink.primary' });
const subStyle = css({ fontSize: '12.5px', color: 'ink.muted', mt: '4px', mb: 0 });
const labelStyle = css({ display: 'block', fontSize: '12.5px', fontWeight: 600, mb: '5px', color: 'ink.primary' });
const inputStyle = css(inputRaw);
const pillWrapStyle = css({ position: 'relative' });
const pillInputStyle = css(pillInputRaw);
const pillIconStyle = css({ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'ink.muted', pointerEvents: 'none' });
const chipGridStyle = css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '6px' });
const subToggleStyle = css({ display: 'flex', alignItems: 'center', gap: '14px', mt: '8px', p: '8px 12px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md' });
const errorStyle = css({ p: '9px 14px', borderRadius: '14px', bg: 'rgba(239, 68, 68, 0.1)', border: '1px solid', borderColor: 'status.danger', color: '#991B1B', fontSize: '12px' });
const pillBtnStyle = css({ width: '100%', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '18px', py: '11px', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer' });
const secondaryBtnStyle = css({ bg: 'navy.canvas', color: 'ink.secondary', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', px: '18px', py: '10px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' });
const socialBtnStyle = css({ bg: 'navy.canvas', color: 'ink.primary', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', py: '9px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' });
const linkBtnStyle = css({ bg: 'transparent', border: 'none', color: 'navy.cta', textDecoration: 'underline', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', p: 0 });
