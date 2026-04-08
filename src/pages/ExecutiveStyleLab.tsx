/**
 * Executive Style Lab — /u/executivestylelab
 * 
 * Standalone branded page for JanaLee Gondran's Executive Style Lab business.
 * Design inspired by Minero editorial aesthetic: serif italics, warm neutrals,
 * generous whitespace, premium feel.
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChevronDown, ArrowRight, Send } from 'lucide-react';
import heroImage from '@/assets/executive-style-hero.jpg';
import janaleePhoto from '@/assets/esl-janalee.jpg';
import OneSignal from '@/components/layout/OneSignal';
import { Link } from 'react-router-dom';

/* ── Load premium agency fonts ──────────────── */
const FONT_LINK_ID = 'esl-fonts';
function loadFonts() {
  if (!document.getElementById(FONT_LINK_ID)) {
    const link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Outfit:wght@100;200;300;400;500;600;700&display=swap";
    document.head.appendChild(link);
  }
}

/* ── palette tokens (warm editorial) ────────────────── */
const C = {
  bg: '#FAF6F1',
  bgAlt: '#F3EDE5',
  text: '#2D2A26',
  textMuted: '#7A7268',
  accent: '#8B6F5C',
  accentLight: '#C4A882',
  heading: '#3D3530',
  white: '#FFFFFF',
  dark: '#1E1C19',
};

const sectionFade = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7 },
};

const services = [
  { icon: '✦', title: 'Style Discovery', description: 'A full assessment of your personal brand, color analysis, and wardrobe audit. We find your signature look — the one that makes getting dressed effortless and powerful.' },
  { icon: '◈', title: 'Wardrobe Curation', description: "We go into your closet and transform it. Pieces you forgot about become new outfits. What doesn't serve you goes. What remains works in ways you never imagined." },
  { icon: '❖', title: 'Personal Shopping', description: 'Targeted, intentional shopping — in person or virtual. No impulse buys. Every piece is chosen to complement your existing wardrobe and amplify your brand.' },
  { icon: '◇', title: 'Presentation Coaching', description: 'How you approach a podium matters as much as what you say. We refine your visual presence for speaking engagements, panels, and high-stakes meetings.' },
  { icon: '⬡', title: 'Special Occasions', description: 'From mother-of-the-bride to gala season — complete styling for every event, every outfit, shoes to accessories. Show up knowing you nailed it.' },
  { icon: '✧', title: 'Seasonal Refresh', description: "Quarterly wardrobe updates that keep your look current without chasing trends. We evolve your style with the seasons, not the algorithm." },
];

const steps = [
  { num: 1, title: 'Discovery Call', description: 'We start with a conversation — your goals, your lifestyle, your vision. Think of it as a style intake where we learn what makes you, you.' },
  { num: 2, title: 'Closet Audit', description: "We dive into what you already own. You'd be surprised how many untapped outfits are hiding in your wardrobe. We find them." },
  { num: 3, title: 'Brand & Color Analysis', description: 'Your colors, your silhouettes, your signature pieces. We define the visual language of your personal brand.' },
  { num: 4, title: 'Ongoing Evolution', description: "Style isn't static. Seasonal refreshes, special occasions, and wardrobe updates keep you sharp — without the stress." },
];

const faqs = [
  { q: 'Do I need to buy a whole new wardrobe?', a: "Absolutely not. One of the biggest misconceptions about working with a stylist is that you need to start from scratch. We work with what's already in your closet first — you'd be surprised how many new outfits are hiding in there. New purchases are strategic, not wholesale." },
  { q: "I'm not sure what my style is. Is that okay?", a: "That's exactly why we're here. Most executive women know they want to look polished and professional, but haven't had time to figure out what that means for them personally. That's the discovery process — and it's the fun part." },
  { q: 'Can you work with me virtually?', a: 'Yes! While in-person sessions are wonderful for closet audits and shopping, many of our services work beautifully over video. We work with clients across the country — location is never a barrier.' },
  { q: "What's the difference between style and fashion?", a: "Fashion is what's trending. Style is what's yours. Fashion changes every season — style evolves with you. We focus on building a lasting personal brand through style, not chasing what's on a runway this month." },
  { q: 'How much does it cost?', a: 'Every engagement is personalized, so pricing varies based on the scope of what you need. We offer hourly consulting as well as comprehensive packages. The best way to find out is to book a free discovery call — no commitment, just a conversation.' },
  { q: 'Will you help me with a specific event?', a: "Absolutely. Whether it's a keynote speech, a wedding, a gala, or an important client meeting — we'll style you head to toe so you walk in feeling completely confident." },
];

