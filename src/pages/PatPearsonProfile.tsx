/**
 * Pat Pearson — /u/pat-pearson
 * 
 * Custom branded profile page for BestSelling Author Pat Pearson.
 * "Stop Self Sabotage" — ONE TV Show Host, Tuesdays 6PM CST.
 * Full-bleed hero, location map, ONE Board–inspired layout.
 */

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Tv, BookOpen, Users, Star, Calendar, Send, MapPin, Globe, Mail, Heart, Share2, ExternalLink, DollarSign, CheckCircle } from 'lucide-react';
import OneSignal from '@/components/layout/OneSignal';
import { Link } from 'react-router-dom';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { supabase } from '@/integrations/supabase/client';

const FONT_LINK_ID = 'pat-fonts';
function loadFonts() {
  if (!document.getElementById(FONT_LINK_ID)) {
    const link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Outfit:wght@100;200;300;400;500;600;700&display=swap";
    document.head.appendChild(link);
  }
}

const C = {
  bg: '#FAF6F1',
  bgAlt: '#F3EDE5',
  text: '#2D2A26',
  textMuted: '#7A7268',
  accent: '#C4147A',
  accentLight: '#E85AAE',
  accentWarm: '#D4658A',
  heading: '#3D3530',
  white: '#FFFFFF',
  dark: '#1E1C19',
  teal: '#00BFB3',
};

const F = {
  serif: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  sans: "'Outfit', 'DM Sans', system-ui, sans-serif",
};

const sectionFade = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7 },
};

const PALM_DESERT_COORDS: [number, number] = [-116.3745, 33.7225];

const offerings = [
  { icon: '✦', title: 'Stop Self Sabotage Masterclass', description: 'An immersive group experience where Pat walks you through the 5 unconscious patterns that block success — and how to permanently rewire them.' },
  { icon: '◈', title: '1-on-1 Breakthrough Sessions', description: 'Private sessions with Pat to identify your personal sabotage patterns, uncover root causes, and create a clear action plan for lasting change.' },
  { icon: '❖', title: 'Corporate Keynotes & Workshops', description: 'Bring Pat to your organization for a transformational keynote or workshop on overcoming self-sabotage in leadership and high-performance teams.' },
  { icon: '◇', title: 'ONE TV Weekly Show', description: '"Stop Self Sabotage" airs every Tuesday at 6PM CST on ONE TV. Tune in live for coaching, Q&A, and mindset breakthroughs.' },
];

const stats = [
  { value: '30+', label: 'Years of Practice' },
  { value: '10K+', label: 'Lives Transformed' },
  { value: '5', label: 'Books Published' },
  { value: '100+', label: 'Corporate Clients' },
];

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

/* ── Inline Location Map ───────────────────── */
function LocationMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase.functions.invoke('get-mapbox-token');
        if (data?.token) setToken(data.token);
      } catch { /* fallback: no map */ }
    })();
  }, []);

  useEffect(() => {
    if (!token) return;
    if ((window as any).mapboxgl) { setLoaded(true); return; }
    const link = document.createElement('link');
    link.href = 'https://api.mapbox.com/mapbox-gl-js/v3.0.1/mapbox-gl.css';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    const script = document.createElement('script');
    script.src = 'https://api.mapbox.com/mapbox-gl-js/v3.0.1/mapbox-gl.js';
    script.onload = () => setLoaded(true);
    document.head.appendChild(script);
  }, [token]);

  useEffect(() => {
    if (!mapRef.current || !token || !loaded) return;
    const mapboxgl = (window as any).mapboxgl;
    if (!mapboxgl) return;
    mapboxgl.accessToken = token;
    mapInstance.current = new mapboxgl.Map({
      container: mapRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: PALM_DESERT_COORDS,
      zoom: 10,
      interactive: true,
    });
    new mapboxgl.Marker({ color: C.accent })
      .setLngLat(PALM_DESERT_COORDS)
      .addTo(mapInstance.current);
    return () => { mapInstance.current?.remove(); };
  }, [token, loaded]);

  if (!token) {
    return (
      <div className="w-full h-48 rounded-xl flex items-center justify-center" style={{ backgroundColor: C.bgAlt }}>
        <div className="text-center">
          <MapPin className="w-6 h-6 mx-auto mb-2" style={{ color: C.accent }} />
          <p className="text-sm font-medium" style={{ color: C.heading }}>Palm Desert, CA, USA</p>
        </div>
      </div>
    );
  }

  return <div ref={mapRef} className="w-full h-48 rounded-xl overflow-hidden" />;
}

