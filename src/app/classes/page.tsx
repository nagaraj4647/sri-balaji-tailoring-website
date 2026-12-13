import type { Metadata } from 'next';
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';
import ClassRegistration from '@/components/ClassRegistration';

export const metadata: Metadata = {
  title: 'Tailoring Classes Registration | Sri Balaji Tailoring Centre',
  description:
    'Join the tailoring and embroidery classes at Sri Balaji Tailoring Centre, Nenmeli. Register online, pay the class fee by UPI and your seat is noted with the teacher.',
  alternates: {
    canonical: 'https://sri-balaji-tailoring-website-five.vercel.app/classes',
  },
  openGraph: {
    title: 'Tailoring Classes Registration | Sri Balaji Tailoring Centre',
    description:
      'Register for the tailoring, embroidery and blouse design classes in Nenmeli, Sriperumbudur. Pay the fee by UPI and keep your registration ID.',
    url: 'https://sri-balaji-tailoring-website-five.vercel.app/classes',
  },
};

export default function ClassesPage() {
  return (
    <main className="min-h-screen bg-ivory-100 flex flex-col relative pb-16 md:pb-0">
      <Header />
      <h1 className="sr-only">Tailoring class registration</h1>

      <section className="maroon-gradient-bg text-ivory-50 px-4 pt-8 pb-10">
        <div className="max-w-xl mx-auto text-center space-y-3">
          <p className="text-[11px] uppercase tracking-[0.25em] text-gold-400 font-semibold">
            Sri Balaji Tailoring Centre
          </p>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold">
            Class registration
          </h2>
          <p className="text-sm text-ivory-200/90">
            Fill this once and your name is with the teacher. No notebook, no waiting at the counter.
          </p>
          <p className="text-[11px] text-ivory-300/70">
            Nenmeli, Sriperumbudur &middot; Sundari ma&apos;am
          </p>
        </div>
      </section>

      <div className="-mt-6">
        <ClassRegistration initialConfig={null} />
      </div>

      <Footer />
      <MobileBottomNav />
    </main>
  );
}
