import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { list, put } from '@vercel/blob';
import { INITIAL_GALLERY, INITIAL_REVIEWS, INITIAL_SERVICES } from './seed';
import type { GalleryItem, Review, ServiceItem } from './types';


/**
 * Site content lives in one JSON file in Vercel Blob storage, so a change made
 * in the admin panel is seen by every visitor, not just the browser that made it.
 *
 * The blob is written without a random suffix, so the pathname stays stable and
 * the newest version is always found by the same key.
 */
export interface SiteContent {
  services: ServiceItem[];
  gallery: GalleryItem[];
  reviews: Review[];
  updatedAt?: string;
}

export const CONTENT_PATH = 'content/site.json';

export const DEFAULT_CONTENT: SiteContent = {
  services: INITIAL_SERVICES,
  gallery: INITIAL_GALLERY,
  reviews: INITIAL_REVIEWS,
};

export async function readContent(): Promise<{ content: SiteContent; source: 'blob' | 'default' }> {
  try {
    const { blobs } = await list({ prefix: CONTENT_PATH, limit: 1 });
    if (!blobs.length) {
      return { content: DEFAULT_CONTENT, source: 'default' };
    }
    const res = await fetch(blobs[0].url, { cache: 'no-store' });
    if (!res.ok) {
      return { content: DEFAULT_CONTENT, source: 'default' };
    }
    const saved = (await res.json()) as Partial<SiteContent>;
    return {
      content: {
        services: Array.isArray(saved.services) ? saved.services : DEFAULT_CONTENT.services,
        gallery: Array.isArray(saved.gallery) ? saved.gallery : DEFAULT_CONTENT.gallery,
        reviews: Array.isArray(saved.reviews) ? saved.reviews : DEFAULT_CONTENT.reviews,
        updatedAt: saved.updatedAt,
      },
      source: 'blob',
    };
  } catch (error) {
    console.error('Could not read site content, using the defaults.', error);
    return { content: DEFAULT_CONTENT, source: 'default' };
  }
}

export async function writeContent(patch: Partial<SiteContent>): Promise<SiteContent> {
  const { content } = await readContent();
  const next: SiteContent = {
    services: Array.isArray(patch.services) ? patch.services : content.services,
    gallery: Array.isArray(patch.gallery) ? patch.gallery : content.gallery,
    reviews: Array.isArray(patch.reviews) ? patch.reviews : content.reviews,
    updatedAt: new Date().toISOString(),
  };

  await put(CONTENT_PATH, JSON.stringify(next), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });

  return next;
}


/**
 * Admin sign-in for the website content panel.
 *
 * The passcode comes from the ADMIN_PASSCODE environment variable on Vercel.
 * When it is not set we keep the passcode the shop already uses, so the panel
 * keeps working exactly as before.
 */
export const ADMIN_COOKIE = 'sbt_admin';

export function adminPasscode(): string {
  return process.env.ADMIN_PASSCODE || 'sundari';
}

export function sessionToken(): string {
  return crypto.createHmac('sha256', adminPasscode()).update('sri-balaji-admin-v1').digest('hex');
}

/** True when the request carries a valid admin session cookie. */
export async function isAdminRequest(): Promise<boolean> {
  const jar = await cookies();
  const value = jar.get(ADMIN_COOKIE)?.value;
  return Boolean(value) && value === sessionToken();
}
