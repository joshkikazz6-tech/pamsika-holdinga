import React, { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, LogOut } from 'lucide-react';
import ModalShell, { inputClass, labelClass } from './ModalShell.tsx';
import { useAuth } from '../lib/AuthContext.tsx';
import { supabase } from '../lib/supabase.ts';

interface AccountModalProps {
  isDark: boolean;
  onClose: () => void;
}

interface Enrollment {
  factorId: string;
  qr: string;
  secret: string;
}

export default function AccountModal({ isDark, onClose }: AccountModalProps) {
  const auth = useAuth();
  const [name, setName] = useState(auth.profile?.display_name ?? '');
  const [nameMsg, setNameMsg] = useState('');
  const [mfaEnrolledId, setMfaEnrolledId] = useState<string | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDisable, setConfirmDisable] = useState(false);

  useEffect(() => setName(auth.profile?.display_name ?? ''), [auth.profile?.display_name]);

  const loadFactors = async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.mfa.listFactors();
    setMfaEnrolledId(data?.totp?.[0]?.id ?? null); // `totp` = verified factors only
  };
  useEffect(() => {
    loadFactors();
  }, []);

  const startEnroll = async () => {
    if (!supabase) return;
    setBusy(true);
    setError('');
    // Clear abandoned, unverified attempts first so enrolling never collides with them
    const { data: all } = await supabase.auth.mfa.listFactors();
    for (const f of all?.all ?? []) {
      if (f.factor_type === 'totp' && f.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error: err } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator app' });
    setBusy(false);
    if (err || !data) {
      setError('Could not start two-factor setup. Please try again.');
      return;
    }
    setEnrollment({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  };

  const cancelEnroll = async () => {
    if (supabase && enrollment) await supabase.auth.mfa.unenroll({ factorId: enrollment.factorId });
    setEnrollment(null);
    setCode('');
    setError('');
  };

  const finishEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !enrollment) return;
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.mfa.challengeAndVerify({ factorId: enrollment.factorId, code });
    setBusy(false);
    if (err) {
      setError('That code is not valid. Check your authenticator app and try again.');
      return;
    }
    setEnrollment(null);
    setCode('');
    await auth.refresh();
    await loadFactors();
  };

  const disableMfa = async () => {
    if (!supabase || !mfaEnrolledId) return;
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.mfa.unenroll({ factorId: mfaEnrolledId });
    setBusy(false);
    setConfirmDisable(false);
    if (err) {
      setError('Could not disable two-factor authentication. Please sign in again and retry.');
      return;
    }
    await auth.refresh();
    await loadFactors();
  };

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameMsg('');
    const res = await auth.updateDisplayName(name);
    setNameMsg(res.error ?? 'Saved.');
  };

  const initials = (auth.profile?.display_name ?? auth.user?.email ?? '?')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const card = 'p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60';
  const primary =
    'px-5 py-2.5 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer';
  const secondary =
    'px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer';

  return (
    <ModalShell isDark={isDark} title="Your account" onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-center gap-4 mb-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#5916ec] to-[#9747ff] flex items-center justify-center text-white shadow-md text-2xl font-bold shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-lg leading-tight truncate">{auth.profile?.display_name ?? 'Member'}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{auth.user?.email}</p>
          {auth.profile?.role === 'admin' && (
            <span className="inline-block mt-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-200">
              Administrator
            </span>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm rounded-xl p-3 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      )}

      <form onSubmit={saveName} className={`${card} mb-3`}>
        <label className={labelClass} htmlFor="acct-name">Display name</label>
        <div className="flex gap-2">
          <input id="acct-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80}
            className={inputClass(isDark)} />
          <button type="submit" className={primary}>Save</button>
        </div>
        {nameMsg && <p className="text-xs mt-2 text-slate-500 dark:text-slate-400" aria-live="polite">{nameMsg}</p>}
      </form>

      <div className={`${card} mb-4`}>
        <div className="flex items-start gap-3">
          {mfaEnrolledId ? (
            <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className="text-sm font-semibold">
              Two-factor authentication: {mfaEnrolledId ? 'On' : 'Off'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {mfaEnrolledId
                ? 'A code from your authenticator app is required every time you sign in.'
                : 'Adds a one-time code from an authenticator app to your sign-in. Strongly recommended.'}
            </p>

            {!mfaEnrolledId && !enrollment && (
              <button onClick={startEnroll} disabled={busy} className={`${primary} mt-3`}>
                {busy ? 'Starting…' : 'Set up two-factor'}
              </button>
            )}

            {enrollment && (
              <form onSubmit={finishEnroll} className="mt-3 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  1. Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password…).
                </p>
                <img src={enrollment.qr} alt="Two-factor setup QR code" className="w-40 h-40 bg-white rounded-xl p-2 mx-auto" />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center break-all">
                  Can't scan? Enter this key manually: <span className="font-mono">{enrollment.secret}</span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">2. Enter the 6-digit code it shows.</p>
                <input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code"
                  aria-label="Authentication code" value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className={`${inputClass(isDark)} tracking-[0.5em] text-center text-lg font-mono`} />
                <div className="flex gap-2">
                  <button type="submit" disabled={busy || code.length !== 6} className={primary}>
                    {busy ? 'Verifying…' : 'Turn on'}
                  </button>
                  <button type="button" onClick={cancelEnroll} className={secondary}>Cancel</button>
                </div>
              </form>
            )}

            {mfaEnrolledId && !confirmDisable && (
              <button onClick={() => setConfirmDisable(true)} className={`${secondary} mt-3`}>Turn off</button>
            )}
            {mfaEnrolledId && confirmDisable && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs">Turn off two-factor?</span>
                <button onClick={disableMfa} disabled={busy} className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer">Yes, turn off</button>
                <button onClick={() => setConfirmDisable(false)} className={secondary}>Keep on</button>
              </div>
            )}
          </div>
        </div>
        {auth.profile?.role === 'admin' && !mfaEnrolledId && (
          <p className="text-xs mt-3 text-amber-700 dark:text-amber-300">
            Administrator tools stay locked until two-factor authentication is on.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
        <button onClick={async () => { await auth.signOut(); onClose(); }} className={`${primary} flex items-center gap-2`}>
          <LogOut className="w-3.5 h-3.5" /> Sign out
        </button>
        <button onClick={async () => { await auth.signOut(true); onClose(); }} className={secondary}>
          Sign out of all devices
        </button>
      </div>
    </ModalShell>
  );
}
