'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, Circle, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { css } from 'styled-system/css';
import { evaluatePasswordRules } from '@/lib/passwordRules';

export function LoginForm({
  heading = 'Welcome back',
  subheading = 'Please enter your details to sign in.',
  registerHref = '/auth/register-v1',
  forgotHref = '/auth/forgot-password-v1'
}: {
  heading?: string;
  subheading?: string;
  registerHref?: string;
  forgotHref?: string;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [status, setStatus] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setStatus(`Signed in preview for ${email}`);
      }}
      className={stackStyle}
    >
      <div className={css({ textAlign: 'center', mb: '4px' })}>
        <h1 className={titleStyle}>{heading}</h1>
        <p className={subStyle}>{subheading}</p>
      </div>
      <div className={pillWrap}>
        <input className={pillInput} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Mail size={15} className={pillIcon} />
      </div>
      <div className={pillWrap}>
        <input
          className={pillInput}
          type={showPw ? 'text' : 'password'}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="button" onClick={() => setShowPw((v) => !v)} className={eyeBtn}>
          {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <Lock size={15} className={pillIcon} />
      </div>
      <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', px: '4px' })}>
        <label className={css({ display: 'flex', alignItems: 'center', gap: '6px', color: 'ink.secondary' })}>
          <input type="checkbox" defaultChecked /> Remember me
        </label>
        <Link href={forgotHref} className={linkStyle}>Forgot password?</Link>
      </div>
      {status && <div className={successStyle}>{status}</div>}
      <button type="submit" className={pillBtn}>Sign in</button>
      <div className={footerStyle}>
        Don&apos;t have an account? <Link href={registerHref} className={linkStyle}>Create Account</Link>
      </div>
    </form>
  );
}

export function RegisterForm({ loginHref = '/auth/login-v1' }: { loginHref?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const pw = evaluatePasswordRules(password);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!pw.valid) return setStatus('Please satisfy all 5 password rules.');
        setStatus(`Verification code sent to ${email}`);
      }}
      className={stackStyle}
    >
      <div className={css({ textAlign: 'center', mb: '4px' })}>
        <h1 className={titleStyle}>Create an account</h1>
        <p className={subStyle}>Please enter your details to create an account.</p>
      </div>
      <div className={pillWrap}>
        <input className={pillInput} placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <User size={15} className={pillIcon} />
      </div>
      <div className={pillWrap}>
        <input className={pillInput} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Mail size={15} className={pillIcon} />
      </div>
      <div className={pillWrap}>
        <input className={pillInput} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Lock size={15} className={pillIcon} />
      </div>
      <div className={css({ p: '10px 12px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: '14px' })}>
        {pw.rules.map((r) => (
          <div key={r.id} className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: r.passed ? 'status.pass' : 'ink.muted', mb: '2px' })}>
            {r.passed ? <CheckCircle2 size={12} /> : <Circle size={12} />} {r.label}
          </div>
        ))}
      </div>
      {status && <div className={successStyle}>{status}</div>}
      <button type="submit" className={pillBtn}>Send email code</button>
      <div className={footerStyle}>
        Already have an account? <Link href={loginHref} className={linkStyle}>Sign in</Link>
      </div>
    </form>
  );
}

