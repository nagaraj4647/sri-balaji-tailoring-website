'use client';

import { INITIAL_GALLERY, INITIAL_REVIEWS, INITIAL_SERVICES } from './seed';
import type { GalleryItem, Review, ServiceItem } from './types';

export interface SiteContent {
  services: ServiceItem[];
  gallery: GalleryItem[];
  reviews: Review[];
  updatedAt?: string;
  source?: 'blob' | 'default';
}

export const DEFAULT_CONTENT: SiteContent = {
  services: INITIAL_SERVICES,
  gallery: INITIAL_GALLERY,
  reviews: INITIAL_REVIEWS,
};

/**
 * Reads the live site content. When nothing has been saved yet (or the request
 * fails) the built-in content is used, so the public pages always render.
 */
export async function fetchContent(): Promise<SiteContent> {
  try {
    const res = await fetch('/api/content', { cache: 'no-store' });
    if (!res.ok) return DEFAULT_CONTENT;
    const data = (await res.json()) as Partial<SiteContent>;
    const saved = data.source === 'blob';
    return {
      services: Array.isArray(data.services) && (saved || data.services.length) ? data.services : DEFAULT_CONTENT.services,
      gallery: Array.isArray(data.gallery) && (saved || data.gallery.length) ? data.gallery : DEFAULT_CONTENT.gallery,
      reviews: Array.isArray(data.reviews) && (saved || data.reviews.length) ? data.reviews : DEFAULT_CONTENT.reviews,
      updatedAt: data.updatedAt,
      source: data.source,
    };
  } catch {
    return DEFAULT_CONTENT;
  }
}

/** Saves one or more lists. Only the admin session cookie can do this. */
export async function saveContent(patch: Partial<SiteContent>): Promise<SiteContent> {
  const res = await fetch('/api/content', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string })?.error || 'Could not save your changes.');
  }
  return data as SiteContent;
}

export async function isAdmin(): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/session', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { authenticated?: boolean };
    return Boolean(data.authenticated);
  } catch {
    return false;
  }
}

export async function login(passcode: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (res.ok) return { ok: true };
  const data = await res.json().catch(() => ({}));
  return { ok: false, error: (data as { error?: string })?.error || 'Invalid admin passcode.' };
}

export async function logout(): Promise<void> {
  await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
}

/** Uploads a photo and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/content', { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !(data as { url?: string })?.url) {
    throw new Error((data as { error?: string })?.error || 'Could not upload that photo.');
  }
  return (data as { url: string }).url;
}
