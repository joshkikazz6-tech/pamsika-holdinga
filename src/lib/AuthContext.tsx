import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabase.ts';

export interface Profile {
  display_name: string;
  role: 'member' | 'admin';
}

type Aal = 'aal1' | 'aal2' | null;

interface ActionResult {
  error?: string;
  /** signIn only: password accepted but a second factor is required. */
  needsMfa?: boolean;
}

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  aal: Aal;
  /** Signed in with a password but the second factor is still pending. */
  needsMfa: boolean;
  /** User arrived from a password-reset email and must choose a new password. */
  recovery: boolean;
  /** Signed out automatically after inactivity. */
  idleSignedOut: boolean;
  signIn: (email: string, password: string) => Promise<ActionResult>;
  verifyMfa: (code: string) => Promise<ActionResult>;
  signUp: (email: string, password: string, displayName: string) => Promise<ActionResult>;
  signOut: (everywhere?: boolean) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<ActionResult>;
  updatePassword: (password: string) => Promise<ActionResult>;
  updateDisplayName: (name: string) => Promise<ActionResult>;
  refresh: () => Promise<void>;
  clearIdleNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Automatic sign-out after this much inactivity while signed in. */
const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

const GENERIC_ERROR = 'Something went wrong. Please try again.';

function friendlyAuthError(err: { code?: string; status?: number; message?: string } | null): string {
  if (!err) return GENERIC_ERROR;
  switch (err.code) {
    case 'invalid_credentials':
      return 'Invalid email or password.';
    case 'email_not_confirmed':
      return 'Please confirm your email address first. Check your inbox.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'weak_password':
      return 'That password is too weak. Use at least 12 characters with upper and lower case letters, a number and a symbol.';
    case 'mfa_verification_failed':
    case 'mfa_challenge_expired':
      return 'That code is not valid. Check your authenticator app and try again.';
    case 'same_password':
      return 'Choose a password you have not used before.';
    default:
      return err.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.' : GENERIC_ERROR;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [aal, setAal] = useState<Aal>(null);
  const [needsMfa, setNeedsMfa] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [idleSignedOut, setIdleSignedOut] = useState(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadDetails = useCallback(async (s: Session | null): Promise<boolean> => {
    if (!supabase || !s) {
      setProfile(null);
      setAal(null);
      setNeedsMfa(false);
      return false;
    }
    const [{ data: prof }, { data: level }] = await Promise.all([
      supabase.from('profiles').select('display_name, role').eq('id', s.user.id).maybeSingle(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    ]);
    setProfile((prof as Profile | null) ?? null);
    setAal((level?.currentLevel as Aal) ?? null);
    const pending = level?.nextLevel === 'aal2' && level?.currentLevel !== 'aal2';
    setNeedsMfa(pending);
    return pending;
  }, []);

  // Session bootstrap + live updates (also syncs across browser tabs)
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      loadDetails(data.session).finally(() => active && setLoading(false));
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (event === 'SIGNED_OUT') setRecovery(false);
      // Never await Supabase calls inside this callback (deadlock risk): defer.
      setTimeout(() => {
        if (active) loadDetails(s);
      }, 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadDetails]);

  const signOut = useCallback(async (everywhere = false) => {
    if (!supabase) return;
    await supabase.auth.signOut({ scope: everywhere ? 'global' : 'local' });
    setSession(null);
    setProfile(null);
    setAal(null);
    setNeedsMfa(false);
    setRecovery(false);
  }, []);

  // Inactivity timeout (banking-style): sign out after IDLE_TIMEOUT_MS without activity
  const timer = useRef<number | undefined>(undefined);
  const signedIn = Boolean(session);
  useEffect(() => {
    if (!signedIn) return;
    const reset = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(async () => {
        await signOut(false);
        setIdleSignedOut(true);
      }, IDLE_TIMEOUT_MS);
    };
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
    let last = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - last > 5000) {
        last = now;
        reset();
      }
    };
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    reset();
    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      window.clearTimeout(timer.current);
    };
  }, [signedIn, signOut]);

  const signIn = useCallback<AuthContextValue['signIn']>(async (email, password) => {
    if (!supabase) return { error: 'Sign-in is currently unavailable.' };
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: friendlyAuthError(error) };
    setIdleSignedOut(false);
    const pending = await loadDetails(data.session);
    return { needsMfa: pending };
  }, [loadDetails]);

  const verifyMfa = useCallback<AuthContextValue['verifyMfa']>(async (code) => {
    if (!supabase) return { error: 'Sign-in is currently unavailable.' };
    const { data: factors, error: listErr } = await supabase.auth.mfa.listFactors();
    if (listErr) return { error: GENERIC_ERROR };
    const factor = factors?.totp?.[0]; // `totp` contains only verified factors
    if (!factor) return { error: 'No authenticator is set up for this account.' };
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.trim() });
    if (error) return { error: friendlyAuthError(error) };
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadDetails(data.session);
    return {};
  }, [loadDetails]);

  const signUp = useCallback<AuthContextValue['signUp']>(async (email, password, displayName) => {
    if (!supabase) return { error: 'Sign-up is currently unavailable.' };
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { display_name: displayName.trim().slice(0, 80) },
      },
    });
    if (error) return { error: friendlyAuthError(error) };
    return {};
  }, []);

  const requestPasswordReset = useCallback<AuthContextValue['requestPasswordReset']>(async (email) => {
    if (!supabase) return { error: 'Password reset is currently unavailable.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    // Do not reveal whether the address has an account; only surface rate limiting.
    if (error && (error.code === 'over_email_send_rate_limit' || error.status === 429)) {
      return { error: friendlyAuthError(error) };
    }
    return {};
  }, []);

  const updatePassword = useCallback<AuthContextValue['updatePassword']>(async (password) => {
    if (!supabase) return { error: 'Unavailable.' };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: friendlyAuthError(error) };
    setRecovery(false);
    return {};
  }, []);

  const updateDisplayName = useCallback<AuthContextValue['updateDisplayName']>(async (name) => {
    if (!supabase || !session) return { error: 'Unavailable.' };
    const value = name.trim();
    if (value.length < 1 || value.length > 80) return { error: 'Name must be 1 to 80 characters.' };
    const { error } = await supabase.from('profiles').update({ display_name: value }).eq('id', session.user.id);
    if (error) return { error: GENERIC_ERROR };
    setProfile((p) => (p ? { ...p, display_name: value } : p));
    return {};
  }, [session]);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadDetails(data.session);
  }, [loadDetails]);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      profile,
      aal,
      needsMfa,
      recovery,
      idleSignedOut,
      signIn,
      verifyMfa,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateDisplayName,
      refresh,
      clearIdleNotice: () => setIdleSignedOut(false),
    }),
    [loading, session, profile, aal, needsMfa, recovery, idleSignedOut, signIn, verifyMfa, signUp, signOut, requestPasswordReset, updatePassword, updateDisplayName, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
