import React, { useCallback, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import ModalShell, { inputClass, labelClass } from './ModalShell.tsx';
import type { PaMsikaApp } from '../types/store.ts';
import {
  type ApkInput,
  MAX_SCREENSHOTS,
  checkImage,
  formatBytes,
  inspectApk,
  mediaUrl,
  saveApp,
} from '../lib/appsApi.ts';

interface AppEditorModalProps {
  isDark: boolean;
  /** Pass an app to edit it; leave out to upload a new one. */
  app?: PaMsikaApp;
  categories: string[];
  onClose: () => void;
  onSaved: () => void;
}

export default function AppEditorModal({ isDark, app, categories, onClose, onSaved }: AppEditorModalProps) {
  const oldAndroid = app?.downloads.find((d) => d.platform === 'Android');

  const [name, setName] = useState(app?.name ?? '');
  const [tagline, setTagline] = useState(app?.tagline ?? '');
  const [category, setCategory] = useState(app?.category ?? '');
  const [description, setDescription] = useState(app?.description ?? '');
  const [version, setVersion] = useState(app?.version ?? '');
  const [whatsNew, setWhatsNew] = useState(app?.whatsNew ?? '');
  const [featured, setFeatured] = useState(app?.featured ?? false);
  const [published, setPublished] = useState(app?.published ?? true);

  const [iconFile, setIconFile] = useState<File | null>(null);
  const [keepShots, setKeepShots] = useState<string[]>(app?.screenshotPaths ?? []);
  const [newShots, setNewShots] = useState<File[]>([]);

  const [apkMode, setApkMode] = useState<'file' | 'link'>(oldAndroid?.kind ?? 'file');
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkInfo, setApkInfo] = useState<{ sha256: string; size: number } | null>(null);
  const [apkChecking, setApkChecking] = useState(false);
  const [apkLink, setApkLink] = useState(oldAndroid?.kind === 'link' ? oldAndroid.url : '');

  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');

  const touch = <T,>(setter: (v: T) => void) => (v: T) => {
    setDirty(true);
    setter(v);
  };

  // ModalShell re-focuses the dialog whenever onClose changes identity, so keep it stable.
  const closeLogic = useRef(() => {});
  closeLogic.current = () => {
    if (busy) return;
    if (dirty && !window.confirm('Discard your changes?')) return;
    onClose();
  };
  const close = useCallback(() => closeLogic.current(), []);

  const pickApk = async (file: File | null) => {
    setDirty(true);
    setApkFile(null);
    setApkInfo(null);
    setError('');
    if (!file) return;
    setApkChecking(true);
    try {
      setApkInfo(await inspectApk(file));
      setApkFile(file);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setApkChecking(false);
    }
  };

  const pickShots = (files: FileList | null) => {
    setError('');
    if (!files) return;
    const list = Array.from(files);
    try {
      list.forEach((f, n) => checkImage(f, `Screenshot ${n + 1}`));
      if (keepShots.length + newShots.length + list.length > MAX_SCREENSHOTS) {
        throw new Error(`Use at most ${MAX_SCREENSHOTS} screenshots.`);
      }
      setDirty(true);
      setNewShots((s) => [...s, ...list]);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || apkChecking) return;
    setError('');

    let apk: ApkInput;
    if (apkMode === 'file') {
      if (apkFile) apk = { mode: 'file', file: apkFile };
      else apk = oldAndroid?.kind === 'file' ? { mode: 'keep' } : { mode: 'none' };
    } else if (apkLink.trim()) {
      apk = { mode: 'link', url: apkLink };
    } else {
      apk = { mode: 'none' };
    }

    setBusy(true);
    try {
      await saveApp(
        {
          existing: app,
          name,
          tagline,
          category,
          description,
          version,
          whatsNew,
          featured,
          published,
          iconFile,
          keepScreenshotPaths: keepShots,
          newScreenshots: newShots,
          apk,
        },
        setStage,
      );
      onSaved();
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      setStage('');
    }
  };

  const fileClass =
    'block w-full text-xs text-slate-500 file:mr-3 file:px-4 file:py-2 file:rounded-full file:border-0 file:bg-[#5916ec] file:text-white file:font-semibold file:cursor-pointer';

  return (
    <ModalShell
      isDark={isDark}
      title={app ? 'Edit app' : 'Upload app'}
      subtitle="Only admins can publish apps to the store."
      onClose={close}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <p role="alert" className="text-sm rounded-xl p-3 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </p>
        )}

        <div>
          <label className={labelClass} htmlFor="ap-name">App name</label>
          <input id="ap-name" required maxLength={80} value={name} onChange={(e) => touch(setName)(e.target.value)}
            disabled={Boolean(app)} placeholder="Msika Wa Ntchito" className={inputClass(isDark)} />
        </div>

        <div>
          <label className={labelClass} htmlFor="ap-tag">Tagline</label>
          <input id="ap-tag" required maxLength={140} value={tagline} onChange={(e) => touch(setTagline)(e.target.value)}
            placeholder="One short line about the app" className={inputClass(isDark)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="ap-cat">Category</label>
            <input id="ap-cat" required maxLength={40} list="ap-cats" value={category}
              onChange={(e) => touch(setCategory)(e.target.value)} placeholder="Careers" className={inputClass(isDark)} />
            <datalist id="ap-cats">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className={labelClass} htmlFor="ap-ver">Version</label>
            <input id="ap-ver" maxLength={30} value={version} onChange={(e) => touch(setVersion)(e.target.value)}
              placeholder="1.0.0" className={inputClass(isDark)} />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="ap-desc">Description</label>
          <textarea id="ap-desc" required rows={5} maxLength={4000} value={description}
            onChange={(e) => touch(setDescription)(e.target.value)} className={inputClass(isDark)} />
        </div>

        <div>
          <label className={labelClass} htmlFor="ap-new">What's new (optional)</label>
          <textarea id="ap-new" rows={3} maxLength={2000} value={whatsNew}
            onChange={(e) => touch(setWhatsNew)(e.target.value)} className={inputClass(isDark)} />
        </div>

        {/* ---------- Images ---------- */}
        <div>
          <label className={labelClass} htmlFor="ap-icon">Icon (square PNG, JPG or WebP, up to 3 MB)</label>
          <div className="flex items-center gap-3">
            {app?.iconUrl && !iconFile && <img src={app.iconUrl} alt="" className="w-12 h-12 rounded-xl object-cover" />}
            <input id="ap-icon" type="file" accept="image/png,image/jpeg,image/webp" className={fileClass}
              onChange={(e) => { setDirty(true); setIconFile(e.target.files?.[0] ?? null); }} />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="ap-shots">Screenshots (up to {MAX_SCREENSHOTS})</label>
          {(keepShots.length > 0 || newShots.length > 0) && (
            <div className="flex flex-wrap gap-2 mb-2">
              {keepShots.map((p) => (
                <span key={p} className="relative">
                  <img src={mediaUrl(p)} alt="" className="h-20 w-auto rounded-lg border border-slate-200 dark:border-slate-700" />
                  <button type="button" aria-label="Remove screenshot"
                    onClick={() => { setDirty(true); setKeepShots(keepShots.filter((x) => x !== p)); }}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {newShots.map((f, n) => (
                <span key={f.name + n} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800">
                  {f.name}
                  <button type="button" aria-label={`Remove ${f.name}`}
                    onClick={() => setNewShots(newShots.filter((_, k) => k !== n))} className="cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <input id="ap-shots" type="file" multiple accept="image/png,image/jpeg,image/webp" className={fileClass}
            onChange={(e) => { pickShots(e.target.files); e.target.value = ''; }} />
        </div>

        {/* ---------- Android download ---------- */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className={`${labelClass} mb-0`}>Android download</span>
            <div className="flex gap-1 text-xs font-semibold">
              {(['file', 'link'] as const).map((m) => (
                <button key={m} type="button" onClick={() => { setDirty(true); setApkMode(m); }}
                  className={`px-3 py-1.5 rounded-full cursor-pointer ${apkMode === m ? 'bg-[#5916ec] text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {m === 'file' ? 'Upload APK' : 'Link'}
                </button>
              ))}
            </div>
          </div>

          {apkMode === 'file' ? (
            <>
              <input type="file" accept=".apk,application/vnd.android.package-archive" className={fileClass}
                onChange={(e) => pickApk(e.target.files?.[0] ?? null)} />
              {apkChecking && <p className="text-xs text-slate-500">Checking the file...</p>}
              {apkInfo && (
                <p className="text-xs text-slate-500 break-all">
                  Valid APK, {formatBytes(apkInfo.size)}. SHA-256: <span className="font-mono">{apkInfo.sha256}</span>
                </p>
              )}
              {!apkFile && oldAndroid?.kind === 'file' && (
                <p className="text-xs text-slate-500">
                  Current file: {oldAndroid.sizeBytes ? formatBytes(oldAndroid.sizeBytes) : 'uploaded'}. Choose a new file to replace it.
                </p>
              )}
              <p className="text-xs text-slate-400">Maximum 50 MB. For Flutter: flutter build apk --split-per-abi</p>
            </>
          ) : (
            <>
              <input type="url" value={apkLink} onChange={(e) => touch(setApkLink)(e.target.value)}
                placeholder="https://github.com/your-org/releases/releases/download/v1.0.0/app.apk"
                className={inputClass(isDark)} />
              <p className="text-xs text-slate-400">
                Must be a public https link. Links to private repositories will not work for visitors.
              </p>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={published} onChange={(e) => touch(setPublished)(e.target.checked)} />
            Visible in the store (untick to keep as a draft)
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => touch(setFeatured)(e.target.checked)} />
            Show in the Featured banner
          </label>
        </div>

        <button
          type="submit"
          disabled={busy || apkChecking}
          className="w-full py-3 rounded-full bg-[#5219ea] hover:bg-[#4311ce] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {busy ? stage || 'Saving...' : app ? 'Save changes' : 'Upload app'}
        </button>
      </form>
    </ModalShell>
  );
}