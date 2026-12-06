import { useState } from 'react';
import { Check, Copy, Download, Smartphone } from 'lucide-react';
import ModalShell from './ModalShell.tsx';
import type { AppDownload, PaMsikaApp } from '../types/store.ts';
import { formatBytes } from '../lib/appsApi.ts';

interface InstallGuideModalProps {
  isDark: boolean;
  app: PaMsikaApp;
  download: AppDownload;
  onClose: () => void;
}

const STEPS: { title: string; body: string }[] = [
  {
    title: 'Download the file',
    body: 'Tap the Download button below. If your browser says the file "can harm your device", choose Download anyway or Keep. Browsers show this for every APK file.',
  },
  {
    title: 'Open it',
    body: 'When the download finishes, tap Open on the notification, or find the file in Files > Downloads.',
  },
  {
    title: 'Allow installs from your browser',
    body: 'If Android says your phone is not allowed to install unknown apps from this source, tap Settings, switch on Allow from this source, then press back.',
  },
  {
    title: 'If Google Play Protect warns you',
    body: 'Tap More details, then Install anyway. The wording differs between phones. Do not turn Play Protect off.',
  },
  {
    title: 'Install and open',
    body: 'Tap Install, then Open. You can delete the downloaded file afterwards.',
  },
];

function CopyHash({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
      aria-label="Copy checksum"
      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5916ec] dark:text-purple-300 cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function InstallGuideModal({ isDark, app, download, onClose }: InstallGuideModalProps) {
  const [started, setStarted] = useState(false);
  const onAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

  return (
    <ModalShell isDark={isDark} title={`Install ${app.name}`} subtitle="Quick guide for Android" onClose={onClose} maxWidth="max-w-xl">
      {!onAndroid && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl p-4 text-xs bg-amber-50 text-amber-900 dark:bg-amber-900/20 dark:text-amber-100">
          <Smartphone className="w-5 h-5 shrink-0" />
          <p>This is an Android app. Open this page on your Android phone to install it there.</p>
        </div>
      )}

      <div className={`rounded-2xl p-4 text-xs leading-relaxed ${isDark ? 'bg-slate-800/60' : 'bg-slate-50'}`}>
        <div className="font-bold text-sm mb-1">Why will I see a warning?</div>
        <p className="text-slate-600 dark:text-slate-300">
          {app.name} is not on Google Play yet. Android and Google Play Protect warn about every app installed from outside
          the Play Store, even safe ones. Only download from this official Pa_mSiKa page.
        </p>
      </div>

      <ol className="mt-5 space-y-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="w-7 h-7 rounded-full bg-[#5916ec] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {i + 1}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold">{s.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {download.sha256 && (
        <div className="mt-5 text-xs">
          <div className="text-slate-400">Optional: SHA-256 checksum of the file</div>
          <div className="font-mono text-[11px] break-all text-slate-600 dark:text-slate-300">{download.sha256}</div>
          <CopyHash value={download.sha256} />
        </div>
      )}

      <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
        <a
          href={download.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setStarted(true)}
          className="w-full py-3.5 rounded-full bg-[#5219ea] hover:bg-[#4311ce] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec]"
        >
          <Download className="w-4 h-4" />
          <span>
            Download {app.name}
            {download.sizeBytes ? ` (${formatBytes(download.sizeBytes)})` : ''}
          </span>
        </a>
        {started && (
          <p role="status" className="text-xs text-emerald-600 dark:text-emerald-400 text-center mt-3">
            Download started. When it finishes, continue from step 2.
          </p>
        )}
      </div>
    </ModalShell>
  );
}