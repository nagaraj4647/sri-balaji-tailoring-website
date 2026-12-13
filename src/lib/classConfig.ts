/**
 * Class registration settings and shared types.
 *
 * The class registrations are stored by a small Google Apps Script web app
 * (deployed from the shop's own Google account) into a Google Sheet and a
 * Drive folder. The web app URL below is not a secret - it only accepts a
 * registration or an admin passcode.
 *
 * Fee, UPI ID, course list and the admin passcode are NOT set here. They live
 * in the Config tab of the "Sri Balaji Class Registrations" sheet, so they can
 * be changed without touching this code.
 */
export const CLASS_BACKEND_URL =
  'https://script.google.com/macros/s/AKfycbzbHzYgwDHj2f5qkeN1Ud1FtEbQOmZUntBvdfXlW16Qo3sPxT8TZc39_6I19MASb7qT/exec';

export interface ClassConfig {
  ok: boolean;
  upiId: string;
  upiName: string;
  fee: string;
  courses: string[];
  batches: string[];
  whatsapp: string;
  sheetUrl: string;
  adminKeySet: boolean;
}

export interface StudentRecord {
  regId: string;
  when: string;
  name: string;
  phone: string;
  course: string;
  batch: string;
  fee: string;
  amount: string;
  upiRef: string;
  status: string;
  fileId: string;
  notes: string;
}

export interface StudentList {
  ok: boolean;
  count: number;
  collected: number;
  sheetUrl: string;
  students: StudentRecord[];
  error?: string;
}

/** Calls the Apps Script web app from the server. Never call this from a browser. */
export async function callClassBackend<T>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(CLASS_BACKEND_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error('The class registration service did not answer correctly.');
  }
}
