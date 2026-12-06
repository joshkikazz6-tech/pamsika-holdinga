import { supabase } from './supabase.ts';
import type { AppDownload, AppPlatform, PaMsikaApp } from '../types/store.ts';

const BUCKET = 'app-media';

/** Supabase Free plan: 50 MB per file. Raise this if you move to Pro and raise the bucket limit. */
export const MAX_APK_BYTES = 50 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_SCREENSHOTS = 8;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

interface DownloadRow {
  id: string;
  platform: AppPlatform;
  kind: 'file' | 'link';
  file_path: string | null;
  url: string | null;
  size_bytes: number | null;
  sha256: string | null;
}

interface AppRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  developer: string;
  description: string;
  version: string | null;
  whats_new: string | null;
  icon_path: string | null;
  screenshot_paths: string[];
  featured: boolean;
  published: boolean;
  updated_at: string;
  app_downloads: DownloadRow[];
}

export const formatBytes = (n: number) =>
  n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

export function mediaUrl(path: string, downloadName?: string): string {
  if (!supabase) return '';
  return supabase.storage.from(BUCKET).getPublicUrl(path, downloadName ? { download: downloadName } : undefined).data
    .publicUrl;
}

function toApp(row: AppRow): PaMsikaApp {
  const downloads: AppDownload[] = (row.app_downloads ?? []).map((d) => ({
    id: d.id,
    platform: d.platform,
    kind: d.kind,
    url:
      d.kind === 'file' && d.file_path
        ? mediaUrl(d.file_path, `${row.slug}${row.version ? `-${row.version}` : ''}.apk`)
        : (d.url ?? ''),
    filePath: d.file_path ?? undefined,
    sizeBytes: d.size_bytes ?? undefined,
    sha256: d.sha256 ?? undefined,
  }));
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    category: row.category,
    developer: row.developer,
    description: row.description,
    iconPath: row.icon_path ?? undefined,
    iconUrl: row.icon_path ? mediaUrl(row.icon_path) : undefined,
    screenshotPaths: row.screenshot_paths ?? [],
    screenshots: (row.screenshot_paths ?? []).map((p) => mediaUrl(p)),
    version: row.version ?? undefined,
    whatsNew: row.whats_new ?? undefined,
    featured: row.featured,
    published: row.published,
    updatedAt: row.updated_at,
    downloads,
  };
}

export async function fetchApps(): Promise<PaMsikaApp[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('apps')
    .select('*, app_downloads(*)')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw new Error('Could not load apps.');
  return (data as AppRow[]).map(toApp);
}

/** Checks that the file really is an APK and computes its SHA-256 checksum. */
export async function inspectApk(file: File): Promise<{ sha256: string; size: number }> {
  if (!/\.apk$/i.test(file.name)) throw new Error('Choose a file that ends in .apk.');
  if (file.size > MAX_APK_BYTES) {
    throw new Error(
      `This APK is ${formatBytes(file.size)}; the limit is 50 MB. For Flutter try: flutter build apk --split-per-abi`,
    );
  }
  const buf = await file.arrayBuffer();
  const head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
  const isZip = head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04;
  const tail = new Uint8Array(buf, Math.max(0, buf.byteLength - 4 * 1024 * 1024));
  const hasManifest = new TextDecoder('latin1').decode(tail).includes('AndroidManifest.xml');
  if (!isZip || !hasManifest) throw new Error('This file is not a valid Android APK.');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  const sha256 = Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
  return { sha256, size: file.size };
}

export function checkImage(file: File, label: string) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`${label} must be a PNG, JPG or WebP image.`);
  if (file.size > MAX_IMAGE_BYTES) throw new Error(`${label} is larger than 3 MB.`);
}

