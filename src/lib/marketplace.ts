/** Read-only link to the public Pa_mSikA marketplace API (products are public). */
export const MARKETPLACE_ORIGIN = 'https://pa-msika.onrender.com';

export interface MarketplaceListing {
  id: string;
  name: string;
  price: number;
  badge?: 'HOT' | 'NEW';
  image?: string;
}

export interface ListingsResult {
  total: number;
  items: MarketplaceListing[];
}

/** Opens the product page inside the marketplace (it reads ?product=<id> on load). */
export const productUrl = (id: string) => `${MARKETPLACE_ORIGIN}/?product=${encodeURIComponent(id)}`;

export const formatPrice = (n: number) => `MWK ${Math.round(n).toLocaleString('en-US')}`;

/**
 * Listing photos can be files on the marketplace or links to other sites.
 * Other sites go through the marketplace's own image proxy, so this site only
 * ever needs to allow images from the marketplace.
 */
export function imageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const value = raw.trim();
  // Photos stored inside the product record itself (base64). The page policy already allows data: images.
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value)) return value.length <= 8_000_000 ? value : undefined;
  if (value.startsWith('/')) return `${MARKETPLACE_ORIGIN}${value}`;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return undefined;
    if (u.origin === MARKETPLACE_ORIGIN) return value;
    return `${MARKETPLACE_ORIGIN}/api/v1/imgproxy?url=${encodeURIComponent(value)}`;
  } catch {
    return undefined;
  }
}

/** One quiet request so a sleeping marketplace starts waking before anyone asks for listings. */
let warmed = false;
export function warmUpMarketplace() {
  if (warmed) return;
  warmed = true;
  fetch(`${MARKETPLACE_ORIGIN}/health`, { mode: 'no-cors' }).catch(() => undefined);
}

const TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; data: ListingsResult }>();

/** A sleeping free-tier server can take a while to answer the first request. */
const TIMEOUT_MS = 45_000;

export async function fetchListings(category: string | undefined, force = false): Promise<ListingsResult> {
  const key = category ?? '*';
  const hit = cache.get(key);
  if (!force && hit && Date.now() - hit.at < TTL_MS) return hit.data;

  const params = new URLSearchParams({ per_page: '5', sort: 'views' });
  if (category) params.set('category', category);

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${MARKETPLACE_ORIGIN}/api/v1/products?${params}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`Marketplace answered ${res.status}`);
    const body = (await res.json()) as { items?: unknown; total?: unknown };
    if (!Array.isArray(body.items) || typeof body.total !== 'number') throw new Error('Unexpected response');

    const items: MarketplaceListing[] = [];
    for (const raw of body.items as Record<string, unknown>[]) {
      if (typeof raw?.id !== 'string' || typeof raw.name !== 'string' || typeof raw.price !== 'number') continue;
      items.push({
        id: raw.id,
        name: raw.name,
        price: raw.price,
        badge: raw.badge === 'HOT' || raw.badge === 'NEW' ? raw.badge : undefined,
        image: Array.isArray(raw.images) ? imageUrl(raw.images[0]) : undefined,
      });
    }
    const data = { total: body.total, items };
    cache.set(key, { at: Date.now(), data });
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}