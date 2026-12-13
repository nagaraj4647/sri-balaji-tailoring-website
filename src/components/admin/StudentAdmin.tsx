'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  RefreshCw,
  Download,
  ExternalLink,
  ImageIcon,
  KeyRound,
  Loader2,
  CheckCircle2,
  Clock,
  X,
  IndianRupee,
  Settings2,
  Save,
} from 'lucide-react';
import type { ClassConfig, StudentList, StudentRecord } from '@/lib/classConfig';

const KEY_STORAGE = 'sbtc-class-admin-key';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
  Paid: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
  Joined: 'bg-sky-500/15 text-sky-300 border-sky-400/40',
  Cancelled: 'bg-red-500/15 text-red-300 border-red-400/40',
};

export default function StudentAdmin() {
  const [key, setKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [ready, setReady] = useState(false);

  const [data, setData] = useState<StudentList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shotId, setShotId] = useState('');
  const [busyId, setBusyId] = useState('');

  // class settings (fee + UPI ID) kept in the sheet's Config tab
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feeInput, setFeeInput] = useState('');
  const [upiInput, setUpiInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY_STORAGE) || '';
      if (saved) {
        setKey(saved);
        setKeyInput(saved);
      }
    } catch {
      // storage can be blocked; the passcode is then asked on every visit
    }
    setReady(true);
  }, []);

  const load = useCallback(
    async (withKey: string) => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/students?key=${encodeURIComponent(withKey)}`, {
          cache: 'no-store',
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Could not load the student list.');
        setData(body as StudentList);
      } catch (err: any) {
        setData(null);
        setError(err?.message || 'Could not load the student list.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (key) void load(key);
  }, [key, load]);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/students', { cache: 'no-store' });
      const cfg = (await res.json()) as ClassConfig;
      if (cfg && cfg.ok) {
        setFeeInput(cfg.fee || '');
        setUpiInput(cfg.upiId || '');
      }
    } catch {
      // the settings card simply stays empty; the list still works
    }
  }, []);

  useEffect(() => {
    if (key) void loadSettings();
  }, [key, loadSettings]);

  const saveSettings = async () => {
    setSavingSettings(true);
    setSettingsMsg('');
    setSettingsError('');
    try {
      const res = await fetch('/api/students/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          values: { CLASS_FEE: feeInput.trim(), UPI_ID: upiInput.trim() },
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not save the class settings.');
      const cfg = body.config as ClassConfig | undefined;
      if (cfg) {
        setFeeInput(cfg.fee || '');
        setUpiInput(cfg.upiId || '');
      }
      setSettingsMsg('Saved. The class page now shows this.');
    } catch (err: any) {
      setSettingsError(err?.message || 'Could not save the class settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const unlock = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = keyInput.trim();
    if (!clean) return;
    try {
      sessionStorage.setItem(KEY_STORAGE, clean);
    } catch {
      // ignore
    }
    setKey(clean);
  };

  const changeStatus = async (student: StudentRecord, status: string) => {
    setBusyId(student.regId);
    setError('');
    try {
      const res = await fetch('/api/students/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, regId: student.regId, status }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not update.');
      await load(key);
    } catch (err: any) {
      setError(err?.message || 'Could not update.');
    } finally {
      setBusyId('');
    }
  };

  if (!ready) return null;

  if (!key) {
    return (
      <div className="max-w-md mx-auto p-6 rounded-3xl bg-stone-950 border border-stone-800 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gold-500 text-maroon-950 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-gold-400">Student list</h3>
            <p className="text-[11px] text-stone-400">Enter the class passcode to open it.</p>
          </div>
        </div>
        <form onSubmit={unlock} className="space-y-3">
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Passcode"
            className="w-full px-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-sm text-ivory-50 outline-none focus:border-gold-500"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gold-500 text-maroon-950 font-bold text-xs uppercase tracking-wider"
          >
            Open student list
          </button>
        </form>
        <p className="text-[11px] text-stone-500">
          The passcode is kept in the Config tab of the class sheet (row ADMIN_KEY).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gold-500 text-maroon-950 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-gold-400">Class students</h3>
            <p className="text-[11px] text-stone-400">
              {data ? `${data.count} registration${data.count === 1 ? '' : 's'}` : 'Loading...'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => void load(key)}
            className="px-3 py-2 rounded-xl bg-stone-800 text-stone-200 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href={`/api/students/export?key=${encodeURIComponent(key)}`}
            className="px-3 py-2 rounded-xl bg-gold-500 text-maroon-950 text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Excel
          </a>
          {data?.sheetUrl ? (
            <a
              href={data.sheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-stone-800 text-gold-300 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-700"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Sheet
            </a>
          ) : null}
        </div>
      </div>

      {data ? (
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <div className="rounded-2xl bg-stone-950 border border-stone-800 px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-stone-500">Students</p>
            <p className="text-xl font-serif font-bold text-gold-400">{data.count}</p>
          </div>
          <div className="rounded-2xl bg-stone-950 border border-stone-800 px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-stone-500">Amount recorded</p>
            <p className="text-xl font-serif font-bold text-gold-400 flex items-center">
              <IndianRupee className="w-4 h-4" />
              {data.collected}
            </p>
          </div>
        </div>
      ) : null}

      {/* Class settings: what the /classes page shows */}
      <div className="rounded-3xl bg-stone-950 border border-stone-800 p-4 space-y-3">
        <button
          onClick={() => setSettingsOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2 text-sm font-serif font-bold text-gold-400">
            <Settings2 className="w-4 h-4" />
            Class fee and UPI ID
          </span>
          <span className="text-[11px] text-stone-400">
            {feeInput ? `\u20b9${feeInput}` : 'fee not set'} &middot; {upiInput || 'UPI not set'}
            {' '}
            {settingsOpen ? '\u25b2' : '\u25bc'}
          </span>
        </button>

        {settingsOpen ? (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-stone-400">Class fee (Rs)</span>
                <input
                  value={feeInput}
                  onChange={(e) => setFeeInput(e.target.value)}
                  inputMode="numeric"
                  placeholder="1000"
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm text-ivory-50 outline-none focus:border-gold-500"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-stone-400">UPI ID</span>
                <input
                  value={upiInput}
                  onChange={(e) => setUpiInput(e.target.value)}
                  placeholder="name@okhdfcbank"
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm text-ivory-50 outline-none focus:border-gold-500"
                />
              </label>
            </div>
            <p className="text-[11px] text-stone-500">
              Leave the UPI ID empty until the shop has one. A phone number is not a UPI ID - paying to a
              guessed one can send money to a stranger.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => void saveSettings()}
                disabled={savingSettings}
                className="px-4 py-2 rounded-xl bg-gold-500 text-maroon-950 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
              >
                {savingSettings ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Save
              </button>
              {settingsMsg ? <span className="text-[11px] text-emerald-400">{settingsMsg}</span> : null}
              {settingsError ? <span className="text-[11px] text-red-400">{settingsError}</span> : null}
            </div>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-2xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {loading && !data ? (
        <div className="flex items-center gap-2 text-sm text-stone-400">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading students...
        </div>
      ) : null}

      {data && data.students.length === 0 ? (
        <div className="rounded-3xl bg-stone-950 border border-stone-800 px-5 py-8 text-center space-y-2">
          <p className="text-sm text-stone-300">No students yet.</p>
          <p className="text-[11px] text-stone-500">
            Every registration from the class QR code appears here.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data?.students.map((s) => (
          <div key={s.regId} className="rounded-3xl bg-stone-950 border border-stone-800 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-serif font-bold text-gold-400 truncate">{s.name}</p>
                <p className="text-[11px] text-stone-400">
                  {s.regId} &middot; {s.when}
                </p>
              </div>
              <span
                className={`shrink-0 px-2 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${
                  STATUS_STYLES[s.status] || 'bg-stone-800 text-stone-300 border-stone-700'
                }`}
              >
                {s.status || 'Pending'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-300">
              <p><span className="text-stone-500">Phone:</span> {s.phone}</p>
              <p><span className="text-stone-500">Batch:</span> {s.batch}</p>
              <p className="col-span-2"><span className="text-stone-500">Course:</span> {s.course}</p>
              <p><span className="text-stone-500">Amount:</span> {s.amount ? `\u20b9${s.amount}` : '-'}</p>
              <p><span className="text-stone-500">UPI ref:</span> {s.upiRef || '-'}</p>
              {s.notes ? (
                <p className="col-span-2"><span className="text-stone-500">Note:</span> {s.notes}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-800">
              {s.fileId ? (
                <button
                  onClick={() => setShotId(s.fileId)}
                  className="px-3 py-1.5 rounded-lg bg-stone-800 text-gold-300 text-[11px] font-bold flex items-center gap-1.5 hover:bg-stone-700"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Screenshot
                </button>
              ) : (
                <span className="text-[11px] text-stone-600">No screenshot</span>
              )}

              <button
                disabled={busyId === s.regId || s.status === 'Paid'}
                onClick={() => void changeStatus(s, 'Paid')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Paid
              </button>
              <button
                disabled={busyId === s.regId || s.status === 'Joined'}
                onClick={() => void changeStatus(s, 'Joined')}
                className="px-3 py-1.5 rounded-lg bg-sky-600/20 text-sky-300 text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <Clock className="w-3.5 h-3.5" />
                Joined
              </button>
              <button
                disabled={busyId === s.regId}
                onClick={() => void changeStatus(s, 'Pending')}
                className="px-3 py-1.5 rounded-lg bg-stone-800 text-stone-300 text-[11px] font-bold disabled:opacity-40"
              >
                Pending
              </button>
            </div>
          </div>
        ))}
      </div>

      {shotId ? (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-gold-500/40 rounded-3xl p-3 max-w-lg w-full space-y-2">
            <div className="flex justify-end">
              <button
                onClick={() => setShotId('')}
                className="p-2 rounded-xl bg-stone-800 text-stone-300"
                aria-label="Close screenshot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/students/shot?id=${encodeURIComponent(shotId)}&key=${encodeURIComponent(key)}`}
              alt="Payment screenshot"
              className="w-full rounded-2xl"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