const slugify = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const extOf = (file: File) => (file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg');

async function upload(path: string, file: Blob, contentType: string) {
  if (!supabase) throw new Error('The backend is not configured.');
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
}

async function removeFiles(paths: string[]) {
  if (!supabase || paths.length === 0) return;
  await supabase.storage.from(BUCKET).remove(paths);
}

export type ApkInput =
  | { mode: 'file'; file: File }
  | { mode: 'link'; url: string }
  | { mode: 'keep' }
  | { mode: 'none' };

export interface SaveAppInput {
  existing?: PaMsikaApp;
  name: string;
  tagline: string;
  category: string;
  description: string;
  version: string;
  whatsNew: string;
  featured: boolean;
  published: boolean;
  iconFile: File | null;
  keepScreenshotPaths: string[];
  newScreenshots: File[];
  apk: ApkInput;
}

export async function saveApp(i: SaveAppInput, onStage: (message: string) => void): Promise<void> {
  if (!supabase) throw new Error('The backend is not configured.');
  const slug = i.existing?.slug ?? slugify(i.name);
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) throw new Error('The app name needs at least 2 letters or numbers.');

  const stamp = Date.now().toString(36);
  const uploaded: string[] = []; // removed again if saving fails
  const replaced: string[] = []; // old files removed after saving succeeds
  let rowWritten = false;

  try {
    // ----- icon -----
    let iconPath = i.existing?.iconPath ?? null;
    if (i.iconFile) {
      checkImage(i.iconFile, 'The icon');
      onStage('Uploading icon...');
      const p = `${slug}/icon-${stamp}.${extOf(i.iconFile)}`;
      await upload(p, i.iconFile, i.iconFile.type);
      uploaded.push(p);
      if (iconPath) replaced.push(iconPath);
      iconPath = p;
    }

    // ----- screenshots -----
    const shots = [...i.keepScreenshotPaths];
    (i.existing?.screenshotPaths ?? []).filter((p) => !shots.includes(p)).forEach((p) => replaced.push(p));
    if (shots.length + i.newScreenshots.length > MAX_SCREENSHOTS) {
      throw new Error(`Use at most ${MAX_SCREENSHOTS} screenshots.`);
    }
    for (const [n, f] of i.newScreenshots.entries()) {
      checkImage(f, `Screenshot ${n + 1}`);
      onStage(`Uploading screenshot ${n + 1} of ${i.newScreenshots.length}...`);
      const p = `${slug}/shot-${stamp}-${n + 1}.${extOf(f)}`;
      await upload(p, f, f.type);
      uploaded.push(p);
      shots.push(p);
    }

    // ----- android download -----
    const old = i.existing?.downloads.find((d) => d.platform === 'Android');
    type DownloadValues = {
      kind: 'file' | 'link';
      file_path: string | null;
      url: string | null;
      size_bytes: number | null;
      sha256: string | null;
    };
    let download: DownloadValues | 'keep' | null = 'keep';

    if (i.apk.mode === 'file') {
      onStage('Checking APK...');
      const info = await inspectApk(i.apk.file);
      onStage('Uploading APK. Keep this tab open...');
      const p = `${slug}/${slug}-${stamp}.apk`;
      await upload(p, i.apk.file, 'application/vnd.android.package-archive');
      uploaded.push(p);
      download = { kind: 'file', file_path: p, url: null, size_bytes: info.size, sha256: info.sha256 };
    } else if (i.apk.mode === 'link') {
      let parsed: URL;
      try {
        parsed = new URL(i.apk.url.trim());
      } catch {
        throw new Error('The download link is not a valid address.');
      }
      if (parsed.protocol !== 'https:') throw new Error('The download link must start with https://');
      download = { kind: 'link', file_path: null, url: parsed.toString(), size_bytes: null, sha256: null };
    } else if (i.apk.mode === 'none') {
      download = null;
    }
    if (download !== 'keep' && old?.filePath) replaced.push(old.filePath);

    // ----- app row -----
    onStage('Saving...');
    const row = {
      name: i.name.trim(),
      tagline: i.tagline.trim(),
      category: i.category.trim(),
      description: i.description.trim(),
      version: i.version.trim() || null,
      whats_new: i.whatsNew.trim() || null,
      featured: i.featured,
      published: i.published,
      icon_path: iconPath,
      screenshot_paths: shots,
    };

    let appId = i.existing?.id ?? '';
    if (i.existing) {
      const { error } = await supabase.from('apps').update(row).eq('id', i.existing.id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase.from('apps').insert({ slug, ...row }).select('id').single();
      if (error) throw error;
      appId = (data as { id: string }).id;
    }
    rowWritten = true;

    // ----- download row -----
    if (download === null) {
      const { error } = await supabase.from('app_downloads').delete().eq('app_id', appId).eq('platform', 'Android');
      if (error) throw error;
    } else if (download !== 'keep') {
      const { error } = await supabase
        .from('app_downloads')
        .upsert({ app_id: appId, platform: 'Android', ...download }, { onConflict: 'app_id,platform' });
      if (error) throw error;
    }

    await removeFiles(replaced).catch(() => undefined);
  } catch (e) {
    if (!rowWritten) await removeFiles(uploaded).catch(() => undefined);
    const err = e as { code?: string; message?: string };
    if (err.code === '23505') throw new Error('An app with this name already exists.');
    if (err.code === '42501') throw new Error('You need to be signed in as admin with two-factor authentication.');
    throw new Error(err.message || 'Could not save the app.');
  }
}

export async function setPublished(id: string, published: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('apps').update({ published }).eq('id', id);
  if (error) throw new Error('Could not change visibility.');
}

export async function deleteApp(app: PaMsikaApp): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('apps').delete().eq('id', app.id);
  if (error) throw new Error('Could not delete the app.');
  const files = [
    ...(app.iconPath ? [app.iconPath] : []),
    ...app.screenshotPaths,
    ...app.downloads.flatMap((d) => (d.filePath ? [d.filePath] : [])),
  ];
  await removeFiles(files).catch(() => undefined);
}