'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import {
  CheckCircle2,
  Circle,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  Lock,
  Monitor,
  ShieldCheck
} from 'lucide-react';
import { css } from 'styled-system/css';
import { evaluatePasswordRules } from '@/lib/passwordRules';
import { useLikhiStore } from '@/store/likhiStore';
import type { LikhiSession } from '@/types/likhi';

export function VdiProvisioningScreen() {
  const session = useLikhiStore((s) => s.session);
  const setSession = useLikhiStore((s) => s.setSession);

  const vdi = session?.vdiProvisioning;
  const [tempPassword, setTempPassword] = useState(vdi?.tempPassword || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const pwRules = evaluatePasswordRules(newPassword);

  const activateMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('No session');
      const res = await fetch(`/api/sessions/${session.id}/vdi-setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tempPassword: tempPassword.trim(),
          newPassword
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to activate Corporate PC');
      return data.session as LikhiSession;
    },
    onSuccess: (updated) => {
      setNewPassword('');
      setConfirmPassword('');
      setSession(updated);
    },
    onError: (err: Error) => setErrorMsg(err.message)
  });

  if (!session || !vdi) return null;

  const handleCopyTemp = async () => {
    try {
      await navigator.clipboard.writeText(vdi.tempPassword);
      setTempPassword(vdi.tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setTempPassword(vdi.tempPassword);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!pwRules.valid) {
      setErrorMsg('Please satisfy all corporate password security rules.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    activateMutation.mutate();
  };

  return (
    <div className={wrapStyle}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={containerStyle}
      >
        {/* Header */}
        <div className={headerStyle}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '12px' })}>
            <div className={iconBadgeStyle}>
              <Laptop size={20} />
            </div>
            <div>
              <div className={css({ fontSize: '11.5px', fontWeight: 700, color: 'navy.cta', textTransform: 'uppercase', letterSpacing: '0.06em' })}>
                IT Asset &amp; Access Provisioning • {session.scenario.clientName}
              </div>
              <h1 className={css({ fontSize: '21px', fontWeight: 800, m: 0, color: 'ink.primary' })}>
                Corporate Windows PC &amp; App Setup
              </h1>
            </div>
          </div>
          <span className={css({ fontSize: '11.5px', fontWeight: 700, px: '11px', py: '5px', borderRadius: '999px', bg: 'rgba(35, 65, 118, 0.1)', color: 'navy.cta', display: 'inline-flex', alignItems: 'center', gap: '6px' })}>
            <Monitor size={13} /> {vdi.deviceId}
          </span>
        </div>

        <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '18px' })}>
          {/* Left: Assigned Laptop Credentials & Provisioned Tools */}
          <div className={css({ display: 'flex', flexDirection: 'column', gap: '14px' })}>
            <div className={cardStyle}>
              <div className={cardTitleStyle}>
                <KeyRound size={15} /> Assigned Employee Credentials
              </div>
              <div className={css({ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' })}>
                <div className={credRowStyle}>
                  <span className={css({ color: 'ink.muted', fontWeight: 600 })}>Virtual PC</span>
                  <strong className={css({ color: 'ink.primary', fontFamily: 'mono' })}>{vdi.deviceId}</strong>
                </div>
                <div className={credRowStyle}>
                  <span className={css({ color: 'ink.muted', fontWeight: 600 })}>Corporate Gmail / SSO</span>
                  <strong className={css({ color: 'navy.cta' })}>{vdi.corporateEmail}</strong>
                </div>
                <div className={credRowStyle}>
                  <span className={css({ color: 'ink.muted', fontWeight: 600 })}>Temporary Password</span>
                  <div className={css({ display: 'inline-flex', alignItems: 'center', gap: '8px' })}>
                    <code className={css({ bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', px: '8px', py: '3px', borderRadius: 'sm', fontWeight: 700 })}>
                      {vdi.tempPassword}
                    </code>
                    <button type="button" onClick={handleCopyTemp} className={copyBtnStyle}>
                      <Copy size={12} /> {copied ? 'Copied' : 'Use'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={cardStyle}>
              <div className={cardTitleStyle}>
                <ShieldCheck size={15} /> Provisioned Tools &amp; Instances ({vdi.provisionedApps.length})
              </div>
              <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' })}>
                {vdi.provisionedApps.map((app) => (
                  <div key={app.id} className={appItemStyle}>
                    <div>
                      <div className={css({ fontSize: '12px', fontWeight: 700, color: 'ink.primary' })}>{app.name}</div>
                      <div className={css({ fontSize: '11px', color: 'ink.muted' })}>{app.category}</div>
                    </div>
                    <span className={css({ fontSize: '10.5px', fontWeight: 700, px: '7px', py: '2px', borderRadius: '999px', bg: 'rgba(15, 32, 82, 0.08)', color: 'navy.cta' })}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: First-Time SSO Password Setup */}
          <form onSubmit={handleSubmit} className={cardStyle}>
            <div className={cardTitleStyle}>
              <Lock size={15} /> Set Your Permanent Corporate SSO Password
            </div>
            <p className={css({ fontSize: '12.5px', color: 'ink.secondary', m: '0 0 14px', lineHeight: 1.5 })}>
              Enter the one-time temporary password assigned by IT and create your personal password to unlock Corporate Gmail, Jira, Confluence, Teams/Live Meet, and your Virtual Windows Desktop.
            </p>

            <div className={css({ display: 'flex', flexDirection: 'column', gap: '12px' })}>
              <div>
                <label className={labelStyle}>Temporary Password (from IT)</label>
                <input
                  type="text"
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>New Corporate Password</label>
                <div className={css({ position: 'relative' })}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Create strong SSO password"
                    required
                    className={css({ ...inputRaw, pr: '40px' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label="Toggle password visibility"
                    className={css({ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', bg: 'transparent', border: 'none', color: 'ink.muted', cursor: 'pointer' })}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelStyle}>Confirm Corporate Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className={inputStyle}
                />
              </div>

              <div className={css({ p: '10px 12px', borderRadius: 'md', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' })}>
                {pwRules.rules.map((rule) => (
                  <div key={rule.id} className={css({ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: rule.passed ? 'navy.cta' : 'ink.muted', fontWeight: rule.passed ? 600 : 400 })}>
                    {rule.passed ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                    {rule.label}
                  </div>
                ))}
              </div>

              {errorMsg && (
                <div className={css({ p: '9px 12px', borderRadius: 'md', bg: 'rgba(239, 68, 68, 0.1)', border: '1px solid', borderColor: 'status.danger', color: '#991B1B', fontSize: '12px' })}>
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={activateMutation.isPending}
                className={css({
                  mt: '4px',
                  width: '100%',
                  bg: 'navy.cta',
                  color: '#FDFCFB',
                  border: 'none',
                  borderRadius: '999px',
                  py: '12px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                })}
              >
                {activateMutation.isPending
                  ? 'Provisioning Desktop & SSO...'
                  : 'Activate Laptop & Boot Windows Desktop'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

const wrapStyle = css({ minHeight: '100vh', bg: 'navy.canvas', display: 'flex', alignItems: 'center', justifyContent: 'center', p: '24px' });
const containerStyle = css({ maxWidth: '1060px', width: '100%', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: 'lg', p: '24px' });
const headerStyle = css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', pb: '16px', mb: '18px', borderBottom: '1px solid', borderColor: 'navy.border' });
const iconBadgeStyle = css({ width: '40px', height: '40px', borderRadius: 'md', bg: 'navy.cta', color: '#FDFCFB', display: 'flex', alignItems: 'center', justifyContent: 'center' });
const cardStyle = css({ bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', p: '16px' });
const cardTitleStyle = css({ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13.5px', fontWeight: 700, color: 'ink.primary', mb: '12px' });
const credRowStyle = css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', pb: '6px', borderBottom: '1px dashed', borderColor: 'navy.border' });
const copyBtnStyle = css({ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700, px: '8px', py: '3px', borderRadius: 'sm', border: '1px solid', borderColor: 'navy.cta', bg: 'transparent', color: 'navy.cta', cursor: 'pointer' });
const appItemStyle = css({ p: '8px 10px', borderRadius: 'sm', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' });
const labelStyle = css({ display: 'block', fontSize: '12px', fontWeight: 600, color: 'ink.primary', mb: '4px' });
const inputRaw = { width: '100%', bg: 'navy.surface', color: 'ink.primary', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', px: '12px', py: '9px', fontSize: '13px', outline: 'none' };
const inputStyle = css(inputRaw);
