import React, { useState, useEffect, useCallback } from 'react';
import HomePage from './components/HomePage.tsx';
import ExploreEcosystem from './components/ExploreEcosystem.tsx';
import AppStore from './components/AppStore.tsx';
import ContactModal from './components/ContactModal.tsx';
import AccountModal from './components/AccountModal.tsx';
import AuthModal from './components/AuthModal.tsx';
import { useAuth } from './lib/AuthContext.tsx';

type Route = 'home' | 'ecosystem' | 'store';

const routeFromHash = (): Route => {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash;
  if (h === '#ecosystem') return 'ecosystem';
  if (h === '#store' || h === '#download' || h === '#apps' || h.startsWith('#download/')) return 'store';
  return 'home';
};

export default function App() {
  const auth = useAuth();
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [isDark, setIsDark] = useState(false);
  const [activeModal, setActiveModal] = useState<'contact' | 'profile' | null>(null);

  // Browser back/forward
  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigateTo = (next: Route) => {
    setRoute(next);
    if (next === 'ecosystem') window.location.hash = '#ecosystem';
    else if (next === 'store') window.location.hash = '#download';
    else window.history.pushState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  const closeModal = useCallback(() => setActiveModal(null), []);

  // Arriving from a password-reset email: open the "choose a new password" dialog
  useEffect(() => {
    if (auth.recovery) setActiveModal('profile');
  }, [auth.recovery]);

  return (
    <div className={isDark ? 'dark' : ''}>
      {route === 'store' ? (
        <AppStore
          onNavigateHome={() => navigateTo('home')}
          onNavigateEcosystem={() => navigateTo('ecosystem')}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenAppsModal={() => navigateTo('store')}
          onOpenContactModal={() => setActiveModal('contact')}
          onOpenProfileModal={() => setActiveModal('profile')}
        />
      ) : route === 'ecosystem' ? (
        <ExploreEcosystem
          onNavigateHome={() => navigateTo('home')}
          onNavigateStore={() => navigateTo('store')}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenAppsModal={() => navigateTo('store')}
          onOpenContactModal={() => setActiveModal('contact')}
          onOpenProfileModal={() => setActiveModal('profile')}
        />
      ) : (
        <HomePage
          isDark={isDark}
          signedIn={Boolean(auth.user)}
          onToggleTheme={toggleTheme}
          onNavigate={navigateTo}
          onOpenContact={() => setActiveModal('contact')}
          onOpenProfile={() => setActiveModal('profile')}
        />
      )}

      {activeModal === 'contact' && <ContactModal isDark={isDark} onClose={closeModal} />}
      {activeModal === 'profile' &&
        (auth.user && !auth.needsMfa && !auth.recovery ? (
          <AccountModal isDark={isDark} onClose={closeModal} />
        ) : (
          <AuthModal isDark={isDark} onClose={closeModal} />
        ))}
    </div>
  );
}