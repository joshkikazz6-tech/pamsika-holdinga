export interface PasswordCheck {
  label: string;
  ok: boolean;
}

/** Mirrors the server policy in supabase/config.toml (min 12, upper, lower, digit, symbol). */
export function checkPassword(password: string, email = ''): PasswordCheck[] {
  const local = email.split('@')[0]?.toLowerCase() ?? '';
  return [
    { label: 'At least 12 characters', ok: password.length >= 12 },
    { label: 'Upper and lower case letters', ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: 'A number', ok: /\d/.test(password) },
    { label: 'A symbol (e.g. ! ? # $)', ok: /[^A-Za-z0-9]/.test(password) },
    { label: 'Does not contain your email name', ok: local.length < 4 || !password.toLowerCase().includes(local) },
  ];
}

export const isPasswordStrong = (password: string, email = '') =>
  checkPassword(password, email).every((c) => c.ok);
