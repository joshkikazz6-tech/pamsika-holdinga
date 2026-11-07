// Edge Function: submit-inquiry
// Receives the "Get in Touch" form. This is the ONLY way rows reach contact_inquiries
// (clients have no INSERT privilege). It validates input, rate limits, and hashes IPs.
//
// Required secrets:   supabase secrets set IP_HASH_SALT=<long random string>
//                     supabase secrets set ALLOWED_ORIGINS=https://your-domain.com,http://localhost:3000
// Auto-injected:      SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'npm:@supabase/supabase-js@2';

const DEPARTMENTS = [
  'Executive Partnerships',
  'Investor Relations',
  'Enterprise Apps',
  'Press & Media',
] as const;

const MAX_BODY_BYTES = 10_000;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

function corsHeaders(origin: string | null): Record<string, string> {
  const h: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
  if (origin && allowedOrigins.includes(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  // strip control characters (keep \n and \t), normalise, trim, cap length
  // deno-lint-ignore no-control-regex
  return value.normalize('NFKC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

Deno.serve(async (req: Request): Promise<Response> => {
  const origin = req.headers.get('origin');

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin);

  // Browsers always send Origin on cross-origin POSTs: reject anything not allow-listed.
  if (!origin || !allowedOrigins.includes(origin)) return json({ error: 'Forbidden' }, 403, origin);

  const salt = Deno.env.get('IP_HASH_SALT');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!salt || salt.length < 16 || !supabaseUrl || !serviceKey) {
    console.error('submit-inquiry: missing configuration'); // fail closed
    return json({ error: 'Service unavailable' }, 503, origin);
  }

  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return json({ error: 'Unsupported media type' }, 415, origin);
  }

  // Bounded body read
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return json({ error: 'Payload too large' }, 413, origin);
  }
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw);
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) throw new Error();
  } catch {
    return json({ error: 'Invalid request' }, 400, origin);
  }

  // Honeypot: real users never fill this hidden field. Pretend success to bots.
  if (clean(payload.website, 200) !== '') return json({ ok: true }, 200, origin);

  const name = clean(payload.name, 120);
  const email = clean(payload.email, 254).toLowerCase();
  const department = clean(payload.department, 60);
  const message = clean(payload.message, 4000);

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(email)) fieldErrors.email = 'Please enter a valid email address.';
  if (!(DEPARTMENTS as readonly string[]).includes(department)) fieldErrors.department = 'Invalid selection.';
  if (message.length < 10) fieldErrors.message = 'Please enter at least 10 characters.';
  if (Object.keys(fieldErrors).length) return json({ error: 'Validation failed', fieldErrors }, 422, origin);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Identify the caller (optional). An invalid or anon token simply means "anonymous".
  let userId: string | null = null;
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (token) {
    const { data } = await admin.auth.getUser(token);
    userId = data?.user?.id ?? null;
  }

  // Rate limits: per IP and per email address (both hashed with a secret salt)
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown';
  const ipHash = await sha256Hex(`${salt}|ip|${ip}`);
  const emailHash = await sha256Hex(`${salt}|email|${email}`);

  const [ipOk, emailOk] = await Promise.all([
    admin.rpc('check_rate_limit', { p_bucket: 'inquiry_ip', p_key_hash: ipHash, p_max: 5, p_window_seconds: 3600 }),
    admin.rpc('check_rate_limit', { p_bucket: 'inquiry_email', p_key_hash: emailHash, p_max: 3, p_window_seconds: 3600 }),
  ]);
  if (ipOk.error || emailOk.error) {
    console.error('submit-inquiry: rate limit check failed');
    return json({ error: 'Service unavailable' }, 503, origin); // fail closed
  }
  if (ipOk.data !== true || emailOk.data !== true) {
    const res = json({ error: 'Too many requests. Please try again later.' }, 429, origin);
    res.headers.set('Retry-After', '3600');
    return res;
  }

  const { error } = await admin.from('contact_inquiries').insert({
    user_id: userId,
    name,
    email,
    department,
    message,
    ip_hash: ipHash,
  });
  if (error) {
    console.error('submit-inquiry: insert failed', error.code); // never log message contents
    return json({ error: 'Could not submit your inquiry' }, 500, origin);
  }

  return json({ ok: true }, 200, origin);
});
