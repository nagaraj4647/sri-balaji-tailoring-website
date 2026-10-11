import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bridal Blouse Stitching Near Me | Sri Balaji Tailoring',
  description: 'Ladies blouse stitching, custom blouse designs and bridal Aari & Zardosi embroidery in Nenmeli, Sriperumbudur. Book an appointment with Sri Balaji Tailoring Centre.',
  alternates: {
    canonical: 'https://sri-balaji-tailoring-website-five.vercel.app/',
  },
  openGraph: {
    title: 'Bridal Blouse Stitching Near Me | Sri Balaji Tailoring',
    description: 'Ladies blouse stitching, custom blouse designs and bridal Aari & Zardosi embroidery in Nenmeli, Sriperumbudur. Book an appointment with Sri Balaji Tailoring Centre.',
    url: 'https://sri-balaji-tailoring-website-five.vercel.app/',
  }
};

import React from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';

const tailoringFaqs = [
  { question: 'Where is Sri Balaji Tailoring Centre?', answer: 'Sri Balaji Tailoring Centre is in Nenmeli, Sriperumbudur, Tamil Nadu. See the contact page for directions and shop details.' },
  { question: 'What ladies tailoring services are available?', answer: 'Services include blouse stitching, custom blouse designs, bridal Aari and Zardosi embroidery, and other ladies tailoring work.' },
  { question: 'How can I book a tailoring appointment?', answer: 'Use the online appointment portal to choose a service, date and available time, then enter your details and confirm your appointment.' },
  { question: 'Can I discuss a blouse design before stitching?', answer: 'Yes. The appointment portal offers Blouse Design Consultation for neck designs, borders, sleeves and back patterns.' },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': 'https://sri-balaji-tailoring-website-five.vercel.app/#tailoring-faq',
  mainEntity: tailoringFaqs.map(({ question, answer }) => ({
    '@type': 'Question', name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export default function Home() {
  return (
    <main className="min-h-screen bg-ivory-100 flex flex-col relative pb-16 md:pb-0">

      {/* Header */}
      <Header />

      {/* Hero */}
      <Hero />

      {/* SEO Content Section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 gap-8 text-stone-700 font-sans border-t border-gold-500/20">
        
        <div className="space-y-3">
          <h2 className="text-xl font-serif font-bold text-maroon-950">Our Bridal Blouse Stitching Services</h2>
          <p className="text-sm leading-relaxed">
            Looking for bridal blouse stitching near you in Nenmeli or Sriperumbudur? Book an appointment for a custom fitting. 
            We specialize in custom blouse stitching, ensuring a perfect fit and elegant design tailored to your unique style. 
            Our bridal blouse stitching services are designed to make your special day unforgettable.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-serif font-bold text-maroon-950">Aari & Zardosi Hand Embroidery Work</h2>
          <p className="text-sm leading-relaxed">
            Elevate your wedding attire with our exquisite Aari embroidery and Zardosi embroidery. 
            Every intricate detail is crafted by hand, bringing timeless beauty and heavy embellishments to your bridal blouses.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-serif font-bold text-maroon-950">Why Brides in Sriperumbudur Choose Sri Balaji</h2>
          <p className="text-sm leading-relaxed">
            As a leading tailoring centre, Sri Balaji Tailoring Centre is trusted by clients across the region. 
            Our expertise in bridal blouse stitching in Sriperumbudur ensures top-tier quality, on-time delivery, and master craftsmanship.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-serif font-bold text-maroon-950">How to Book Your Bridal Blouse Appointment</h2>
          <p className="text-sm leading-relaxed">
            Ready to design your dream blouse? Experience the finest bridal blouse stitching in Nenmeli. 
            Contact us today to schedule your personalized consultation and fitting with Master Tailor J. Sundari.
          </p>
        </div>

      </section>

      <section id="tailoring-faq" aria-labelledby="tailoring-faq-title" className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-16 border-t border-gold-500/20">
        <h2 id="tailoring-faq-title" className="text-2xl sm:text-3xl font-serif font-bold text-maroon-950 mb-8">Tailoring questions, answered</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tailoringFaqs.map(({ question, answer }) => (
            <article key={question} className="rounded-2xl border border-gold-500/20 bg-white/70 p-6">
              <h3 className="text-lg font-serif font-bold text-maroon-950 mb-3">{question}</h3>
              <p className="text-sm leading-relaxed text-stone-700">{answer}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-6 text-sm font-semibold text-maroon-950">
          <a href="/contact" className="underline underline-offset-4">Shop details &amp; directions</a>
          <a href="https://sri-balaji-tailoring-booking.vercel.app/" className="underline underline-offset-4">Book an appointment</a>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }} />
      </section>

      {/* Footer */}
      <Footer />

      {/* Mobile Fixed App Bottom Navigation Bar */}
      <MobileBottomNav />

    </main>
  );
}
