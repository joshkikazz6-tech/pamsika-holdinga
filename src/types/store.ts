export type AppPlatform = 'Android' | 'iOS' | 'Web' | 'Windows' | 'macOS' | 'Linux';

export interface AppDownload {
  id: string;
  platform: AppPlatform;
  /** 'file' = uploaded to our storage, 'link' = an external https address. */
  kind: 'file' | 'link';
  /** Ready-to-use address (for files this is the public storage URL). */
  url: string;
  filePath?: string;
  sizeBytes?: number;
  sha256?: string;
}

export interface PaMsikaApp {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  developer: string;
  description: string;
  iconPath?: string;
  iconUrl?: string;
  screenshotPaths: string[];
  screenshots: string[];
  version?: string;
  whatsNew?: string;
  featured: boolean;
  /** Drafts are only visible to admins. */
  published: boolean;
  updatedAt: string;
  downloads: AppDownload[];
}