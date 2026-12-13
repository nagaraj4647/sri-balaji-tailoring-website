import { NextRequest, NextResponse } from 'next/server';
import { callClassBackend } from '@/lib/classConfig';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ action: string }> };

/**
 * GET  /api/students/shot?id=FILE_ID&key=PASSCODE  -> the payment screenshot
 * GET  /api/students/export?key=PASSCODE           -> all students as an .xlsx file
 * POST /api/students/status                        -> change one student's status
 */
export async function GET(req: NextRequest, ctx: Ctx) {
  const { action } = await ctx.params;
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key') || '';

  try {
    if (action === 'shot') {
      const id = searchParams.get('id') || '';
      if (!id || !key) {
        return NextResponse.json({ error: 'Missing screenshot or passcode.' }, { status: 400 });
      }
      const shot = await callClassBackend<{
        ok: boolean;
        mimeType?: string;
        data?: string;
        error?: string;
      }>({ action: 'shot', key, fileId: id });

      if (!shot.ok || !shot.data) {
        return NextResponse.json({ error: shot.error || 'Screenshot not found.' }, { status: 404 });
      }
      return new NextResponse(Buffer.from(shot.data, 'base64'), {
        headers: {
          'Content-Type': shot.mimeType || 'image/jpeg',
          'Cache-Control': 'private, max-age=120',
        },
      });
    }

    if (action === 'export') {
      if (!key) {
        return NextResponse.json({ error: 'Passcode required.' }, { status: 401 });
      }
      const book = await callClassBackend<{
        ok: boolean;
        filename?: string;
        data?: string;
        error?: string;
      }>({ action: 'xlsx', key });

      if (!book.ok || !book.data) {
        return NextResponse.json({ error: book.error || 'Export failed.' }, { status: 502 });
      }
      return new NextResponse(Buffer.from(book.data, 'base64'), {
        headers: {
          'Content-Type':
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${book.filename || 'class-students.xlsx'}"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 404 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Could not reach the class registration service.' },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { action } = await ctx.params;

  // POST /api/students/config -> save the class fee / UPI ID into the sheet
  if (action === 'config') {
    try {
      const body = await req.json();
      const key = String(body.key || '');
      const values = body.values && typeof body.values === 'object' ? body.values : null;
      if (!key || !values) {
        return NextResponse.json({ error: 'Passcode and values are required.' }, { status: 400 });
      }
      const result = await callClassBackend<{
        ok: boolean;
        error?: string;
        changed?: string[];
        config?: unknown;
      }>({ action: 'saveConfig', key, values });

      if (!result.ok) {
        return NextResponse.json({ error: result.error || 'Could not save.' }, { status: 400 });
      }
      return NextResponse.json({ success: true, changed: result.changed || [], config: result.config });
    } catch (error: any) {
      return NextResponse.json(
        { error: error?.message || 'Could not reach the class registration service.' },
        { status: 502 }
      );
    }
  }

  if (action !== 'status') {
    return NextResponse.json({ error: 'Unknown action.' }, { status: 404 });
  }
  try {
    const body = await req.json();
    const key = String(body.key || '');
    const regId = String(body.regId || '');
    const status = String(body.status || '');

    if (!key || !regId || !status) {
      return NextResponse.json({ error: 'Passcode, registration and status are required.' }, { status: 400 });
    }

    const result = await callClassBackend<{ ok: boolean; error?: string }>({
      action: 'status',
      key,
      regId,
      status,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Could not update.' }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Could not reach the class registration service.' },
      { status: 502 }
    );
  }
}
