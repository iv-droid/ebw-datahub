/**
 * PublicProfile — /u/:username
 * 
 * Premium, shareable profile/landing page rendered from network_profiles,
 * assessment_data, and business_config. No auth required to view.
 * 
 * Design aesthetic: Minero-inspired editorial, ad-agency quality.
 * Serif italic accents, section labels, generous whitespace, pull quotes.
 */

import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { getBadgeLabel, getPublicBeltColor, getCertificationLabel, type EntrepreneurType } from '@/lib/badgeUtils';
import { Button } from '@/components/ui/button';
import OneSignal from '@/components/OneSignal';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from '@/components/community/Footer';
import { 
  MapPin, Building2, Globe, Sparkles, ArrowLeft,
  Award, Briefcase, Target, Users, Loader2,
  Mail, ArrowRight, Star, Zap, Heart, Shield,
  LayoutDashboard, Wallet, ChevronRight, CheckCircle2,
  Image, Type, ExternalLink
} from 'lucide-react';
import type { BeltColor } from '@/types/assessment';

interface SiteContent {
  logo_url?: string;
  hero?: {
    headline?: string;
    subheadline?: string;
    cta_text?: string;
    cta_url?: string;
    image_url?: string;
  };
  about?: {
    title?: string;
    body?: string;
    highlights?: string[];
  };
  offer?: {
    title?: string;
    description?: string;
    items?: Array<{ name: string; description?: string; price?: string }>;
  };
  differentiators?: {
    title?: string;
    items?: Array<{ title: string; description?: string }>;
  };
  cta?: {
    headline?: string;
    body?: string;
    button_text?: string;
    button_url?: string;
  };
  contact?: {
    headline?: string;
    body?: string;
    email?: string;
    calendar_url?: string;
  };
  priorities?: string[];
  recommendations?: Array<{ title: string; description?: string }>;
}

function mapUserType(
  priorExpType: string | null | undefined,
  userType: string | null | undefined
): EntrepreneurType {
  switch (userType) {
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_executive':
    case 'corporate_leader': return 'Executive Turned';
  }
  switch (priorExpType) {
    case 'serial_entrepreneur_exit': return 'Proven';
    case 'executive_pnl': return 'Executive Turned';
    default: return 'First Time';
  }
}

// ─── Section Label (small caps above headings, Minero-style) ────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] tracking-[0.3em] uppercase text-muted-foreground/70 font-montserrat font-medium mb-4">
      {children}
    </p>
  );
}

// ─── Heading with italic emphasis ───────────────────────────────────────────

