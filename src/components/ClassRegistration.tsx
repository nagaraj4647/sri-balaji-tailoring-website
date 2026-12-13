'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  Phone,
  GraduationCap,
  Clock,
  IndianRupee,
  Copy,
  Check,
  Upload,
  X,
  Loader2,
  BadgeCheck,
  MessageCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import type { ClassConfig } from '@/lib/classConfig';

interface Props {
  initialConfig: ClassConfig | null;
}

const STEPS = [
  { id: 1, label: 'Details' },
  { id: 2, label: 'Payment' },
  { id: 3, label: 'Screenshot' },
];

export default function ClassRegistration({ initialConfig }: Props) {
  const [config, setConfig] = useState<ClassConfig | null>(initialConfig);
  const [configError, setConfigError] = useState('');

  const [step, setStep] = useState(1);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('');
  const [batch, setBatch] = useState('');
  const [notes, setNotes] = useState('');
  const [amount, setAmount] = useState('');
  const [upiRef, setUpiRef] = useState('');

  const [shot, setShot] = useState<string>('');
  const [shotBusy, setShotBusy] = useState(false);
  const [shotError, setShotError] = useState('');

  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ regId: string } | null>(null);

  useEffect(() => {
    if (config) return;
    fetch('/api/students')
      .then((r) => r.json())
      .then((data: ClassConfig) => {
        if (data && data.ok) setConfig(data);
        else setConfigError('Class details could not be loaded. Please ask at the shop.');
      })
      .catch(() => setConfigError('Class details could not be loaded. Please ask at the shop.'));
  }, [config]);

  const fee = (config?.fee || '').trim();
  const upiId = (config?.upiId || '').trim();

  const upiLink = useMemo(() => {
    if (!upiId) return '';
    const params = new URLSearchParams();
    params.set('pa', upiId);
    params.set('pn', config?.upiName || 'Sri Balaji Tailoring Centre');
    params.set('cu', 'INR');
    if (fee) params.set('am', fee);
    params.set('tn', `Class fee${name ? ' - ' + name : ''}`);
    return `upi://pay?${params.toString()}`;
  }, [upiId, fee, name, config?.upiName]);

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleShot = async (file: File | null) => {
    setShotError('');
    if (!file) {
      setShot('');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setShotError('Please choose a photo or a screenshot.');
      return;
    }
    setShotBusy(true);
    try {
      const dataUrl = await shrinkImage(file);
      setShot(dataUrl);
    } catch {
      setShotError('That image could not be read. Please try another one.');
    } finally {
      setShotBusy(false);
    }
  };

  const detailsValid = () => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (name.trim().length < 2) {
      setError('Please enter the student name.');
      return false;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10 digit phone number.');
      return false;
    }
    if (!course) {
      setError('Please choose a course.');
      return false;
    }
    if (!batch) {
      setError('Please choose a batch.');
      return false;
    }
    setError('');
    return true;
  };

  const goNext = () => {
    if (step === 1 && !detailsValid()) return;
    setError('');
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!detailsValid()) {
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: phone.replace(/\D/g, ''),
          course,
          batch,
          notes,
          amount,
          upiRef,
          screenshot: shot,
          screenshotType: 'image/jpeg',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed. Please try again.');
      setDone({ regId: data.regId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="rounded-3xl bg-ivory-50 border border-gold-500/40 shadow-maroon p-6 sm:p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full gold-gradient-bg text-maroon-950 flex items-center justify-center mx-auto shadow-gold">
            <BadgeCheck className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-maroon-900">Registration done</h2>
          <p className="text-sm text-maroon-800/80">
            Show this number to Sundari ma&apos;am at the class.
          </p>
          <div className="rounded-2xl bg-maroon-950 text-gold-400 py-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory-300">Your registration ID</p>
            <p className="text-3xl font-serif font-bold tracking-widest">{done.regId}</p>
          </div>
          <p className="text-xs text-maroon-800/70">
            {name.trim()} &middot; {course} &middot; {batch}
          </p>
          {config?.whatsapp ? (
            <a
              href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                `Class registration ${done.regId} - ${name.trim()}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-maroon-900 text-ivory-50 text-sm font-semibold hover:bg-maroon-800"
            >
              <MessageCircle className="w-4 h-4" />
              Message the shop on WhatsApp
            </a>
          ) : null}
          <div>
            <button
              type="button"
              onClick={() => {
                setDone(null);
                setStep(1);
                setName('');
                setPhone('');
                setNotes('');
                setAmount('');
                setUpiRef('');
                setShot('');
              }}
              className="text-xs text-maroon-700 underline"
            >
              Register another student
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:py-10">
      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 sm:gap-4 mb-6">
        {STEPS.map((s, i) => {
          const active = step === s.id;
          const doneStep = step > s.id;
          return (
            <React.Fragment key={s.id}>
              <div className="flex flex-col items-center gap-1 min-w-[64px]">
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                    active
                      ? 'gold-gradient-bg text-maroon-950 border-gold-500'
                      : doneStep
                        ? 'bg-maroon-900 text-gold-400 border-maroon-900'
                        : 'bg-white text-maroon-400 border-maroon-200'
                  }`}
                >
                  {doneStep ? <Check className="w-4 h-4" /> : s.id}
                </span>
                <span
                  className={`text-[10px] uppercase tracking-wider font-bold ${
                    active ? 'text-maroon-900' : 'text-maroon-700/50'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 ? (
                <span
                  className={`h-[2px] w-8 sm:w-14 mb-4 ${step > s.id ? 'bg-gold-500' : 'bg-maroon-200'}`}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      <form onSubmit={submit} className="space-y-5">
        {/* STEP 1: student details */}
        {step === 1 ? (
          <section className="rounded-3xl bg-ivory-50 border border-gold-500/40 shadow-maroon p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-serif font-bold text-maroon-900">Student details</h2>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Full name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name as in school record"
                className="w-full px-4 py-3 rounded-xl bg-white border border-maroon-200 text-sm text-maroon-950 outline-none focus:border-gold-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-700 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Phone number
              </span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="numeric"
                placeholder="10 digit mobile number"
                className="w-full px-4 py-3 rounded-xl bg-white border border-maroon-200 text-sm text-maroon-950 outline-none focus:border-gold-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-700 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" /> Course
              </span>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-maroon-200 text-sm text-maroon-950 outline-none focus:border-gold-500"
              >
                <option value="">Choose a course</option>
                {(config?.courses || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Batch
              </span>
              <select
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-maroon-200 text-sm text-maroon-950 outline-none focus:border-gold-500"
              >
                <option value="">Choose a batch</option>
                {(config?.batches || []).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-700">
                Anything the teacher should know (optional)
              </span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="New to stitching, needs a machine, etc."
                className="w-full px-4 py-3 rounded-xl bg-white border border-maroon-200 text-sm text-maroon-950 outline-none focus:border-gold-500"
              />
            </label>

            <button
              type="button"
              onClick={goNext}
              className="w-full py-4 rounded-2xl bg-maroon-900 text-gold-400 font-bold text-sm uppercase tracking-wider shadow-maroon hover:bg-maroon-800 flex items-center justify-center gap-2"
            >
              Next: class fee
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        ) : null}

        {/* STEP 2: payment */}
        {step === 2 ? (
          <section className="rounded-3xl bg-maroon-950 border border-gold-500/40 p-5 sm:p-6 space-y-4 text-ivory-100">
            <h2 className="text-lg font-serif font-bold text-gold-400">Class fee</h2>

            <div className="flex items-center justify-between rounded-2xl bg-maroon-900/70 border border-gold-500/20 px-4 py-3">
              <span className="text-xs uppercase tracking-wider text-ivory-300">Fee</span>
              <span className="text-xl font-serif font-bold text-gold-400 flex items-center">
                {fee ? (
                  <>
                    <IndianRupee className="w-4 h-4" />
                    {fee}
                  </>
                ) : (
                  <span className="text-sm font-sans font-semibold text-ivory-200">
                    Confirmed at the shop
                  </span>
                )}
              </span>
            </div>

            {upiId ? (
              <>
                <div className="rounded-2xl bg-maroon-900/70 border border-gold-500/20 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-ivory-400">UPI ID</p>
                    <p className="text-sm font-mono text-gold-300 truncate">{upiId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyUpi}
                    className="shrink-0 px-3 py-2 rounded-xl bg-gold-500 text-maroon-950 text-xs font-bold flex items-center gap-1.5"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <a
                  href={upiLink}
                  className="block text-center px-4 py-3.5 rounded-2xl gold-gradient-bg text-maroon-950 font-bold text-sm shadow-gold"
                >
                  Pay {fee ? `\u20b9${fee}` : 'the fee'} with any UPI app
                </a>
                <p className="text-[11px] text-ivory-400 text-center">
                  Opens GPay, PhonePe, Paytm or your bank app. After paying, take a screenshot for the
                  next step.
                </p>
              </>
            ) : (
              <div className="rounded-2xl bg-gold-500/10 border border-gold-500/40 px-4 py-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
                <p className="text-xs text-ivory-200">
                  UPI payment is not set up on this page yet. Please pay the fee at the shop counter,
                  then add the screenshot or reference on the next step.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-ivory-400">Amount paid</span>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  inputMode="numeric"
                  placeholder="Optional"
                  className="w-full px-3 py-2.5 rounded-xl bg-maroon-900 border border-gold-500/20 text-sm text-ivory-50 outline-none focus:border-gold-400"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-ivory-400">UPI reference</span>
                <input
                  value={upiRef}
                  onChange={(e) => setUpiRef(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2.5 rounded-xl bg-maroon-900 border border-gold-500/20 text-sm text-ivory-50 outline-none focus:border-gold-400"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={goBack}
                className="px-4 py-3.5 rounded-2xl bg-maroon-900 border border-gold-500/30 text-ivory-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex-1 py-3.5 rounded-2xl gold-gradient-bg text-maroon-950 font-bold text-xs uppercase tracking-wider shadow-gold flex items-center justify-center gap-2"
              >
                Next: screenshot
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        ) : null}

        {/* STEP 3: screenshot and finish */}
        {step === 3 ? (
          <section className="rounded-3xl bg-ivory-50 border border-gold-500/40 shadow-maroon p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-serif font-bold text-maroon-900">Payment screenshot</h2>

            {shot ? (
              <div className="flex items-center gap-3 rounded-2xl border border-maroon-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shot} alt="Payment screenshot" className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-maroon-900">Screenshot added</p>
                  <p className="text-[11px] text-maroon-700/70">
                    This goes to the shop with your registration.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShot('')}
                  className="p-2 rounded-xl bg-maroon-100 text-maroon-800"
                  aria-label="Remove screenshot"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gold-500/50 bg-white px-4 py-6 text-center cursor-pointer">
                {shotBusy ? (
                  <Loader2 className="w-6 h-6 text-gold-600 animate-spin" />
                ) : (
                  <Upload className="w-6 h-6 text-gold-600" />
                )}
                <span className="text-sm font-semibold text-maroon-900">
                  {shotBusy ? 'Preparing the image...' : 'Take or choose the payment screenshot'}
                </span>
                <span className="text-[11px] text-maroon-700/70">
                  Opens your camera or gallery. Optional, but it makes the shop&apos;s work easier.
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleShot(e.target.files?.[0] || null)}
                />
              </label>
            )}
            {shotError ? <p className="text-xs text-red-700">{shotError}</p> : null}

            <div className="rounded-2xl bg-white border border-maroon-200 px-4 py-3 text-[11px] text-maroon-800/80 space-y-1">
              <p><span className="font-bold">Name:</span> {name.trim() || '-'}</p>
              <p><span className="font-bold">Phone:</span> {phone || '-'}</p>
              <p><span className="font-bold">Course:</span> {course || '-'}</p>
              <p><span className="font-bold">Batch:</span> {batch || '-'}</p>
              <p>
                <span className="font-bold">Fee:</span> {fee ? `\u20b9${fee}` : 'at the shop'}
                {amount ? ` \u00b7 paid \u20b9${amount}` : ''}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={goBack}
                className="px-4 py-4 rounded-2xl bg-white border border-maroon-200 text-maroon-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-4 rounded-2xl bg-maroon-900 text-gold-400 font-bold text-sm uppercase tracking-wider shadow-maroon hover:bg-maroon-800 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                  </>
                ) : (
                  'Finish registration'
                )}
              </button>
            </div>
          </section>
        ) : null}

        {error ? (
          <div className="rounded-2xl bg-red-50 border border-red-300 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}
        {configError ? (
          <div className="rounded-2xl bg-red-50 border border-red-300 px-4 py-3 text-sm text-red-800">
            {configError}
          </div>
        ) : null}

        <p className="text-center text-[11px] text-maroon-800/60">
          Your details are seen only by Sri Balaji Tailoring Centre.
        </p>
      </form>
    </div>
  );
}

/** Shrinks a photo or screenshot so it can travel with the registration. */
async function shrinkImage(file: File): Promise<string> {
  const dataUrl = await readAsDataUrl(file);
  const img = await loadImage(dataUrl);
  const maxSide = 1100;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.72);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('read failed'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('load failed'));
    img.src = src;
  });
}