const stats = [
  { value: '26', label: 'Years in Fashion' },
  { value: '1/10th', label: 'Of a Second: First Impression' },
  { value: '∞', label: 'Ways to Wear It' },
  { value: '1', label: 'Unique Brand: Yours' },
];

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

const F = {
  serif: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  sans: "'Outfit', 'DM Sans', system-ui, sans-serif",
};

export default function ExecutiveStyleLab() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => { loadFonts(); }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, color: C.text, fontFamily: F.sans }}>
      {/* ── Navbar ───────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md" style={{ backgroundColor: `${C.bg}E8` }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-lg font-light tracking-wide" style={{ fontFamily: F.serif, color: C.heading }}>
            Executive Style Lab
          </span>
          <div className="hidden md:flex items-center gap-8">
            {['About', 'Services', 'Process', 'FAQ'].map(s => (
              <button key={s} onClick={() => scrollTo(s.toLowerCase())} className="text-xs uppercase tracking-[0.2em] transition-colors hover:opacity-70" style={{ color: C.textMuted }}>
                {s}
              </button>
            ))}
            <button onClick={() => scrollTo('contact')} className="text-xs uppercase tracking-[0.2em] px-5 py-2.5 rounded-full border transition-all hover:scale-105" style={{ borderColor: C.text, color: C.text }}>
              Book a Consultation
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────── */}
      <section className="relative min-h-screen flex items-end">
        <div className="absolute inset-0">
          <img src={heroImage} alt="" className="w-full h-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.55) 100%)' }} />
        </div>
        <div className="relative z-10 w-full px-8 md:px-12 pb-16 md:pb-20">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light leading-[1.1] mb-3 text-white" style={{ fontFamily: F.serif }}>
            Style that speaks <em className="font-normal italic">before you do</em>
          </h1>
          <p className="text-xs uppercase tracking-[0.3em] text-white/70">
            Personal Styling for Executive Women
          </p>
        </div>
        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-6 right-8 z-10"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-5 h-5 text-white/60" />
        </motion.div>
      </section>

      {/* ── Sub-hero content ─────────── */}
      <section className="py-16 md:py-20" style={{ backgroundColor: C.bg }}>
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="text-base md:text-lg leading-relaxed mb-10" style={{ color: C.textMuted, fontFamily: F.sans }}>
            Decisions are made in a tenth of a second. Your style should command the room before you say a word. 26 years of fashion expertise, distilled into your personal brand.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={() => scrollTo('contact')} className="px-8 py-3.5 rounded-full text-sm font-medium tracking-wide transition-all hover:scale-105" style={{ backgroundColor: C.dark, color: C.white }}>
              Book a Consultation →
            </button>
            <button onClick={() => scrollTo('services')} className="px-8 py-3.5 rounded-full text-sm font-medium tracking-wide border transition-all hover:scale-105" style={{ borderColor: C.text, color: C.text }}>
              Explore Services
            </button>
          </div>
        </div>
      </section>

      {/* ── Marquee ──────────────────── */}
      <div className="overflow-hidden py-6 border-y" style={{ borderColor: `${C.accent}20` }}>
        <motion.div
          className="flex gap-12 whitespace-nowrap"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
        >
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex gap-12">
              {['Classic with a twist', 'Style saves you money', 'Your brand, your wardrobe', 'The look of leadership', 'Not fashion — identity', 'Confidence is wearable'].map((t, j) => (
                <span key={j} className="text-sm tracking-[0.15em] uppercase" style={{ color: C.accentLight }}>{t}</span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Philosophy / About ────────── */}
      <section id="about" className="py-24 md:py-32">
        <motion.div {...sectionFade} className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Photo */}
            <div className="relative">
              <img
                src={janaleePhoto}
                alt="JanaLee Gondran — Executive Style Lab"
                className="w-full rounded-2xl shadow-lg"
              />
            </div>
            {/* Text */}
            <div>
              <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accent }}>Philosophy</p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-light mb-8" style={{ fontFamily: F.serif, color: C.heading }}>
                This isn't about <em className="font-normal">fashion</em>
              </h2>
              <p className="text-base md:text-lg leading-relaxed mb-6" style={{ color: C.textMuted }}>
                Professional style doesn't mean conforming to outdated corporate dress codes. You deserve a wardrobe that reflects your authentic self while commanding respect in any room.
              </p>
              <p className="text-base md:text-lg leading-relaxed mb-10" style={{ color: C.textMuted }}>
                Through a collaborative, lab-like approach, we experiment, refine, and discover what truly works for you — not what a magazine says you should wear, but what makes you feel powerful, seen, and unmistakably <em>you</em>.
              </p>
              <blockquote className="text-lg md:text-xl italic leading-relaxed" style={{ fontFamily: F.serif, color: C.accent }}>
                "Your success reflects how you dress — and knowing your style saves you money."
              </blockquote>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Services ──────────────────── */}
      <section id="services" className="py-24 md:py-32" style={{ backgroundColor: C.bgAlt }}>
        <div className="max-w-6xl mx-auto px-6">
          <motion.div {...sectionFade} className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accent }}>What We Do</p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-light" style={{ fontFamily: F.serif, color: C.heading }}>
              Services designed for <em className="font-normal">you</em>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="p-8 rounded-2xl transition-shadow hover:shadow-lg"
                style={{ backgroundColor: C.bg }}
              >
                <span className="text-2xl block mb-4" style={{ color: C.accent }}>{s.icon}</span>
                <h3 className="text-lg font-medium mb-3" style={{ color: C.heading }}>{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: C.textMuted }}>{s.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Us / Differentiators ───── */}
      <section className="py-24 md:py-32">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div {...sectionFade} className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accent }}>Why Executive Style Lab</p>
              <h2 className="text-3xl md:text-4xl font-light mb-8" style={{ fontFamily: F.serif, color: C.heading }}>
                Not cookie cutter. <em className="font-normal">Never.</em>
              </h2>
              <p className="text-base leading-relaxed mb-8" style={{ color: C.textMuted }}>
                Most stylists hand you a trend report and call it a day. We start with who you are — your brand, your goals, your life — and build outward from there.
              </p>
              <ul className="space-y-3">
                {[
                  'Style as personal branding, not just fashion',
                  "Work with what's already in your closet",
                  'Presentation & podium coaching included',
                  'Virtual or in-person, anywhere you are',
                  'Saves you money by eliminating impulse buys',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: C.text }}>
                    <span style={{ color: C.accent }}>✦</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center p-6 rounded-2xl"
                  style={{ backgroundColor: C.bgAlt }}
                >
                  <p className="text-3xl md:text-4xl font-light mb-2" style={{ fontFamily: F.serif, color: C.accent }}>{s.value}</p>
                  <p className="text-xs uppercase tracking-[0.15em]" style={{ color: C.textMuted }}>{s.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Process ──────────────────── */}
      <section id="process" className="py-24 md:py-32" style={{ backgroundColor: C.bgAlt }}>
        <div className="max-w-4xl mx-auto px-6">
          <motion.div {...sectionFade} className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accent }}>How It Works</p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-light" style={{ fontFamily: F.serif, color: C.heading }}>
              Your style <em className="font-normal">journey</em>
            </h2>
          </motion.div>
          <div className="space-y-12">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="flex items-start gap-6 md:gap-8"
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-lg font-light" style={{ backgroundColor: C.bg, color: C.accent, fontFamily: F.serif }}>
                  {s.num}
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2" style={{ color: C.heading }}>{s.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: C.textMuted }}>{s.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pull Quote ───────────────── */}
      <section className="py-20 md:py-28 text-center">
        <motion.div {...sectionFade} className="max-w-2xl mx-auto px-6">
          <p className="text-5xl mb-6" style={{ color: C.accentLight, fontFamily: F.serif }}>"</p>
          <blockquote className="text-xl md:text-2xl italic leading-relaxed mb-6" style={{ fontFamily: F.serif, color: C.heading }}>
            Style is the way to say who you are without having to speak.
          </blockquote>
          <p className="text-sm" style={{ color: C.textMuted }}>— Rachel Zoe</p>
        </motion.div>
      </section>

      {/* ── FAQ ──────────────────────── */}
      <section id="faq" className="py-24 md:py-32" style={{ backgroundColor: C.bgAlt }}>
        <div className="max-w-3xl mx-auto px-6">
          <motion.div {...sectionFade} className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accent }}>Common Questions</p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-light" style={{ fontFamily: F.serif, color: C.heading }}>
              Frequently <em className="font-normal">asked</em>
            </h2>
          </motion.div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="rounded-xl overflow-hidden"
                style={{ backgroundColor: C.bg }}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left"
                >
                  <span className="text-sm font-medium pr-4" style={{ color: C.heading }}>{faq.q}</span>
                  <span className="text-lg shrink-0 transition-transform" style={{ color: C.accent, transform: openFaq === i ? 'rotate(45deg)' : 'none' }}>+</span>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-sm leading-relaxed" style={{ color: C.textMuted }}>{faq.a}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact / CTA ────────────── */}
      <section id="contact" className="py-24 md:py-32">
        <motion.div {...sectionFade} className="max-w-xl mx-auto px-6 text-center">
          <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accent }}>Let's Begin</p>
          <h2 className="text-3xl md:text-4xl font-light mb-6" style={{ fontFamily: F.serif, color: C.heading }}>
            Ready to find <em className="font-normal">your style?</em>
          </h2>
          <p className="text-base leading-relaxed mb-10" style={{ color: C.textMuted }}>
            Book a free discovery call. No commitment — just a conversation about how your style can work harder for you.
          </p>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4 text-left">
            <input type="text" placeholder="Name" className="w-full px-4 py-3 rounded-xl text-sm border outline-none focus:ring-2 transition-all" style={{ borderColor: `${C.accent}30`, backgroundColor: C.bg, color: C.text }} />
            <input type="email" placeholder="Email" className="w-full px-4 py-3 rounded-xl text-sm border outline-none focus:ring-2 transition-all" style={{ borderColor: `${C.accent}30`, backgroundColor: C.bg, color: C.text }} />
            <input type="tel" placeholder="Phone (optional)" className="w-full px-4 py-3 rounded-xl text-sm border outline-none focus:ring-2 transition-all" style={{ borderColor: `${C.accent}30`, backgroundColor: C.bg, color: C.text }} />
            <select className="w-full px-4 py-3 rounded-xl text-sm border outline-none focus:ring-2 transition-all" style={{ borderColor: `${C.accent}30`, backgroundColor: C.bg, color: C.textMuted }}>
              <option value="">I'm interested in...</option>
              <option>Full Style Assessment</option>
              <option>Wardrobe Audit</option>
              <option>Personal Shopping</option>
              <option>Presentation Coaching</option>
              <option>Special Occasion</option>
              <option>Hourly Consulting</option>
              <option>Not sure yet</option>
            </select>
            <textarea placeholder="Tell me about your style goals" rows={4} className="w-full px-4 py-3 rounded-xl text-sm border outline-none focus:ring-2 transition-all resize-none" style={{ borderColor: `${C.accent}30`, backgroundColor: C.bg, color: C.text }} />
            <button type="submit" className="w-full py-3.5 rounded-full text-sm font-medium tracking-wide transition-all hover:scale-[1.02]" style={{ backgroundColor: C.dark, color: C.white }}>
              Book Your Discovery Call →
            </button>
          </form>
        </motion.div>
      </section>

      {/* ── Footer ───────────────────── */}
      <footer className="py-8 border-t text-center" style={{ borderColor: `${C.accent}15` }}>
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-xs" style={{ color: C.textMuted }}>
            © {new Date().getFullYear()} Executive Style Lab. All rights reserved.
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color: C.textMuted }}>Powered by</span>
            <Link to="/" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              <OneSignal size="sm" />
              <span className="font-montserrat text-xs" style={{ color: C.text }}>
                <span className="font-bold">EBW</span><span className="font-light">ONE</span>
              </span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
