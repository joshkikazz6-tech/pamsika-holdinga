import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, House, LayoutGrid, Mail, Menu, User, X } from 'lucide-react';
import PaMsikaLogo from './PaMsikaLogo.tsx';

export type MobileRoute = 'home' | 'ecosystem' | 'store';

interface MobileNavProps {
  isDark: boolean;
  signedIn: boolean;
  /** The page the person is on, highlighted in the menu. */
  current: MobileRoute;
  onNavigate: (route: MobileRoute) => void;
  onOpenContact: () => void;
  onOpenProfile: () => void;
  /** Solid purple circular button, used on the home page. */
  solid?: boolean;
}

const ITEMS: { route: MobileRoute; label: string; Icon: typeof House }[] = [
  { route: 'home', label: 'Home', Icon: House },
  { route: 'ecosystem', label: 'Ecosystem', Icon: LayoutGrid },
  { route: 'store', label: 'Flagship Apps', Icon: Download },
];

const css = `
@keyframes mnavFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes mnavSlide { from { transform: translateX(100%) } to { transform: none } }
.mnav-fade { animation: mnavFade 180ms ease-out both }
.mnav-slide { animation: mnavSlide 240ms cubic-bezier(.2,.8,.2,1) both }
@media (prefers-reduced-motion: reduce) { .mnav-fade, .mnav-slide { animation: none } }
`;

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec]';

/** Hamburger button plus the slide-in menu. Only visible on phones (hidden from 768px up). */
export default function MobileNav({ isDark, signedIn, current, onNavigate, onOpenContact, onOpenProfile, solid = false }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Lock page scroll, keep keyboard focus inside the menu, close on Escape, and give focus back afterwards.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel?.querySelector<HTMLElement>('[data-autofocus]')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>('button, a[href]');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      buttonRef.current?.focus();
    };
  }, [open]);

  const go = (route: MobileRoute) => {
    setOpen(false);
    if (route !== current) onNavigate(route);
  };

  const line = isDark ? 'border-slate-800' : 'border-slate-200';

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`md:hidden w-11 h-11 shrink-0 flex items-center justify-center transition-all active:scale-95 cursor-pointer ${focusRing} ${
          solid
            ? 'rounded-full bg-[#560ef0] text-white hover:bg-[#4a0bd4] shadow-[0_6px_16px_-6px_rgba(86,14,240,0.6)]'
            : isDark
            ? 'rounded-2xl bg-purple-500/15 text-purple-300 hover:bg-purple-500/25'
            : 'rounded-2xl bg-[#ece6f7] text-[#5219ea] hover:bg-[#e1daee]'
        }`}
      >
        <Menu className="w-6 h-6" strokeWidth={2.4} />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[80] md:hidden" style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}>
            <style>{css}</style>
            <div className="mnav-fade absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={close} aria-hidden="true" />

            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
              className={`mnav-slide absolute right-0 top-0 bottom-0 w-[min(86vw,22rem)] flex flex-col shadow-2xl ${
                isDark ? 'bg-[#0f121b] text-slate-100' : 'bg-white text-[#141723]'
              }`}
            >
              <div className={`flex items-center justify-between px-5 h-[68px] shrink-0 border-b ${line}`}>
                <PaMsikaLogo size="header" />
                <button
                  data-autofocus
                  type="button"
                  onClick={close}
                  aria-label="Close menu"
                  className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${focusRing} ${
                    isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav aria-label="Pages" className="flex-1 overflow-y-auto p-4 space-y-1.5">
                {ITEMS.map(({ route, label, Icon }) => {
                  const active = route === current;
                  return (
                    <button
                      key={route}
                      type="button"
                      onClick={() => go(route)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full min-h-12 px-4 rounded-2xl flex items-center gap-3 text-[15px] font-bold text-left cursor-pointer transition-colors ${focusRing} ${
                        active
                          ? 'bg-[#5219ea] text-white'
                          : isDark
                          ? 'hover:bg-slate-800 text-slate-100'
                          : 'hover:bg-slate-100 text-[#141723]'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      {label}
                    </button>
                  );
                })}
              </nav>

              <div className={`p-4 border-t space-y-2.5 shrink-0 ${line}`}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenContact();
                  }}
                  className={`w-full min-h-12 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer ${focusRing}`}
                >
                  <Mail className="w-5 h-5" />
                  Get in Touch
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenProfile();
                  }}
                  className={`w-full min-h-12 rounded-full border font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer ${focusRing} ${
                    isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-5 h-5" />
                  {signedIn ? 'Your account' : 'Sign in'}
                  {signedIn && <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}