/* ── Main Component ───────────────────── */
export default function PatPearsonProfile() {
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => { loadFonts(); }, []);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'business', label: 'Business Details' },
    { id: 'work', label: 'Start Working Together' },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, color: C.text, fontFamily: F.sans }}>
      <UniversalNavbar />

      {/* ── HERO: Full-Bleed Photo ───────────────────── */}
      <section className="relative w-full h-[85vh] min-h-[500px] overflow-hidden">
        <img
          src="/experts/pat-pearson.jpg"
          alt="Pat Pearson"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        {/* Gradient overlay — bottom-heavy for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Lower-left text overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-end justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5" style={{ color: C.teal }} />
                <span className="text-sm font-medium" style={{ color: C.teal }}>Verified Member</span>
              </div>
              <h1
                className="text-4xl md:text-6xl font-light leading-[1.05] mb-2"
                style={{ fontFamily: F.serif, color: C.white }}
              >
                Pat Pearson, MSSW
              </h1>
              <p className="text-lg md:text-xl font-light mb-3" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Best-Selling Author, Speaker & Coach
              </p>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" style={{ color: C.teal }} />
                <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  Palm Desert, CA, USA
                </span>
              </div>
            </motion.div>

            {/* Right-side action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex gap-3"
            >
              <button
                onClick={() => scrollTo('work-section')}
                className="px-6 py-3 rounded-full text-sm font-medium tracking-wide transition-all hover:scale-105 flex items-center gap-2"
                style={{ backgroundColor: C.teal, color: C.white }}
              >
                <DollarSign className="w-4 h-4" />
                Hire Me
              </button>
              <a
                href="https://www.patpearson.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full text-sm font-medium tracking-wide transition-all hover:scale-105 flex items-center gap-2 border"
                style={{ borderColor: 'rgba(255,255,255,0.4)', color: C.white }}
              >
                <Globe className="w-4 h-4" />
                Website
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Tab Navigation ───────────────────── */}
      <div className="sticky top-[52px] z-40 border-b" style={{ backgroundColor: C.bg, borderColor: `${C.heading}15` }}>
        <div className="max-w-6xl mx-auto px-6 flex gap-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); document.getElementById(`${tab.id}-section`)?.scrollIntoView({ behavior: 'smooth' }); }}
              className="px-6 py-4 text-sm font-medium transition-colors relative"
              style={{ color: activeTab === tab.id ? C.teal : C.textMuted }}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full" style={{ backgroundColor: C.teal }} />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Action Bar ───────────────────── */}
      <div className="py-4 border-b" style={{ borderColor: `${C.heading}10` }}>
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap gap-3 justify-center">
          {[
            { icon: DollarSign, label: 'Work Together', action: () => scrollTo('work-section') },
            { icon: Globe, label: 'Visit Website', action: () => window.open('https://www.patpearson.com', '_blank') },
            { icon: Mail, label: 'Send Email', action: () => scrollTo('contact-section') },
            { icon: Heart, label: 'Bookmark', action: () => {} },
            { icon: Share2, label: 'Share', action: () => navigator.share?.({ title: 'Pat Pearson', url: window.location.href }) },
          ].map((item, i) => (
            <button
              key={i}
              onClick={item.action}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border transition-colors hover:bg-black/5"
              style={{ borderColor: `${C.heading}20`, color: C.heading }}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content Area ───────────────────── */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-10">
          {/* Left: Main Content (2/3) */}
          <div className="md:col-span-2 space-y-16">
            {/* Description */}
            <section id="overview-section">
              <motion.div {...sectionFade}>
                <h2 className="text-sm font-semibold uppercase tracking-wider mb-6 flex items-center gap-2" style={{ color: C.heading }}>
                  <span className="inline-block w-5 h-px" style={{ backgroundColor: C.teal }} />
                  Description
                </h2>
                <div className="space-y-4" style={{ color: C.textMuted }}>
                  <p className="text-base leading-relaxed">
                    Do you feel like you have hit a plateau? Not sure why you aren't booking more appointments, 
                    recruiting more people, or not making the money you think you should?
                  </p>
                  <p className="text-base leading-relaxed">
                    By getting one-on-one attention, you gain the psychological tools to take your business to the next level. 
                    You will receive tailored psychological help to maximize your personal sales and strategic building your team 
                    to maximum productivity.
                  </p>
                  <p className="text-base leading-relaxed">
                    Let Pat's 30 years of psychological expertise give you the tools to pick yourself up, regain self assurance 
                    and move with confidence towards your personal and professional goals. Her groundbreaking book 
                    <em> "Stop Self-Sabotage"</em> has transformed how people understand and overcome their inner obstacles.
                  </p>
                </div>
              </motion.div>
            </section>

            {/* Credentials */}
            <section>
              <motion.div {...sectionFade}>
                <h2 className="text-sm font-semibold uppercase tracking-wider mb-6 flex items-center gap-2" style={{ color: C.heading }}>
                  <span className="inline-block w-5 h-px" style={{ backgroundColor: C.teal }} />
                  Credentials & Expertise
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {['Self-Sabotage Expert', 'Licensed Psychotherapist (MSSW)', 'BestSelling Author', 'Corporate Keynote Speaker', 'ONE TV Show Host', 'Executive Mindset Coach', 'Sales Psychology', 'Team Building Strategy'].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-3 px-4 rounded-lg" style={{ backgroundColor: C.white }}>
                      <Star className="w-3.5 h-3.5 flex-shrink-0" style={{ color: C.teal }} />
                      <span className="text-sm" style={{ color: C.heading }}>{item}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </section>

            {/* ONE TV Show */}
            <section id="business-section">
              <motion.div {...sectionFade}>
                <h2 className="text-sm font-semibold uppercase tracking-wider mb-6 flex items-center gap-2" style={{ color: C.heading }}>
                  <span className="inline-block w-5 h-px" style={{ backgroundColor: C.teal }} />
                  ONE TV — Stop Self Sabotage
                </h2>
                <p className="text-sm mb-6" style={{ color: C.textMuted }}>
                  Every Tuesday at 6PM CST, Pat goes live on ONE TV. Live coaching, Q&A, and real breakthroughs.
                </p>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="rounded-xl overflow-hidden shadow-md" style={{ backgroundColor: C.white }}>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: `
                          <script src="https://fast.wistia.com/player.js" async></script>
                          <script src="https://fast.wistia.com/embed/7cu1rtk404.js" async type="module"></script>
                          <style>wistia-player[media-id='7cu1rtk404']:not(:defined) { background: center / contain no-repeat url('https://fast.wistia.com/embed/medias/7cu1rtk404/swatch'); display: block; filter: blur(5px); padding-top:56.25%; }</style>
                          <wistia-player media-id="7cu1rtk404" aspect="1.7777777777777777"></wistia-player>
                        `,
                      }}
                    />
                    <div className="p-4">
                      <h3 className="font-medium text-sm" style={{ color: C.heading }}>Episode Preview</h3>
                    </div>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-md" style={{ backgroundColor: C.white }}>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: `
                          <script src="https://fast.wistia.com/player.js" async></script>
                          <script src="https://fast.wistia.com/embed/ovt0p3mnha.js" async type="module"></script>
                          <style>wistia-player[media-id='ovt0p3mnha']:not(:defined) { display: block; filter: blur(5px); padding-top:100%; }</style>
                          <wistia-player media-id="ovt0p3mnha" swatch="false" style="width:100%;height:100%;"></wistia-player>
                        `,
                      }}
                    />
                    <div className="p-4">
                      <h3 className="font-medium text-sm" style={{ color: C.heading }}>Audio Session</h3>
                      <p className="text-xs mt-1" style={{ color: C.textMuted }}>Listen here to hear, learn and get Pat's offer.</p>
                    </div>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-md" style={{ backgroundColor: C.white }}>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: `
                          <script src="https://fast.wistia.com/player.js" async></script>
                          <script src="https://fast.wistia.com/embed/d1mq8urtk4.js" async type="module"></script>
                          <style>wistia-player[media-id='d1mq8urtk4']:not(:defined) { display: block; filter: blur(5px); padding-top:100%; }</style>
                          <wistia-player media-id="d1mq8urtk4" swatch="false" style="width:100%;height:100%;"></wistia-player>
                        `,
                      }}
                    />
                    <div className="p-4">
                      <h3 className="font-medium text-sm" style={{ color: C.heading }}>Audio Session — Part 2</h3>
                      <p className="text-xs mt-1" style={{ color: C.textMuted }}>Continue listening for more insights and Pat's offer.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </section>

            {/* Offerings */}
            <section id="work-section">
              <motion.div {...sectionFade}>
                <h2 className="text-sm font-semibold uppercase tracking-wider mb-6 flex items-center gap-2" style={{ color: C.heading }}>
                  <span className="inline-block w-5 h-px" style={{ backgroundColor: C.teal }} />
                  Start Working Together
                </h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {offerings.map((o, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                      className="p-6 rounded-xl border transition-shadow hover:shadow-md"
                      style={{ borderColor: `${C.teal}20`, backgroundColor: C.white }}
                    >
                      <span className="text-xl mb-3 block" style={{ color: C.teal }}>{o.icon}</span>
                      <h3 className="text-base font-medium mb-2" style={{ fontFamily: F.serif, color: C.heading }}>{o.title}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: C.textMuted }}>{o.description}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </section>

            {/* Testimonial */}
            <section>
              <motion.div {...sectionFade}>
                <div className="p-8 rounded-xl" style={{ backgroundColor: C.dark }}>
                  <p className="text-xs uppercase tracking-[0.3em] mb-4" style={{ color: C.accentLight }}>Testimonial</p>
                  <blockquote
                    className="text-xl md:text-2xl font-light leading-relaxed mb-6"
                    style={{ fontFamily: F.serif, color: C.white }}
                  >
                    "Pat helped me see the invisible walls I'd built around my own success. 
                    Within weeks, I closed the biggest deal of my career — because I finally 
                    stopped getting in my own way."
                  </blockquote>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    — EBW.ONE Community Member
                  </p>
                </div>
              </motion.div>
            </section>
          </div>

          {/* Right Sidebar (1/3) */}
          <div className="space-y-8">
            {/* Industry */}
            <div className="p-6 rounded-xl" style={{ backgroundColor: C.white }}>
              <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: C.heading }}>Industry</h3>
              <div className="flex items-center gap-3">
                <span className="text-xl">🎤</span>
                <span className="text-sm font-medium" style={{ color: C.teal }}>Speakers & Coaches</span>
              </div>
            </div>

            {/* Location + Map */}
            <div className="p-6 rounded-xl" style={{ backgroundColor: C.white }}>
              <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: C.heading }}>
                <MapPin className="w-4 h-4" />
                Location
              </h3>
              <LocationMap />
              <p className="text-sm font-medium mt-3" style={{ color: C.heading }}>Palm Desert, CA, USA</p>
            </div>

            {/* Stats */}
            <div className="p-6 rounded-xl" style={{ backgroundColor: C.white }}>
              <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: C.heading }}>At a Glance</h3>
              <div className="space-y-4">
                {stats.map((s, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b" style={{ borderColor: `${C.heading}10` }}>
                    <span className="text-sm" style={{ color: C.textMuted }}>{s.label}</span>
                    <span className="text-lg font-light" style={{ fontFamily: F.serif, color: C.teal }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Links */}
            <div className="p-6 rounded-xl" style={{ backgroundColor: C.white }}>
              <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: C.heading }}>Connect</h3>
              <div className="space-y-3">
                <a href="https://www.patpearson.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm hover:underline" style={{ color: C.teal }}>
                  <Globe className="w-4 h-4" /> patpearson.com
                </a>
                <Link to="/onetv-schedule" className="flex items-center gap-3 text-sm hover:underline" style={{ color: C.teal }}>
                  <Tv className="w-4 h-4" /> ONE TV — Tuesdays 6PM CST
                </Link>
              </div>
            </div>

            {/* CTA */}
            <div className="p-6 rounded-xl text-center" style={{ backgroundColor: C.teal }}>
              <h3 className="text-base font-medium mb-2" style={{ color: C.white }}>Ready to work with Pat?</h3>
              <p className="text-sm mb-4" style={{ color: 'rgba(255,255,255,0.8)' }}>
                Book a session or inquire about corporate workshops.
              </p>
              <button
                onClick={() => scrollTo('work-section')}
                className="px-6 py-2.5 rounded-full text-sm font-medium transition-all hover:scale-105"
                style={{ backgroundColor: C.white, color: C.teal }}
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer ───────────────────── */}
      <footer className="py-12 px-6 border-t" style={{ borderColor: `${C.heading}15` }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6 text-sm" style={{ color: C.textMuted }}>
            <Link to="/discover" className="hover:underline">Community</Link>
            <Link to="/dashboard" className="hover:underline">Command Center</Link>
            <Link to="/wallet" className="hover:underline">BANXX Wallet</Link>
          </div>
          <p className="text-xs" style={{ color: C.textMuted }}>
            © {new Date().getFullYear()} Pat Pearson · Powered by EBW.ONE
          </p>
        </div>
      </footer>

      <OneSignal />
    </div>
  );
}
