import React, { useEffect, useState } from 'react';
import { CheckCircle2, Check, Circle, ShieldCheck } from 'lucide-react';
import ModalShell, { inputClass, labelClass } from './ModalShell.tsx';
import { useAuth } from '../lib/AuthContext.tsx';
import { checkPassword, isPasswordStrong } from '../lib/password.ts';

type Step = 'signin' | 'signup' | 'forgot' | 'mfa' | 'reset' | 'sent-confirm' | 'sent-reset';

interface AuthModalProps {
  isDark: boolean;
  onClose: () => void;
}

const MAX_FAILS = 5;
const LOCK_SECONDS = 30;

export default function AuthModal({ isDark, onClose }: AuthModalProps) {
  const auth = useAuth();
  const [step, setStep] = useState<Step>(auth.recovery ? 'reset' : auth.needsMfa ? 'mfa' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [, tick] = useState(0);

  // If the state changes underneath us (e.g. recovery link opened), follow it.
  useEffect(() => {
    if (auth.recovery) setStep('reset');
  }, [auth.recovery]);

  useEffect(() => {
    if (lockedUntil <= Date.now()) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [lockedUntil]);

  const secondsLocked = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));

  const registerFailure = () => {
    const next = fails + 1;
    setFails(next);
    if (next >= MAX_FAILS) {
      setLockedUntil(Date.now() + LOCK_SECONDS * 1000);
      setFails(0);
    }
  };

  const go = (s: Step) => {
    setError('');
    setCode('');
    setStep(s);
  };

  if (!auth.configured) {
    return (
      <ModalShell isDark={isDark} title="Sign in" onClose={onClose} maxWidth="max-w-md">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Sign-in is temporarily unavailable. Please try again later.
        </p>
        {import.meta.env.DEV && (
          <p className="mt-3 text-xs rounded-xl p-3 bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
            Developer note: set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
            <code>.env.local</code>, then restart <code>npm run dev</code>.
          </p>
        )}
      </ModalShell>
    );
  }

  const run = async (
    fn: () => Promise<{ error?: string; needsMfa?: boolean }>,
    onOk: (res: { needsMfa?: boolean }) => void,
    countFailure = false,
  ) => {
    if (secondsLocked > 0) return;
    setBusy(true);
    setError('');
    const res = await fn();
    setBusy(false);
    if (res.error) {
      setError(res.error);
      if (countFailure) registerFailure();
      return;
    }
    onOk(res);
  };

  const titles: Record<Step, string> = {
    signin: 'Sign in',
    signup: 'Create account',
    forgot: 'Reset password',
    mfa: 'Two-factor verification',
    reset: 'Choose a new password',
    'sent-confirm': 'Check your email',
    'sent-reset': 'Check your email',
  };

  const primaryBtn =
    'w-full py-3 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer';
  const linkBtn = 'text-xs font-semibold text-[#5916ec] dark:text-purple-300 hover:underline cursor-pointer';

  const PasswordChecklist = ({ value }: { value: string }) => (
    <ul className="mt-2 space-y-1" aria-live="polite">
      {checkPassword(value, email).map((c) => (
        <li
          key={c.label}
          className={`flex items-center gap-2 text-xs ${c.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          {c.ok ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
          {c.label}
        </li>
      ))}
    </ul>
  );

  return (
    <ModalShell isDark={isDark} title={titles[step]} onClose={onClose} maxWidth="max-w-md">
      {auth.idleSignedOut && step === 'signin' && (
        <p className="mb-4 text-xs rounded-xl p-3 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          You were signed out after a period of inactivity. Please sign in again.
        </p>
      )}

      {error && (
        <p role="alert" className="mb-4 text-sm rounded-xl p-3 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      )}
      {secondsLocked > 0 && (
        <p role="alert" className="mb-4 text-sm rounded-xl p-3 bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          Too many failed attempts. Try again in {secondsLocked}s.
        </p>
      )}

      {step === 'signin' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => auth.signIn(email, password), (res) => {
              setPassword('');
              if (res.needsMfa) go('mfa');
              else onClose();
            }, true);
          }}
        >
          <div>
            <label className={labelClass} htmlFor="auth-email">Email</label>
            <input id="auth-email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} className={inputClass(isDark)} maxLength={254} />
          </div>
          <div>
            <label className={labelClass} htmlFor="auth-password">Password</label>
            <input id="auth-password" type="password" required autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} className={inputClass(isDark)} maxLength={256} />
          </div>
          <button type="submit" disabled={busy || secondsLocked > 0} className={primaryBtn}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="flex items-center justify-between pt-1">
            <button type="button" className={linkBtn} onClick={() => go('forgot')}>Forgot password?</button>
            <button type="button" className={linkBtn} onClick={() => go('signup')}>Create an account</button>
          </div>
        </form>
      )}

      {step === 'signup' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isPasswordStrong(password, email)) {
              setError('Please meet all password requirements.');
              return;
            }
            run(() => auth.signUp(email, password, name), () => {
              setPassword('');
              go('sent-confirm');
            });
          }}
        >
          <div>
            <label className={labelClass} htmlFor="su-name">Full name</label>
            <input id="su-name" type="text" required minLength={1} maxLength={80} autoComplete="name" value={name}
              onChange={(e) => setName(e.target.value)} className={inputClass(isDark)} />
          </div>
          <div>
            <label className={labelClass} htmlFor="su-email">Email</label>
            <input id="su-email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} className={inputClass(isDark)} maxLength={254} />
          </div>
          <div>
            <label className={labelClass} htmlFor="su-pass">Password</label>
            <input id="su-pass" type="password" required autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)} className={inputClass(isDark)} maxLength={256} />
            <PasswordChecklist value={password} />
          </div>
          <button type="submit" disabled={busy} className={primaryBtn}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
          <div className="text-center pt-1">
            <button type="button" className={linkBtn} onClick={() => go('signin')}>I already have an account</button>
          </div>
        </form>
      )}

      {step === 'forgot' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => auth.requestPasswordReset(email), () => go('sent-reset'));
          }}
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Enter your email and we will send you a link to choose a new password.
          </p>
          <div>
            <label className={labelClass} htmlFor="fp-email">Email</label>
            <input id="fp-email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} className={inputClass(isDark)} maxLength={254} />
          </div>
          <button type="submit" disabled={busy} className={primaryBtn}>{busy ? 'Sending…' : 'Send reset link'}</button>
          <div className="text-center pt-1">
            <button type="button" className={linkBtn} onClick={() => go('signin')}>Back to sign in</button>
          </div>
        </form>
      )}

      {step === 'mfa' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => auth.verifyMfa(code), () => onClose(), true);
          }}
        >
          <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-8 h-8 text-[#5916ec] dark:text-purple-300 shrink-0" />
            <span>Enter the 6-digit code from your authenticator app to finish signing in.</span>
          </div>
          <div>
            <label className={labelClass} htmlFor="mfa-code">Authentication code</label>
            <input id="mfa-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus
              autoComplete="one-time-code" value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className={`${inputClass(isDark)} tracking-[0.5em] text-center text-lg font-mono`} />
          </div>
          <button type="submit" disabled={busy || code.length !== 6 || secondsLocked > 0} className={primaryBtn}>
            {busy ? 'Verifying…' : 'Verify'}
          </button>
          <div className="text-center pt-1">
            <button type="button" className={linkBtn} onClick={async () => { await auth.signOut(); go('signin'); }}>
              Cancel and sign out
            </button>
          </div>
        </form>
      )}

      {step === 'reset' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isPasswordStrong(password, auth.user?.email ?? '')) {
              setError('Please meet all password requirements.');
              return;
            }
            run(() => auth.updatePassword(password), () => {
              setPassword('');
              onClose();
            });
          }}
        >
          <div>
            <label className={labelClass} htmlFor="rp-pass">New password</label>
            <input id="rp-pass" type="password" required autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)} className={inputClass(isDark)} maxLength={256} />
            <PasswordChecklist value={password} />
          </div>
          <button type="submit" disabled={busy} className={primaryBtn}>{busy ? 'Saving…' : 'Update password'}</button>
        </form>
      )}

      {(step === 'sent-confirm' || step === 'sent-reset') && (
        <div className="py-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xs">
            {step === 'sent-confirm'
              ? 'If this email can be registered, we have sent a confirmation link. Open it to activate your account, then sign in.'
              : 'If an account exists for that email, a reset link is on its way. The link expires shortly, so use it soon.'}
          </p>
          <button type="button" className={`${linkBtn} mt-5`} onClick={() => go('signin')}>Back to sign in</button>
        </div>
      )}
    </ModalShell>
  );
}
