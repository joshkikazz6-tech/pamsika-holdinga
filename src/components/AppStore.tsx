import React, { useMemo, useState } from 'react';
import { Sun, Moon, Search, Download, ExternalLink, ArrowLeft, User, X, Store } from 'lucide-react';
import { PAMSIKA_APPS, type PaMsikaApp } from '../types/store.ts';
import PaMsikaLogo from './PaMsikaLogo.tsx';
import ModalShell from './ModalShell.tsx';

interface AppStoreProps {
  onNavigateHome: () => void;
  onNavigateEcosystem: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAppsModal?: () => void;
  onOpenContactModal: () => void;
  onOpenProfileModal: () => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] dark:focus-visible:outline-purple-400';

function AppIcon({ app, className }: { app: PaMsikaApp; className: string }) {
  return (
    <div
      className={`${className} rounded-2xl shrink-0 overflow-hidden shadow-md flex items-center justify-center bg-gradient-to-tr from-[#5219ea] to-[#8042f4] border border-white/20`}
    >
      {app.iconUrl ? (
        <img src={app.iconUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
      ) : (
        <span className="font-black text-2xl text-white">{app.name.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
}

export default function AppStore({
  onNavigateHome,
  onNavigateEcosystem,
  isDark,
  onToggleTheme,
  onOpenContactModal,
  onOpenProfileModal,
}: AppStoreProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<PaMsikaApp | null>(null);

  const hasApps = PAMSIKA_APPS.length > 0;
  const categories = useMemo(() => ['All', ...Array.from(new Set(PAMSIKA_APPS.map((a) => a.category)))], []);
  const featured = PAMSIKA_APPS.find((a) => a.featured);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAMSIKA_APPS.filter(
      (a) =>
        (category === 'All' || a.category === category) &&
        (!q || [a.name, a.tagline, a.description, a.category].some((t) => t.toLowerCase().includes(q))),
    );
  }, [query, category]);

  // One download = open it straight away; several = let the person choose in the details.
  const onGet = (e: React.MouseEvent, app: PaMsikaApp) => {
    e.stopPropagation();
    if (app.downloads.length === 1) window.open(app.downloads[0].url, '_blank', 'noopener,noreferrer');
    else setSelected(app);
  };

  const pill = isDark
    ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
    : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80';

  const getBtn = (app: PaMsikaApp) =>
    app.downloads.length === 0 ? (
      <span className="px-5 py-2 rounded-full text-xs font-bold bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        Coming soon
      </span>
    ) : (
      <button
        onClick={(e) => onGet(e, app)}
        className={`px-5 py-2 rounded-full text-xs font-bold bg-[#5219ea] hover:bg-[#4311ce] text-white shadow-sm transition-all active:scale-95 shrink-0 cursor-pointer ${focusRing}`}
      >
        Get
      </button>
    );

  return (
    <div
      className={`min-h-screen relative flex flex-col justify-between overflow-x-hidden selection:bg-[#5916ec]/20 transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
      }`}
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
        <div className={`absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] ${isDark ? 'bg-purple-900/35' : 'bg-[#9b66db]/20'}`} />
        <div className={`absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] ${isDark ? 'bg-amber-900/20' : 'bg-[#fae8b4]/40'}`} />
      </div>

      {/* ---------- Header ---------- */}
      <header
        className={`relative z-30 w-full border-b backdrop-blur-md transition-colors duration-300 ${
          isDark ? 'border-slate-800/80 bg-[#0d0f17]/70' : 'border-[#ecebf6]/90 bg-white/40'
        }`}
      >
        <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button onClick={onNavigateHome} className={`rounded-lg cursor-pointer ${focusRing}`} aria-label="Pa_mSiKa Holdings home">
              <PaMsikaLogo size="md" />
            </button>
            <div className="hidden md:flex items-center gap-2 pl-2">
              <button onClick={onNavigateHome} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${pill}`}>
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <button onClick={onNavigateEcosystem} className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${pill}`}>
                Ecosystem
              </button>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#5916ec] text-white">Flagship Apps</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${focusRing} ${
                isDark ? 'bg-slate-800 text-amber-300 hover:bg-slate-700' : 'bg-[#ece6f7] hover:bg-[#e1daee] text-[#1e2029]'
              }`}
            >
              {isDark ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
            </button>
            <button
              onClick={onOpenContactModal}
              className={`px-5 h-10 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-semibold text-sm shadow-sm transition-all active:scale-95 whitespace-nowrap cursor-pointer ${focusRing}`}
            >
              Get in Touch
            </button>
            <button
              onClick={onOpenProfileModal}
              aria-label="Account"
              className={`w-10 h-10 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(89,22,236,0.3)] transition-all active:scale-95 cursor-pointer ${focusRing}`}
            >
              <User className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* ---------- Main ---------- */}
      <main className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 flex-1 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">Flagship Apps</h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Download apps from the Pa_mSiKa ecosystem.
            </p>
          </div>

          {hasApps && (
            <div className="w-full md:w-96">
              <div
                className={`flex items-center px-4 py-3 rounded-full border shadow-sm focus-within:ring-2 focus-within:ring-[#5219ea] ${
                  isDark ? 'bg-slate-800/80 border-slate-700/80 text-white' : 'bg-white border-[#ecebf6] text-[#141723]'
                }`}
              >
                <Search className="w-4 h-4 text-slate-400 shrink-0 mr-3" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search apps"
                  aria-label="Search apps"
                  className="w-full bg-transparent text-sm focus:outline-none placeholder-slate-400"
                />
                {query && (
                  <button onClick={() => setQuery('')} aria-label="Clear search" className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {!hasApps ? (
          /* ---------- Empty store ---------- */
          <div className="py-24 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-3xl bg-[#5916ec]/10 text-[#5916ec] dark:text-purple-300 flex items-center justify-center mb-5">
              <Store className="w-10 h-10" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">No apps published yet</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
              Our flagship apps will appear here as they launch.
            </p>
            <button
              onClick={onOpenContactModal}
              className={`mt-6 px-6 h-11 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-semibold text-sm shadow-sm transition-all active:scale-95 cursor-pointer ${focusRing}`}
            >
              Get in Touch
            </button>
          </div>
        ) : (
          <>
            {categories.length > 2 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-6">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${focusRing} ${
                      category === cat
                        ? 'bg-[#5219ea] text-white shadow-[0_4px_14px_rgba(82,25,234,0.35)]'
                        : isDark
                        ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
                        : 'bg-white/90 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                    }`}
                  >
                    {cat === 'All' ? 'All apps' : cat}
                  </button>
                ))}
              </div>
            )}

            {/* ---------- Featured banner ---------- */}
            {featured && category === 'All' && !query && (
              <div
                onClick={() => setSelected(featured)}
                className={`relative rounded-3xl p-6 sm:p-10 mb-10 border shadow-xl cursor-pointer overflow-hidden ${
                  isDark ? 'bg-gradient-to-r from-purple-950/70 via-slate-900 to-[#121622] border-purple-500/30' : 'bg-gradient-to-r from-purple-50/90 via-white to-amber-50/60 border-purple-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-6 relative z-10">
                  <AppIcon app={featured} className="w-28 h-28 sm:w-36 sm:h-36" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#c59846]">Featured</span>
                    <h2 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">{featured.name}</h2>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">{featured.tagline}</p>
                    <div className="mt-5 flex items-center gap-3">
                      {getBtn(featured)}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(featured);
                        }}
                        className={`px-5 py-2 rounded-full border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ${focusRing}`}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- Grid ---------- */}
            {filtered.length === 0 ? (
              <div className="py-20 text-center">
                <Search className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                <h3 className="text-lg font-bold">No apps found</h3>
                <p className="text-sm text-slate-400 mt-1">Try a different search or category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((app) => (
                  <div
                    key={app.id}
                    onClick={() => setSelected(app)}
                    className={`rounded-3xl p-5 border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:shadow-xl ${
                      isDark ? 'bg-[#121622]/90 border-slate-700/70 hover:border-purple-500/50' : 'bg-white border-[#ecebf6] hover:border-[#5219ea]/30'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <AppIcon app={app} className="w-16 h-16" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base sm:text-lg leading-tight truncate">{app.name}</h3>
                        <div className="text-xs text-slate-400 mt-0.5">{app.developer}</div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{app.tagline}</p>
                      </div>
                    </div>
                    <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1 flex-wrap text-[10px] text-slate-500 dark:text-slate-400">
                        {app.downloads.map((d) => (
                          <span key={d.platform} className={`px-1.5 py-0.5 rounded ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                            {d.platform}
                          </span>
                        ))}
                      </div>
                      {getBtn(app)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* ---------- App details ---------- */}
      {selected && (
        <ModalShell
          isDark={isDark}
          title={selected.name}
          subtitle={`${selected.developer} · ${selected.category}`}
          onClose={() => setSelected(null)}
          maxWidth="max-w-3xl"
        >
          <div className="flex items-start gap-4">
            <AppIcon app={selected} className="w-20 h-20 sm:w-24 sm:h-24" />
            <div className="min-w-0">
              <p className="text-sm text-slate-600 dark:text-slate-300">{selected.tagline}</p>
              {(selected.version || selected.size || selected.updatedAt) && (
                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-xs">
                  {selected.version && (
                    <div>
                      <div className="font-bold">{selected.version}</div>
                      <div className="text-[11px] text-slate-400">Version</div>
                    </div>
                  )}
                  {selected.size && (
                    <div>
                      <div className="font-bold">{selected.size}</div>
                      <div className="text-[11px] text-slate-400">Size</div>
                    </div>
                  )}
                  {selected.updatedAt && (
                    <div>
                      <div className="font-bold">{selected.updatedAt}</div>
                      <div className="text-[11px] text-slate-400">Updated</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {selected.downloads.length === 0 ? (
              <span className="px-5 py-2.5 rounded-full text-sm font-bold bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                Coming soon
              </span>
            ) : (
              selected.downloads.map((d) => (
                <a
                  key={d.platform + d.url}
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-6 py-2.5 rounded-full bg-[#5219ea] hover:bg-[#4311ce] text-white font-bold text-sm shadow-md flex items-center gap-2 transition-all active:scale-95 ${focusRing}`}
                >
                  <Download className="w-4 h-4" />
                  <span>{d.label ?? d.platform}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              ))
            )}
          </div>

          {selected.screenshots && selected.screenshots.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Screenshots</h3>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {selected.screenshots.map((src, i) => (
                  <img key={src} src={src} alt={`${selected.name} screenshot ${i + 1}`} loading="lazy" className="h-72 w-auto rounded-2xl border border-slate-200 dark:border-slate-700 shrink-0" />
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">About this app</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{selected.description}</p>
          </div>

          {selected.whatsNew && (
            <div className="mt-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                What's new{selected.version ? ` in ${selected.version}` : ''}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{selected.whatsNew}</p>
            </div>
          )}
        </ModalShell>
      )}

      <footer className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 py-4 flex items-center justify-between text-xs text-slate-400/80 dark:text-slate-500/80">
        <div>© {new Date().getFullYear()} Pa_mSiKa Holdings Ltd.</div>
        <div className="flex items-center gap-6">
          <button onClick={onNavigateHome} className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer">Home</button>
          <button onClick={onNavigateEcosystem} className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer">Ecosystem</button>
          <button onClick={onOpenContactModal} className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer">Contact</button>
        </div>
      </footer>
    </div>
  );
}
