import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ModalShell, { inputClass, labelClass } from './ModalShell.tsx';
import { useAuth } from '../lib/AuthContext.tsx';
import { supabase } from '../lib/supabase.ts';

interface ContactModalProps {
  isDark: boolean;
  onClose: () => void;
}

const DEPARTMENTS = [
  { value: 'Executive Partnerships', label: 'Executive & Institutional Partnerships' },
  { value: 'Investor Relations', label: 'Investor Relations & Capital Allocation' },
  { value: 'Enterprise Apps', label: 'Flagship Apps Deployment' },
  { value: 'Press & Media', label: 'Media, Press & Corporate Communications' },
];

type FieldErrors = Partial<Record<'name' | 'email' | 'department' | 'message', string>>;

export default function ContactModal({ isDark, onClose }: ContactModalProps) {
  const auth = useAuth();
  const [form, setForm] = useState({
    name: auth.profile?.display_name ?? '',
    email: auth.user?.email ?? '',
    department: DEPARTMENTS[0].value,
    message: '',
    website: '', // honeypot: real users never see or fill this
  });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setError('');
    setFieldErrors({});

    const { error: err } = await supabase.functions.invoke('submit-inquiry', { body: form });
    setBusy(false);

    if (!err) {
      setSent(true);
      setTimeout(onClose, 2500);
      return;
    }

    // Translate the function's structured errors into friendly messages
    let status = 0;
    let body: { fieldErrors?: FieldErrors } | null = null;
    const ctx = (err as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      status = ctx.status;
      body = await ctx.json().catch(() => null);
    }
    if (status === 422 && body?.fieldErrors) setFieldErrors(body.fieldErrors);
    else if (status === 429) setError('Too many messages from your connection. Please try again later.');
    else setError('We could not send your message right now. Please try again shortly.');
  };

  return (
    <ModalShell
      isDark={isDark}
      title="Get in Touch"
      subtitle="Connect with Pa_mSiKa Holdings leadership."
      onClose={onClose}
    >
      {!auth.configured ? (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          The contact form is temporarily unavailable. Please try again later.
        </p>
      ) : sent ? (
        <div className="py-10 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-1">Message received</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            Thank you. Our team will get back to you at the email you provided.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate={false}>
          {error && (
            <p role="alert" className="text-sm rounded-xl p-3 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200">{error}</p>
          )}

          <div>
            <label className={labelClass} htmlFor="ct-name">Full name</label>
            <input id="ct-name" type="text" required minLength={2} maxLength={120} autoComplete="name"
              value={form.name} onChange={set('name')} placeholder="Your name" className={inputClass(isDark)} />
            {fieldErrors.name && <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>}
          </div>

          <div>
            <label className={labelClass} htmlFor="ct-email">Email</label>
            <input id="ct-email" type="email" required maxLength={254} autoComplete="email"
              value={form.email} onChange={set('email')} placeholder="name@company.com" className={inputClass(isDark)} />
            {fieldErrors.email && <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>}
          </div>

          <div>
            <label className={labelClass} htmlFor="ct-dept">Topic</label>
            <select id="ct-dept" value={form.department} onChange={set('department')} className={inputClass(isDark)}>
              {DEPARTMENTS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="ct-msg">Message</label>
            <textarea id="ct-msg" rows={4} required minLength={10} maxLength={4000}
              value={form.message} onChange={set('message')} placeholder="How can we help?" className={inputClass(isDark)} />
            {fieldErrors.message && <p className="text-xs text-red-600 mt-1">{fieldErrors.message}</p>}
          </div>

          {/* Honeypot field (hidden from people and assistive tech) */}
          <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
            <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-full bg-[#e8ad52] hover:bg-[#dda043] disabled:opacity-60 text-[#141723] font-bold text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer"
          >
            {busy ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}
    </ModalShell>
  );
}