function EditorialHeading({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`font-playfair text-2xl md:text-3xl font-normal text-foreground leading-[1.2] ${className}`}>
      {children}
    </h2>
  );
}

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['public-profile', username],
    queryFn: async () => {
      if (!username) return null;

      // Normalize the URL slug to match stored format
      const slug = username.toLowerCase().trim()
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

      // Try exact slug match first (fastest, most reliable)
      const { data: exactMatch } = await supabase
        .from('network_profiles')
        .select(`
          user_id, display_name, user_type, badge_level, belt_color,
          effective_badge_level, effective_belt_color, badge_source,
          display_belt_color, display_badge_level,
          is_certified, is_verified, access_tier,
          extracted_belt_color, extracted_badge_level, reviewed_belt_color, reviewed_badge_level,
          prior_experience_level, prior_experience_type, assessment_score,
          business_name, industry, location, country, bio,
          expertise, can_offer, looking_for, certification_status,
          generated_site_content, site_template_type,
          site_version_a_with_photo, site_version_b_no_photo, preferred_site_version,
          has_photo, photo_url, page_generation_status
        `)
        .eq('display_name', slug)
        .maybeSingle();

      // Fallback: fuzzy match for legacy slugs with spaces/caps
      let np = exactMatch;
      if (!np) {
        const nameFromSlug = slug.replace(/-/g, ' ');
        const { data: fuzzyResults } = await supabase
          .from('network_profiles')
          .select(`
            user_id, display_name, user_type, badge_level, belt_color,
            effective_badge_level, effective_belt_color, badge_source,
            display_belt_color, display_badge_level,
            is_certified, is_verified, access_tier,
            extracted_belt_color, extracted_badge_level, reviewed_belt_color, reviewed_badge_level,
            prior_experience_level, prior_experience_type, assessment_score,
            business_name, industry, location, country, bio,
            expertise, can_offer, looking_for, certification_status,
            generated_site_content, site_template_type,
            site_version_a_with_photo, site_version_b_no_photo, preferred_site_version,
            has_photo, photo_url, page_generation_status
          `)
          .or(`display_name.ilike.${slug},display_name.ilike.${nameFromSlug}`)
          .limit(5);
        np = fuzzyResults?.[0] ?? null;
      }
      if (!np) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', np.user_id)
        .maybeSingle();

      const { data: assessment } = await supabase
        .from('assessment_data')
        .select('headline, vision, strengths, growth_areas, overall_score, vision_score, current_state_score, funding_readiness_score, business_development_score, deal_maker_score, website_url, location')
        .eq('user_id', np.user_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // Public profile uses display_* (capped for lite users)
      // effective_* is the true capability (for investors/OpenClaw only)
      const displayBelt = np.display_belt_color || np.effective_belt_color || np.belt_color || 'white';
      const displayBadge = np.display_badge_level || np.effective_badge_level || np.badge_level || 'emerging';
      const effectiveBelt = np.effective_belt_color || np.belt_color || 'white';
      const effectiveBadge = np.effective_badge_level || np.badge_level || 'emerging';
      const preferredVersion = np.preferred_site_version === 'B' ? 'B' : 'A';
      const versionAContent = np.site_version_a_with_photo as SiteContent | null;
      const versionBContent = np.site_version_b_no_photo as SiteContent | null;
      const fallbackContent = np.generated_site_content as SiteContent | null;
      const selectedSiteContent = preferredVersion === 'A'
        ? (versionAContent || fallbackContent || versionBContent)
        : (versionBContent || fallbackContent || versionAContent);

      return {
        ...np,
        // Public-facing values (capped for lite users)
        belt_color: displayBelt,
        badge_level: displayBadge,
        // True capability (for investor/system views)
        effective_belt_color: effectiveBelt,
        effective_badge_level: effectiveBadge,
        full_name: profile?.full_name,
        assessment,
        site_content: selectedSiteContent,
        site_content_a: versionAContent,
        site_content_b: versionBContent,
        template_type: np.site_template_type as string | null,
        website_url: assessment?.website_url || null,
      };
    },
    enabled: !!username,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!profileData) return <ProfileNotFoundFallback />;

  if (profileData.site_content) {
    return (
      <GeneratedSitePage
        profileData={profileData}
        siteContent={profileData.site_content}
        templateType={profileData.template_type || 'professional'}
      />
    );
  }

  return <ClassicProfilePage profileData={profileData} />;
}

// ─── Profile Not Found ──────────────────────────────────────────────────────

function ProfileNotFoundFallback() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 p-6">
      <div className="text-center space-y-2">
        <h1 className="font-playfair text-xl text-foreground">Profile Coming Soon</h1>
        <p className="text-sm text-muted-foreground max-w-md font-montserrat">
          This profile is being set up. In the meantime, explore our community of entrepreneurs.
        </p>
      </div>
      <div className="flex gap-3">
        <Button onClick={() => navigate('/discover')} size="sm" className="gap-2 text-xs font-montserrat">
          <Users className="w-3.5 h-3.5" /> Explore Community
        </Button>
        <Button onClick={() => navigate('/dashboard')} variant="outline" size="sm" className="gap-2 text-xs font-montserrat">
          <LayoutDashboard className="w-3.5 h-3.5" /> Command Center
        </Button>
        <Button variant="ghost" size="sm" asChild className="text-xs font-montserrat">
          <Link to="/"><ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Home</Link>
        </Button>
      </div>
    </div>
  );
}

// ─── Sticky Nav Bar (Minero-style) ──────────────────────────────────────────

