import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { isAdminRequest, readContent, writeContent } from '@/lib/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** GET /api/content -> the services, gallery and reviews shown on the website */
export async function GET() {
  const { content, source } = await readContent();
  return NextResponse.json(
    { ...content, source },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

/**
 * POST /api/content
 *   JSON body  -> save the services / gallery / reviews lists
 *   form data  -> upload one service photo and return its public URL
 */
export async function POST(req: NextRequest) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Please sign in to the admin panel again.' }, { status: 401 });
  }

  const contentType = req.headers.get('content-type') || '';

  try {
    if (contentType.includes('multipart/form-data')) {
      return await handleUpload(req);
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Nothing to save.' }, { status: 400 });
    }

    const saved = await writeContent(body);
    return NextResponse.json({ ...saved, source: 'blob' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function handleUpload(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No photo was received.' }, { status: 400 });
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Please choose a JPG, PNG or WEBP photo.' }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: 'That photo is larger than 5MB.' }, { status: 413 });
  }

  const extension = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const pathname = `images/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

  const blob = await put(pathname, file, {
    access: 'public',
    contentType: file.type,
    addRandomSuffix: false,
  });

  return NextResponse.json({ url: blob.url });
}