export function ForgotPasswordForm({ loginHref = '/auth/login-v1' }: { loginHref?: string }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className={stackStyle}
    >
      <div className={css({ textAlign: 'center' })}>
        <h1 className={titleStyle}>Forgot password?</h1>
        <p className={subStyle}>Enter your email and we&apos;ll send reset instructions.</p>
      </div>
      <div className={pillWrap}>
        <input className={pillInput} type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Mail size={15} className={pillIcon} />
      </div>
      {sent && <div className={successStyle}>Reset link dispatched to {email}.</div>}
      <button type="submit" className={pillBtn}>Send Reset Link</button>
      <div className={footerStyle}>
        <Link href={loginHref} className={linkStyle}>Back to Sign in</Link>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ loginHref = '/auth/login-v1' }: { loginHref?: string }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const pw = evaluatePasswordRules(password);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!pw.valid) return setMsg('Satisfy all password rules first.');
        if (password !== confirm) return setMsg('Passwords do not match.');
        setMsg('Password updated successfully.');
      }}
      className={stackStyle}
    >
      <div className={css({ textAlign: 'center' })}>
        <h1 className={titleStyle}>Reset Password</h1>
        <p className={subStyle}>Your new password must meet all security rules.</p>
      </div>
      <div className={pillWrap}>
        <input className={pillInput} type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Lock size={15} className={pillIcon} />
      </div>
      <div className={pillWrap}>
        <input className={pillInput} type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        <Lock size={15} className={pillIcon} />
      </div>
      {msg && <div className={successStyle}>{msg}</div>}
      <button type="submit" className={pillBtn}>Set New Password</button>
      <div className={footerStyle}>
        <Link href={loginHref} className={linkStyle}>Back to Sign in</Link>
      </div>
    </form>
  );
}

export function OtpAuthForm({
  mode,
  loginHref = '/auth/login-v1'
}: {
  mode: 'verify-email' | 'two-step';
  loginHref?: string;
}) {
  const [code, setCode] = useState('');
  const [verified, setVerified] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (code.length === 6) setVerified(true);
      }}
      className={stackStyle}
    >
      <div className={css({ textAlign: 'center' })}>
        <div className={css({ display: 'inline-flex', p: '10px', borderRadius: '999px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', mb: '8px', color: 'navy.cta' })}>
          <ShieldCheck size={20} />
        </div>
        <h1 className={titleStyle}>{mode === 'verify-email' ? 'Verify your email' : 'Two-Step Verification'}</h1>
        <p className={subStyle}>
          {mode === 'verify-email'
            ? 'Enter the 6-digit verification code sent to your inbox.'
            : 'Enter the 6-digit code from your authenticator app.'}
        </p>
      </div>
      <input
        className={css({ ...pillInputRaw, textAlign: 'center', letterSpacing: '0.35em', fontSize: '18px', fontWeight: 700, px: '16px' })}
        maxLength={6}
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        required
      />
      {verified && <div className={successStyle}>Verification successful!</div>}
      <button type="submit" className={pillBtn}>
        {mode === 'verify-email' ? 'Verify Email' : 'Verify & Continue'}
      </button>
      <div className={footerStyle}>
        <Link href={loginHref} className={linkStyle}>Back to Sign in</Link>
      </div>
    </form>
  );
}

const pillInputRaw = {
  width: '100%',
  bg: 'navy.canvas',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '999px',
  px: '16px',
  py: '11px',
  pr: '42px',
  fontSize: '13.5px',
  outline: 'none'
};

const stackStyle = css({ display: 'flex', flexDirection: 'column', gap: '12px' });
const titleStyle = css({ fontSize: '20px', fontWeight: 700, m: 0, color: 'ink.primary' });
const subStyle = css({ fontSize: '12.5px', color: 'ink.muted', mt: '4px', mb: 0 });
const pillWrap = css({ position: 'relative' });
const pillInput = css(pillInputRaw);
const pillIcon = css({ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'ink.muted', pointerEvents: 'none' });
const eyeBtn = css({ position: 'absolute', right: '36px', top: '50%', transform: 'translateY(-50%)', bg: 'transparent', border: 'none', color: 'ink.muted', cursor: 'pointer', display: 'inline-flex' });
const pillBtn = css({ width: '100%', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', py: '11px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' });
const footerStyle = css({ textAlign: 'center', fontSize: '12.5px', color: 'ink.secondary', pt: '2px' });
const linkStyle = css({ color: 'navy.cta', fontWeight: 700, textDecoration: 'underline' });
const successStyle = css({ p: '9px 12px', borderRadius: '12px', bg: 'rgba(35, 65, 118, 0.08)', border: '1px solid', borderColor: 'navy.cta', color: 'ink.primary', fontSize: '12px', textAlign: 'center' });