function StickyNav({ brandName, ctaText, ctaUrl, websiteUrl, logoUrl }: { 
  brandName: string; ctaText?: string; ctaUrl?: string; websiteUrl?: string | null; logoUrl?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-background/95 backdrop-blur-md border-b border-border/30 shadow-sm' : 'bg-transparent'
    }`}>
      <div className="container mx-auto px-6 max-w-5xl flex items-center justify-between h-14">
        <div className="flex items-center gap-3">
          {logoUrl && (
            <img src={logoUrl} alt={brandName} className="h-10 w-auto object-contain" />
          )}
          <span className={`text-[11px] tracking-[0.25em] uppercase font-montserrat font-semibold transition-colors ${
            scrolled ? 'text-foreground' : 'text-white'
          }`}>
            {brandName}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a 
            href="/discover" 
            className={`hidden sm:flex items-center gap-1.5 text-[11px] tracking-wide font-montserrat font-medium transition-colors ${
              scrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/70 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            COMMUNITY
          </a>
          {websiteUrl && (
            <a 
              href={websiteUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className={`hidden sm:flex items-center gap-1.5 text-[11px] tracking-wide font-montserrat font-medium transition-colors ${
                scrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/70 hover:text-white'
              }`}
            >
              WEBSITE
            </a>
          )}
          {ctaText && (
            <a
              href={ctaUrl || '#contact'}
              target={ctaUrl ? '_blank' : undefined}
              rel={ctaUrl ? 'noopener noreferrer' : undefined}
              className={`px-4 py-1.5 text-[10px] tracking-[0.15em] uppercase font-montserrat font-semibold border transition-all ${
                scrolled 
                  ? 'border-foreground text-foreground hover:bg-foreground hover:text-background' 
                  : 'border-white text-white hover:bg-white hover:text-foreground'
              }`}
            >
              {ctaText}
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── Version Toggle ─────────────────────────────────────────────────────────

function VersionToggle({ version, onToggle }: { version: 'photo' | 'clean'; onToggle: (v: 'photo' | 'clean') => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-0.5 bg-card/95 backdrop-blur-md border border-border/50 rounded-full p-0.5 shadow-xl">
      <button
        onClick={() => onToggle('photo')}
        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[10px] font-semibold font-montserrat tracking-[0.1em] uppercase transition-all ${
          version === 'photo' 
            ? 'bg-foreground text-background shadow-sm' 
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Image className="w-3 h-3" />
        Photo
      </button>
      <button
        onClick={() => onToggle('clean')}
        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[10px] font-semibold font-montserrat tracking-[0.1em] uppercase transition-all ${
          version === 'clean' 
            ? 'bg-foreground text-background shadow-sm' 
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Type className="w-3 h-3" />
        Clean
      </button>
    </div>
  );
}

// ─── Location Map ───────────────────────────────────────────────────────────

function LocationMap({ location, country }: { location?: string | null; country?: string | null }) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const locationString = [location, country].filter(Boolean).join(', ');

  useEffect(() => {
    if (!locationString) return;
    const fetchToken = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        if (!error && data?.token) setMapboxToken(data.token);
      } catch (e) { console.error('Map token error:', e); }
    };
    fetchToken();
  }, [locationString]);

  useEffect(() => {
    if (!mapboxToken || !mapContainer.current || !locationString || mapRef.current) return;
    const initMap = async () => {
      try {
        const mapboxgl = await import('mapbox-gl');
        (mapboxgl as any).default.accessToken = mapboxToken;
        const res = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(locationString)}.json?access_token=${mapboxToken}&limit=1`);
        const geo = await res.json();
        const coords = geo.features?.[0]?.center;
        if (!coords) return;
        const map = new (mapboxgl as any).default.Map({
          container: mapContainer.current!,
          style: 'mapbox://styles/mapbox/light-v11',
          center: coords, zoom: 10, interactive: false, attributionControl: false,
        });
        new (mapboxgl as any).default.Marker({ color: '#1a1a2e' }).setLngLat(coords).addTo(map);
        mapRef.current = map;
      } catch (e) { console.error('Map init error:', e); }
    };
    initMap();
    return () => { mapRef.current?.remove(); mapRef.current = null; };
  }, [mapboxToken, locationString]);

  if (!locationString) return null;
  return (
    <div>
      <div className="rounded-sm overflow-hidden border border-border/20 h-56">
        <div ref={mapContainer} className="w-full h-full" />
      </div>
      <p className="text-[11px] text-muted-foreground/60 mt-3 font-montserrat tracking-wide">{locationString}</p>
    </div>
  );
}

// ─── Pull Quote (Minero-style) ──────────────────────────────────────────────

function PullQuote({ quote, attribution }: { quote: string; attribution?: string }) {
  return (
    <div className="py-16 md:py-20 text-center max-w-2xl mx-auto">
      <blockquote className="font-playfair text-xl md:text-2xl font-normal italic text-foreground/80 leading-relaxed">
        "{quote}"
      </blockquote>
      {attribution && (
        <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-muted-foreground/50 font-montserrat">
          — {attribution}
        </p>
      )}
    </div>
  );
}

// ─── Stats Row (Minero-style) ───────────────────────────────────────────────

function StatsRow({ items }: { items: Array<{ value: string; label: string }> }) {
  if (items.length === 0) return null;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-y border-border/20">
      {items.map((item, i) => (
        <div key={i} className="text-center">
          <p className="font-playfair text-3xl md:text-4xl text-foreground font-normal">{item.value}</p>
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground/60 font-montserrat mt-2">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

// ─── IV-Generated Premium Landing Page ──────────────────────────────────────

interface GeneratedSitePageProps {
  profileData: any;
  siteContent: SiteContent;
  templateType: string;
}

function GeneratedSitePage({ profileData, siteContent, templateType }: GeneratedSitePageProps) {
  const [version, setVersion] = useState<'photo' | 'clean'>(
    siteContent.hero?.image_url ? 'photo' : 'clean'
  );

  const {
    full_name, display_name, belt_color, business_name,
    assessment, user_type, prior_experience_type, prior_experience_level,
    location, country, industry, is_certified, is_verified, certification_status,
    website_url,
  } = profileData;

  const certStatus = is_verified ? 'Verified' : is_certified ? 'Certified' : getCertificationLabel(certification_status);
  // belt_color is already the display value (capped for lite users by trigger)
  const displayBelt = belt_color;
  const entrepreneurType = mapUserType(prior_experience_type, user_type);
  const firstName = full_name?.split(' ')[0] || display_name || 'Member';
  const brandName = business_name || full_name || display_name || 'EBW Member';
  const showPhoto = version === 'photo' && siteContent.hero?.image_url;

  // Build stats from assessment scores
  const stats: Array<{ value: string; label: string }> = [];
  if (assessment?.overall_score) stats.push({ value: `${assessment.overall_score}`, label: 'Overall Score' });
  if (assessment?.vision_score) stats.push({ value: `${assessment.vision_score}`, label: 'Vision' });
  if (assessment?.business_development_score) stats.push({ value: `${assessment.business_development_score}`, label: 'Business Dev' });
  if (assessment?.deal_maker_score) stats.push({ value: `${assessment.deal_maker_score}`, label: 'Deal Maker' });

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Nav */}
      <StickyNav 
        brandName={brandName} 
        ctaText={siteContent.hero?.cta_text || (siteContent.cta?.button_text ? siteContent.cta.button_text : undefined)}
        ctaUrl={siteContent.hero?.cta_url || siteContent.cta?.button_url}
        websiteUrl={website_url}
        logoUrl={siteContent.logo_url}
      />

      {/* Version Toggle */}
      {siteContent.hero?.image_url && (
        <VersionToggle version={version} onToggle={setVersion} />
      )}

      {/* ══════════════════════════════════════════════════════════════
          HERO
          ══════════════════════════════════════════════════════════════ */}
      {showPhoto ? (
        <section className="relative min-h-screen flex flex-col justify-end">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${siteContent.hero!.image_url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,10,20,0.75)] via-[rgba(10,10,20,0.2)] to-transparent" />

          <div className="relative z-10 container mx-auto px-6 pb-16 md:pb-24 max-w-5xl">
            {/* Category line */}
            {industry && industry.length > 0 && (
              <p className="text-[11px] tracking-[0.3em] uppercase text-white/50 font-montserrat font-medium mb-5">
                {industry.slice(0, 3).join(' · ')}
                {(location || country) && ` · ${[location, country].filter(Boolean).join(' & ')}`}
              </p>
            )}

            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-normal text-white leading-[1.08] max-w-3xl">
              {renderItalicHeadline(siteContent.hero?.headline || full_name || 'EBW Member')}
            </h1>

            {siteContent.hero?.subheadline && (
              <p className="text-sm md:text-base text-white/70 mt-6 max-w-lg leading-relaxed font-montserrat font-light">
                {siteContent.hero.subheadline}
              </p>
            )}

            <div className="flex items-center gap-3 mt-8">
              {siteContent.hero?.cta_text && (
                <a
                  href={siteContent.hero.cta_url || '#contact'}
                  target={siteContent.hero.cta_url ? '_blank' : undefined}
                  rel={siteContent.hero.cta_url ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-foreground text-[11px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-white/90 transition-colors"
                >
                  {siteContent.hero.cta_text} <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/40 text-white text-[11px] tracking-[0.15em] uppercase font-montserrat font-medium hover:bg-white/10 transition-colors"
              >
                Explore
              </a>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-8 right-8 hidden md:flex flex-col items-center gap-2">
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-montserrat">Scroll</span>
              <div className="w-px h-8 bg-white/20" />
            </div>
          </div>
        </section>
      ) : (
        /* ── Clean Version ── */
        <section className="relative min-h-[70vh] flex flex-col justify-center">
          <div className="absolute inset-0 bg-gradient-to-b from-muted/30 to-background" />
          
          <div className="relative container mx-auto px-6 pt-20 pb-16 max-w-3xl">
            {industry && industry.length > 0 && (
              <p className="text-[11px] tracking-[0.3em] uppercase text-muted-foreground/60 font-montserrat font-medium mb-6">
                {industry.slice(0, 3).join(' · ')}
                {(location || country) && ` · ${[location, country].filter(Boolean).join(' & ')}`}
              </p>
            )}

            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-normal text-foreground leading-[1.08]">
              {renderItalicHeadline(siteContent.hero?.headline || full_name || 'EBW Member')}
            </h1>

            {siteContent.hero?.subheadline && (
              <p className="text-sm md:text-base text-muted-foreground mt-6 max-w-lg leading-relaxed font-montserrat font-light">
                {siteContent.hero.subheadline}
              </p>
            )}

            <div className="flex items-center gap-3 mt-8">
              {siteContent.hero?.cta_text && (
                <a
                  href={siteContent.hero.cta_url || '#contact'}
                  target={siteContent.hero.cta_url ? '_blank' : undefined}
                  rel={siteContent.hero.cta_url ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-foreground text-background text-[11px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-foreground/90 transition-colors"
                >
                  {siteContent.hero.cta_text} <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
              {website_url && (
                <a
                  href={website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-border text-foreground text-[11px] tracking-[0.15em] uppercase font-montserrat font-medium hover:bg-muted/50 transition-colors"
                >
                  Visit Website <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════
          BADGE BANNER — Ultra-subtle credential line
          ══════════════════════════════════════════════════════════════ */}
      <div className="border-y border-border/20">
        <div className="container mx-auto px-6 py-4 max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BadgeDisplay
              entrepreneurType={entrepreneurType}
              currentLevel={displayBelt}
              pastHighestLevel={prior_experience_level as BeltColor | null}
              size="sm"
            />
            <div>
              <p className="text-[11px] font-semibold text-foreground font-montserrat tracking-wide">
                {getBadgeLabel(displayBelt, prior_experience_level as string | null)} Belt · {certStatus}
              </p>
              <p className="text-[10px] text-muted-foreground/50 font-montserrat">
                EBW.ONE Network
              </p>
            </div>
          </div>
          {website_url && (
            <a href={website_url} target="_blank" rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-[10px] tracking-[0.15em] uppercase text-muted-foreground/50 font-montserrat hover:text-foreground transition-colors">
              <ExternalLink className="w-3 h-3" /> {website_url.replace(/^https?:\/\//, '').replace(/\/$/, '').substring(0, 30)}
            </a>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          CONTENT SECTIONS — Editorial layout
          ══════════════════════════════════════════════════════════════ */}
      <div className="container mx-auto px-6 max-w-3xl">

        {/* ── About / Philosophy ── */}
        {siteContent.about && (siteContent.about.body || profileData.bio) && (
          <section className="py-20 md:py-28">
            <SectionLabel>{siteContent.about.title ? 'About' : 'Philosophy'}</SectionLabel>
            <EditorialHeading>
              {renderItalicHeadline(siteContent.about.title || `This isn't about credentials`)}
            </EditorialHeading>
            
            <div className="mt-8 space-y-4">
              <p className="text-sm text-muted-foreground leading-[1.8] font-montserrat">
                {siteContent.about.body || profileData.bio}
              </p>
            </div>

            {siteContent.about.highlights && siteContent.about.highlights.length > 0 && (
              <div className="mt-10 space-y-3">
                {siteContent.about.highlights.map((h: string, i: number) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-primary mt-1 text-xs">✦</span>
                    <span className="text-sm text-foreground/80 font-montserrat leading-relaxed">{h}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Pull Quote from vision ── */}
        {assessment?.vision && (
          <PullQuote 
            quote={assessment.vision} 
            attribution={full_name || display_name}
          />
        )}

        {/* ── Services / Offer ── */}
        {siteContent.offer && siteContent.offer.items && siteContent.offer.items.length > 0 && (
          <section id="services" className="py-20 md:py-28">
            <SectionLabel>What We Do</SectionLabel>
            <EditorialHeading>
              {renderItalicHeadline(siteContent.offer.title || `Services designed for you`)}
            </EditorialHeading>
            {siteContent.offer.description && (
              <p className="text-sm text-muted-foreground mt-4 max-w-xl leading-relaxed font-montserrat">
                {siteContent.offer.description}
              </p>
            )}

            <div className="mt-12 space-y-0 divide-y divide-border/20">
              {siteContent.offer.items.map((item, i) => (
                <div key={i} className="py-8 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-6">
                    <span className="text-2xl font-playfair text-muted-foreground/20 font-normal leading-none pt-1 select-none w-8 flex-shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-foreground font-montserrat tracking-tight">{item.name}</h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mt-2 leading-relaxed font-montserrat">{item.description}</p>
                      )}
                      {item.price && (
                        <p className="text-xs font-medium text-primary mt-3 font-montserrat tracking-wide">{item.price}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── ONE Signal — Editorial quote-style ── */}
        {assessment?.headline && (
          <PullQuote quote={assessment.headline} attribution="ONE Signal Assessment" />
        )}

        {/* ── Differentiators ── */}
        {siteContent.differentiators && siteContent.differentiators.items && siteContent.differentiators.items.length > 0 && (
          <section className="py-20 md:py-28">
            <SectionLabel>Why {firstName}</SectionLabel>
            <EditorialHeading>
              {renderItalicHeadline(siteContent.differentiators.title || `Not cookie cutter. Never.`)}
            </EditorialHeading>

            <ul className="mt-10 space-y-4">
              {siteContent.differentiators.items.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-foreground/30 mt-0.5">—</span>
                  <div>
                    <span className="text-sm font-medium text-foreground font-montserrat">{item.title}</span>
                    {item.description && (
                      <span className="text-sm text-muted-foreground font-montserrat ml-1">— {item.description}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Stats Row ── */}
        {stats.length > 0 && <StatsRow items={stats} />}

        {/* ── Strengths ── */}
        {assessment?.strengths && assessment.strengths.length > 0 && (
          <section className="py-20 md:py-28">
            <SectionLabel>Strengths</SectionLabel>
            <EditorialHeading>
              {renderItalicHeadline(`What sets ${firstName} apart`)}
            </EditorialHeading>

            <div className="mt-10 grid sm:grid-cols-2 gap-x-12 gap-y-6">
              {assessment.strengths.map((s: string, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-primary text-xs mt-1 flex-shrink-0">✦</span>
                  <p className="text-sm text-foreground/80 font-montserrat leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Expertise tags ── */}
        {(profileData.expertise?.length > 0 || profileData.can_offer?.length > 0) && (
          <section className="py-12 border-y border-border/20">
            <div className="flex flex-wrap gap-2">
              {profileData.expertise?.map((e: string) => (
                <span key={e} className="px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase bg-muted/40 text-muted-foreground border border-border/20 font-montserrat font-medium">{e}</span>
              ))}
              {profileData.can_offer?.map((o: string) => (
                <span key={o} className="px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase bg-primary/5 text-primary border border-primary/10 font-montserrat font-medium">{o}</span>
              ))}
            </div>
          </section>
        )}

        {/* ── Priorities (How It Works style) ── */}
        {siteContent.priorities && siteContent.priorities.length > 0 && (
          <section className="py-20 md:py-28">
            <SectionLabel>Priorities</SectionLabel>
            <EditorialHeading>
              {renderItalicHeadline(`The path forward`)}
            </EditorialHeading>

            <div className="mt-12 space-y-0 divide-y divide-border/20">
              {siteContent.priorities.map((p: string, i: number) => (
                <div key={i} className="py-6 first:pt-0 last:pb-0 flex items-start gap-6">
                  <span className="text-2xl font-playfair text-muted-foreground/20 font-normal leading-none pt-1 select-none w-6 flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-sm text-foreground font-montserrat leading-relaxed">{p}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Recommendations ── */}
        {siteContent.recommendations && siteContent.recommendations.length > 0 && (
          <section className="py-20 md:py-28">
            <SectionLabel>Next Steps</SectionLabel>
            <EditorialHeading>
              {renderItalicHeadline(`Recommended actions`)}
            </EditorialHeading>

            <div className="mt-10 space-y-6">
              {siteContent.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-4">
                  <ArrowRight className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-foreground font-montserrat">{rec.title}</p>
                    {rec.description && (
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed font-montserrat">{rec.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Location & Website ── */}
        {(location || country || website_url) && (
          <section className="py-16 border-t border-border/20">
            <div className="grid sm:grid-cols-2 gap-8">
              <LocationMap location={location} country={country} />
              {website_url && (
                <div>
                  <p className="text-[11px] tracking-[0.3em] uppercase text-muted-foreground/60 font-montserrat font-medium mb-4">Website</p>
                  <a 
                    href={website_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 py-4 border-b border-border/20 hover:border-primary/30 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-sm text-foreground font-montserrat group-hover:text-primary transition-colors">
                      {website_url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </span>
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            CTA SECTION — Minero-style contact block
            ══════════════════════════════════════════════════════════════ */}
        <section id="contact" className="py-20 md:py-28 text-center">
          <SectionLabel>Let's Begin</SectionLabel>
          <EditorialHeading className="mx-auto max-w-lg">
            {renderItalicHeadline(siteContent.cta?.headline || `Ready to connect with ${firstName}?`)}
          </EditorialHeading>
          {siteContent.cta?.body && (
            <p className="text-sm text-muted-foreground mt-4 max-w-md mx-auto leading-relaxed font-montserrat">
              {siteContent.cta.body}
            </p>
          )}
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            {(siteContent.cta?.button_url || siteContent.cta?.button_text) ? (
              <a
                href={siteContent.cta.button_url || '/get-started'}
                target={siteContent.cta.button_url ? '_blank' : undefined}
                rel={siteContent.cta.button_url ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-foreground text-background text-[11px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-foreground/90 transition-colors"
              >
                {siteContent.cta.button_text || 'Get in Touch'} <ArrowRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <Link
                to="/get-started"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-foreground text-background text-[11px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-foreground/90 transition-colors"
              >
                Join EBW.ONE <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            {siteContent.contact?.email && (
              <a
                href={`mailto:${siteContent.contact.email}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-border text-foreground text-[11px] tracking-[0.15em] uppercase font-montserrat font-medium hover:bg-muted/50 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
            )}
          </div>
        </section>

        {/* ── Command Center ── */}
        <section className="py-12 border-t border-border/20 text-center">
          <div className="flex justify-center mb-3">
            <OneSignal size="sm" />
          </div>
          <p className="text-[11px] text-muted-foreground/50 font-montserrat tracking-wide mb-4">
            {firstName}'s dashboard, BANXX wallet, and AI agents
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-[10px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-primary/90 transition-colors rounded-sm"
            >
              <Users className="w-3.5 h-3.5" /> Community
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/10 text-primary text-[10px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-primary/20 transition-colors rounded-sm"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Command Center
            </Link>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-border/40 text-muted-foreground text-[10px] tracking-[0.15em] uppercase font-montserrat font-medium hover:text-foreground transition-colors rounded-sm"
            >
              <Wallet className="w-3.5 h-3.5" /> BANXX Wallet
            </Link>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="py-8 text-center border-t border-border/10">
          <p className="text-[10px] text-muted-foreground/30 tracking-[0.25em] uppercase font-montserrat">
            Powered by EBW.ONE
          </p>
        </footer>
      </div>
    </div>
  );
}

// ─── Render headline with last 2-3 words in italic (Minero pattern) ─────────

function renderItalicHeadline(text: string) {
  const words = text.split(' ');
  if (words.length <= 2) return <em>{text}</em>;
  
  // Put last 2 words in italic
  const normalWords = words.slice(0, -2).join(' ');
  const italicWords = words.slice(-2).join(' ');
  
  return (
    <>
      {normalWords} <em>{italicWords}</em>
    </>
  );
}

// ─── Classic Profile Page ───────────────────────────────────────────────────

function ClassicProfilePage({ profileData }: { profileData: any }) {
  const {
    full_name, display_name, badge_level, belt_color,
    business_name, industry, location, country, bio,
    is_verified, expertise, can_offer, looking_for,
    certification_status, assessment, user_type,
    prior_experience_level, prior_experience_type,
    website_url,
  } = profileData;

  const certStatus = getCertificationLabel(certification_status);
  const publicBelt = getPublicBeltColor(belt_color, certification_status);
  const displayBelt = publicBelt;
  const entrepreneurType = mapUserType(prior_experience_type, user_type);
  const firstName = full_name?.split(' ')[0] || display_name || 'Member';

  const scores = assessment ? [
    { label: 'Vision', value: assessment.vision_score },
    { label: 'Current State', value: assessment.current_state_score },
    { label: 'Funding Readiness', value: assessment.funding_readiness_score },
    { label: 'Business Dev', value: assessment.business_development_score },
    { label: 'Deal Maker', value: assessment.deal_maker_score },
  ].filter(s => s.value != null) : [];

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${getBeltGradient(displayBelt)} opacity-[0.06]`} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
        
        <div className="relative container mx-auto px-6 pt-6 pb-16 max-w-3xl">
          <Button asChild variant="ghost" size="sm" className="mb-8 text-muted-foreground hover:text-foreground text-[11px] font-montserrat">
            <Link to="/"><ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back</Link>
          </Button>

          <div className="flex flex-col items-center text-center gap-5">
            <BadgeDisplay
              entrepreneurType={entrepreneurType}
              currentLevel={displayBelt}
              pastHighestLevel={prior_experience_level as BeltColor | null}
              size="lg"
            />
            
            <div className="space-y-2">
              <h1 className="font-playfair text-3xl md:text-4xl font-normal text-foreground">
                {full_name || display_name || 'EBW Member'}
              </h1>
              {business_name && (
                <p className="text-sm text-muted-foreground font-montserrat">{business_name}</p>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className={`px-3 py-1 text-[10px] font-semibold ${getBeltBadgeClass(displayBelt)} border font-montserrat tracking-wide`}>
                {getBadgeLabel(displayBelt, prior_experience_level as string | null)} Belt
              </span>
              <span className="px-3 py-1 text-[10px] font-medium text-muted-foreground bg-muted border border-border/40 font-montserrat tracking-wide">
                {certStatus}
              </span>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted-foreground/60 font-montserrat">
              {(location || country) && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {[location, country].filter(Boolean).join(', ')}
                </span>
              )}
              {industry && industry.length > 0 && (
                <span>· {industry.slice(0, 3).join(', ')}</span>
              )}
              {website_url && (
                <a href={website_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-foreground transition-colors">
                  · <Globe className="w-3 h-3" /> Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-3xl pb-16">
        {bio && (
          <section className="py-12 border-b border-border/20">
            <p className="text-sm text-muted-foreground leading-[1.8] font-montserrat">{bio}</p>
          </section>
        )}

        {assessment?.headline && (
          <PullQuote quote={assessment.headline} attribution="ONE Signal" />
        )}

        {scores.length > 0 && (
          <section className="py-12 border-b border-border/20">
            <SectionLabel>Assessment</SectionLabel>
            <div className="space-y-4 mt-6">
              {scores.map(({ label, value }) => (
                <div key={label}>
                  <div className="flex justify-between text-[11px] mb-1.5 font-montserrat">
                    <span className="text-foreground/70">{label}</span>
                    <span className="text-muted-foreground/50 font-mono">{value}/100</span>
                  </div>
                  <div className="h-1.5 bg-muted/50 overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${getBeltGradient(displayBelt)} transition-all duration-700`}
                      style={{ width: `${Math.min(value || 0, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        
        {(expertise?.length > 0 || can_offer?.length > 0) && (
          <section className="py-12 border-b border-border/20">
            <div className="flex flex-wrap gap-2">
              {expertise?.map((e: string) => (
                <span key={e} className="px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase bg-muted/40 text-muted-foreground border border-border/20 font-montserrat font-medium">{e}</span>
              ))}
              {can_offer?.map((o: string) => (
                <span key={o} className="px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase bg-primary/5 text-primary border border-primary/10 font-montserrat font-medium">{o}</span>
              ))}
            </div>
          </section>
        )}

        {assessment?.strengths && assessment.strengths.length > 0 && (
          <section className="py-16">
            <SectionLabel>Strengths</SectionLabel>
            <div className="space-y-3 mt-6">
              {assessment.strengths.map((s: string, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-primary text-xs mt-1">✦</span>
                  <p className="text-sm text-foreground/80 font-montserrat leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <LocationMap location={location} country={country} />

        {/* Actions */}
        <section className="py-12 text-center">
          <div className="flex justify-center mb-3">
            <OneSignal size="sm" />
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-4">
            <Link to="/discover" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-[10px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-primary/90 transition-colors">
              <Users className="w-3.5 h-3.5" /> Community
            </Link>
            <Link to="/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-foreground text-background text-[10px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-foreground/90 transition-colors">
              <LayoutDashboard className="w-3.5 h-3.5" /> Command Center
            </Link>
            <Link to="/wallet" className="inline-flex items-center gap-2 px-5 py-2.5 border border-foreground/20 text-foreground text-[10px] tracking-[0.15em] uppercase font-montserrat font-semibold hover:bg-foreground/5 transition-colors">
              <Wallet className="w-3.5 h-3.5" /> BANXX Wallet
            </Link>
          </div>
        </section>

        <footer className="py-6 text-center border-t border-border/10">
          <p className="text-[10px] text-muted-foreground/30 tracking-[0.25em] uppercase font-montserrat">
            Powered by EBW.ONE
          </p>
        </footer>
      </div>
    </div>
  );
}

// ─── Utilities ──────────────────────────────────────────────────────────────

function getTemplateGradient(template: string): string {
  const gradients: Record<string, string> = {
    consultant: 'from-blue-500 to-indigo-600',
    product: 'from-emerald-500 to-teal-600',
    creative: 'from-purple-500 to-pink-600',
    professional: 'from-gray-700 to-gray-900',
  };
  return gradients[template] || gradients.professional;
}

function getBeltGradient(belt: BeltColor): string {
  const gradients: Record<BeltColor, string> = {
    white: 'from-gray-300 to-gray-400',
    yellow: 'from-yellow-400 to-amber-500',
    orange: 'from-orange-400 to-red-500',
    green: 'from-emerald-400 to-teal-500',
    blue: 'from-blue-400 to-indigo-500',
    purple: 'from-purple-500 to-violet-600',
    black: 'from-gray-800 to-gray-950',
  };
  return gradients[belt] || gradients.white;
}

function getBeltBadgeClass(belt: BeltColor): string {
  const classes: Record<BeltColor, string> = {
    white: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    black: 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900',
  };
  return classes[belt] || classes.white;
}
