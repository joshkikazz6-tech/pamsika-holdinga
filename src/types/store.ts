export type AppPlatform = 'Android' | 'iOS' | 'Web' | 'Windows' | 'macOS' | 'Linux';

export interface AppDownload {
  platform: AppPlatform;
  /** Real link: Google Play, App Store, APK file, installer, or the web app address. */
  url: string;
  /** Optional button text, e.g. "Get it on Google Play". Defaults to the platform name. */
  label?: string;
}

export interface PaMsikaApp {
  id: string;
  name: string;
  tagline: string;
  category: string;
  developer: string;
  description: string;
  /** Square icon, e.g. /assets/apps/my-app/icon.png (put files in public/assets/apps/). */
  iconUrl?: string;
  /** Screenshot images, e.g. /assets/apps/my-app/shot-1.png */
  screenshots?: string[];
  version?: string;
  size?: string;
  updatedAt?: string;
  whatsNew?: string;
  /** Shows this app in the banner at the top of the store. */
  featured?: boolean;
  downloads: AppDownload[];
}

/*
 * The store is empty on purpose. Add real apps here and they appear automatically:
 *
 * {
 *   id: 'msika-wa-nchito',
 *   name: 'Msika Wa Ntchito',
 *   tagline: 'Jobs, internships and scholarships',
 *   category: 'Careers',
 *   developer: 'Pa_mSiKa Holdings Ltd.',
 *   description: 'What the app does, in your own words.',
 *   iconUrl: '/assets/apps/msika-wa-nchito/icon.png',
 *   version: '1.0.0',
 *   downloads: [{ platform: 'Android', url: 'https://...' }],
 * },
 */
export const PAMSIKA_APPS: PaMsikaApp[] = [];
