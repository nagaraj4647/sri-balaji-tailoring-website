import { NextRequest, NextResponse } from 'next/server';
import { callClassBackend, type ClassConfig, type StudentList } from '@/lib/classConfig';

export const dynamic = 'force-dynamic';

/** GET /api/students            -> class settings (fee, UPI ID, courses, batches)
 *  GET /api/students?key=XXXX   -> the student list for the admin page */
export async function GET(req: NextRequest) {
  const key = new URL(req.url).searchParams.get('key');
  try {
    if (!key) {
      const config = await callClassBackend<ClassConfig>({ action: 'config' });
      return NextResponse.json(config);
    }
    const list = await callClassBackend<StudentList>({ action: 'list', key });
    if (!list.ok) {
      return NextResponse.json({ error: list.error || 'Wrong passcode.' }, { status: 401 });
    }
    return NextResponse.json(list);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Could not reach the class registration service.' },
      { status: 502 }
    );
  }
}

/** POST /api/students -> a new class registration */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').replace(/\D/g, '');
    const course = String(body.course || '').trim();
    const batch = String(body.batch || '').trim();
    const amount = String(body.amount || '').replace(/[^0-9.]/g, '').slice(0, 10);
    const upiRef = String(body.upiRef || '').trim().slice(0, 60);
    const notes = String(body.notes || '').trim().slice(0, 300);
    const screenshot = typeof body.screenshot === 'string' ? body.screenshot : '';
    const screenshotType = String(body.screenshotType || 'image/jpeg');

    if (name.length < 2) {
      return NextResponse.json({ error: 'Please enter the student name.' }, { status: 400 });
    }
    if (phone.length < 10) {
      return NextResponse.json({ error: 'Please enter a valid 10 digit phone number.' }, { status: 400 });
    }
    if (!course || !batch) {
      return NextResponse.json({ error: 'Please choose a course and a batch.' }, { status: 400 });
    }
    if (screenshot.length > 1_600_000) {
      return NextResponse.json({ error: 'That screenshot is too large. Please take it again.' }, { status: 413 });
    }

    const result = await callClassBackend<{ ok: boolean; regId?: string; error?: string }>({
      action: 'register',
      name,
      phone,
      course,
      batch,
      amount,
      upiRef,
      notes,
      screenshot,
      screenshotType,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error || 'Registration failed.' }, { status: 400 });
    }

    return NextResponse.json({ success: true, regId: result.regId }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
