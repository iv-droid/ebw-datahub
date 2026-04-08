import { useEffect, useState } from 'react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { useEmbedMode } from '@/hooks/useEmbedMode';
import { ArrowRight, Sparkles, Building2, Users, Calendar, HeartHandshake, Zap, MessageSquare, Mic, Link2, Rocket, Shield, Clock, Database, Cpu, Gauge, TrendingUp, Calculator, X, GraduationCap, Users2, Bot, FileText, LayoutGrid, Award, Gift, Heart, ChevronDown, Globe, Search, Loader2, Mail, SearchCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { usePPPPricing, PPP_TIERS, COUNTRY_PPP_DATA } from '@/hooks/usePPPPricing';
import { useDynamicPricing } from '@/hooks/useDynamicPricing';
import oneBadge from '@/assets/one-badge.png';
import { LensToggle, LensType } from '@/components/pricing/LensToggle';
import { getSortedCompareRows, SECTION_HEADERS, CAPACITY_LABELS } from '@/constants/pricingLensConfig';

// Gift card amount options
const GIFT_CARD_OPTIONS = [
  { amount: 25, pack: 'Starter' },
  { amount: 50, pack: 'Boost' },
  { amount: 100, pack: 'Power' },
  { amount: 500, pack: 'Elite' },
  { amount: 1000, pack: 'Premium' },
];

// Default Stripe price IDs
const DEFAULT_STRIPE_PRICES = {
  GOLD: 'price_1Sf5PwLRbJoAZbgHX5kh155V',
  ROSE: 'price_1Sf5QHLRbJoAZbgH7EUM3QKg',
  BLACK: 'price_1Sf5QWLRbJoAZbgHwAOHeBJH',
  FULL_ASSESSMENT: 'price_1SwTo7LRbJoAZbgHTqOoIw88',
};

// Software-style usage limits per tier (softened for pre-launch)
const USAGE_LIMITS = {
  free: {
    credits: 50,
    aiChats: 50,
    voiceMinutes: 10,
    connections: 5,
    storage: '100 MB',
    onetv: 'April 2026',
    university: 'L1-2',
    rsvp: 'Watch Only',
    virtualCommunity: 'Public',
    blueprint: '—',
    oneboard: 'Basic',
    badge: 'L1-2 Only',
    investorSearches: '—',
    contactReveals: '—',
    investorIntros: '—',
  },
  starter: {
    credits: 75,
    aiChats: 75,
    voiceMinutes: 20,
    connections: 10,
    storage: '250 MB',
    onetv: 'April 2026',
    university: 'L1-2',
    rsvp: 'Watch Only',
    virtualCommunity: 'Starter',
    blueprint: '—',
    oneboard: 'Basic',
    badge: 'L1-2 Only',
    investorSearches: '—',
    contactReveals: '—',
    investorIntros: '—',
  },
  gold: {
    credits: 200,
    aiChats: 200,
    voiceMinutes: 60,
    connections: 25,
    storage: '1 GB',
    onetv: 'April 2026',
    university: 'L1-3',
    rsvp: 'Member',
    virtualCommunity: 'Gold',
    blueprint: 'Included',
    oneboard: 'Member',
    badge: 'Merit Based',
    investorSearches: 'By Tier',
    contactReveals: 'By Tier',
    investorIntros: 'By Tier',
  },
  rose: {
    credits: 500,
    aiChats: 500,
    voiceMinutes: 180,
    connections: 100,
    storage: '10 GB',
    onetv: 'April 2026',
    university: 'L1-5',
    rsvp: 'Prioritized',
    virtualCommunity: 'Rose',
    blueprint: 'Included',
    oneboard: 'Prioritized',
    badge: 'Merit Based',
    investorSearches: 'By Tier',
    contactReveals: 'By Tier',
    investorIntros: 'By Tier',
  },
  black: {
    credits: 2500,
    aiChats: 'Unlimited',
    voiceMinutes: 'Unlimited',
    connections: 'Unlimited',
    storage: '100 GB',
    onetv: 'April 2026',
    university: 'L1-7 + Grad',
    rsvp: 'VIP',
    virtualCommunity: 'Black',
    blueprint: 'Included',
    oneboard: 'VIP',
    badge: 'Merit Based',
    investorSearches: 'Unlimited',
    contactReveals: 'Priority',
    investorIntros: 'Priority',
  },
};

// Membership tier data with software-focused features
const MEMBERSHIP_TIERS = [
  {
    name: 'Free',
    price: 0,
    period: '/month',
    tier: null,
    tierKey: 'free' as const,
    cta: 'Start Free',
    description: 'For exploring the ecosystem. Get clarity on where you are.',
    usageHighlights: ['50 AI Credits/mo', '10 Voice Minutes', '5 Connections'],
    features: [
      'LITE Assessment',
      'White Badge Access',
      'Orange Badge Access',
      'University Levels #1-2',
      'Community Forum',
      'Basic ONE Board',
    ],
  },
  {
    name: 'Starter',
    price: 20,
    period: '/month',
    tier: 'STARTER' as const,
    tierKey: 'starter' as const,
    cta: 'Start Starter',
    description: 'For getting aligned with your goals',
    usageHighlights: ['75 AI Credits/mo', '20 Voice Minutes', '10 Connections'],
    features: [
      'LITE Assessment',
      'White Badge Access',
      'Orange Badge Access',
      'University Levels #1-2',
      'Community Forum',
      'Basic ONE Board',
    ],
  },
  {
    name: 'Gold',
    price: 59,
    period: '/month',
    tier: 'GOLD' as const,
    tierKey: 'gold' as const,
    cta: 'Start Gold',
    popular: true,
    description: 'For active builders ready to grow',
    usageHighlights: ['200 AI Credits/mo', 'Investor Access', '25 Connections'],
    features: [
      'Full Assessment & Blueprint',
      'Gold Badge Access',
      'Eligible for Certified Status',
      'University Levels #1-3',
      'ONETV Access (April 2026)',
      'Mentor IV AI Guidance',
    ],
  },
  {
    name: 'Rose',
    price: 197,
    period: '/month',
    tier: 'ROSE' as const,
    tierKey: 'rose' as const,
    cta: 'Start Rose',
    description: 'For scaling entrepreneurs accessing capital & contracts',
    usageHighlights: ['500 AI Credits/mo', 'Investor Access', '100 Connections'],
    features: [
      'Everything in Gold, plus ↓',
      'ROSE Card Access',
      'University Levels #1-5',
      'ONETV Hosting (April 2026)',
      'Advanced Deal Readiness (coming soon)',
      'Investor Intro Requests',
    ],
  },
  {
    name: 'Black',
    price: 497,
    period: '/month',
    tier: 'BLACK' as const,
    tierKey: 'black' as const,
    cta: 'Start Black',
    description: 'For serious deal makers and enterprise builders',
    usageHighlights: ['2,500 AI Credits/mo', '∞ Investor Searches', '∞ Connections'],
    features: [
      'Everything in Rose, plus ↓',
      'Black Card Access',
      'University #1-7 + Graduation',
      'Unlimited ONETV Hosting (April 2026)',
      'Priority Investor Access',
      'VIP Deal Flow (April 2026)',
    ],
  },
];

// Business/Enterprise tiers
const BUSINESS_TIERS = [
  {
    name: 'Scale',
    price: 497,
    period: '/month',
    description: 'For growing teams',
    cta: 'Choose Scale',
    usageHighlights: ['5 Team Seats', 'Shared Credits Pool', 'Custom Reporting'],
    features: [
      'Everything in Black',
      '5 Team Seats',
      'Self-Service Onboarding',
      'Custom Reporting',
    ],
  },
  {
    name: 'Insight',
    price: 1350,
    period: '/month',
    description: 'For organizations',
    cta: 'Choose Insight',
    usageHighlights: ['15 Team Seats', 'API Access', 'White-label'],
    features: [
      'Everything in Scale',
      '15 Team Seats',
      'API Access',
      'White-label Options',
    ],
  },
  {
    name: 'Enterprise',
    price: null,
    period: 'Custom pricing',
    description: 'For large enterprises',
    cta: 'Contact Us',
    usageHighlights: ['Unlimited Seats', 'Custom SLA', 'Mentor IV AI'],
    features: [
      'Everything in Business',
      'Unlimited Seats',
      'AI-Powered Guidance',
      'Custom Data Initiatives',
    ],
  },
];

// DFY Services
const DFY_SERVICES = [
  {
    name: 'ONEBOARD Premium OnBoarding',
    price: 497,
    description: 'Share your specifics. We build. Start earning. Link to Stripe (to receive payments) & your existing site (to amplify EBWONE as your sales partner) included.',
    icon: '🚀',
  },
  {
    name: 'Full Concierge Onboarding',
    price: 2997,
    description: 'White-glove setup: Assessment, Board, ONETV, and first campaign—all done for you.',
    icon: '🤝',
  },
];

// Live Events Categories
const LIVE_EVENTS = [
  {
    name: 'Chapter Access',
    priceRange: '$12 member\n$20 non-member',
    description: 'Base attendance fees (pricing may vary slightly by country). Check locally for any added fees for elevated experiences.',
    icon: Users,
  },
  {
    name: 'Workshops',
    priceRange: '$97 - $4,997',
    description: 'Half-day intensive sessions on specific growth topics.',
    icon: Calendar,
  },
  {
    name: 'Conferences',
    priceRange: '$197 - $8,997',
    description: 'Large-scale events with speakers, networking, and opportunities.',
    icon: Building2,
  },
  {
    name: 'Masterminds',
    priceRange: '$497 - $15,000',
    description: 'Multi-day immersive experiences with top entrepreneurs.',
    icon: Sparkles,
  },
];

// Capacity meter component
const CapacityMeter = ({ 
  label, 
  value, 
  icon: Icon, 
  isUnlimited = false 
}: { 
  label: string; 
  value: string | number; 
  icon: React.ElementType;
  isUnlimited?: boolean;
}) => (
  <div className="flex items-center gap-3 py-2">
    <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
      <Icon className="h-4 w-4 text-muted-foreground" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="font-montserrat text-sm font-medium text-foreground truncate">
        {label}
      </div>
    </div>
    <div className={`font-montserrat text-sm font-bold tabular-nums ${isUnlimited ? 'text-primary' : 'text-foreground'}`}>
      {isUnlimited ? '∞' : value}
    </div>
  </div>
);

const PricingPreview = () => {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [showSavingsModal, setShowSavingsModal] = useState(false);
  const [activeLens, setActiveLens] = useState<LensType>('anna');
  
  // Gift Card state
  const [selectedGiftAmount, setSelectedGiftAmount] = useState<number | null>(null);
  const [customGiftAmount, setCustomGiftAmount] = useState('');
  const [showGiftCardDialog, setShowGiftCardDialog] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [loadingGiftCard, setLoadingGiftCard] = useState(false);
  
  // Sponsor state
  const [showSponsorDialog, setShowSponsorDialog] = useState(false);
  const [sponsorTier, setSponsorTier] = useState<'GOLD' | 'ROSE' | 'BLACK'>('GOLD');
  const [sponsorIsAnonymous, setSponsorIsAnonymous] = useState(false);
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorEmail, setSponsorEmail] = useState('');
  const [sponsorMessage, setSponsorMessage] = useState('');
  const [sponsorRecipients, setSponsorRecipients] = useState<Array<{ name: string; email: string; country: string; countrySearch: string }>>([{ name: '', email: '', country: '', countrySearch: '' }]);
  const [loadingSponsor, setLoadingSponsor] = useState(false);

  // Calculate PPP-adjusted price for sponsored membership
  const getSponsorPrice = (tierName: 'GOLD' | 'ROSE' | 'BLACK', countryCode: string) => {
    const basePrice = { GOLD: 59, ROSE: 197, BLACK: 497 }[tierName];
    if (!countryCode) return basePrice;
    const countryData = COUNTRY_PPP_DATA[countryCode.toUpperCase()];
    if (!countryData) return basePrice;
    const tierInfo = PPP_TIERS[countryData.tier];
    return Math.round(basePrice * tierInfo.multiplier);
  };

  // Calculate total for all recipients with bulk discount
  const calculateSponsorTotal = () => {
    const validRecipients = sponsorRecipients.filter(r => r.name && r.email && r.country);
    
    let total = validRecipients.reduce((sum, recipient) => {
      return sum + getSponsorPrice(sponsorTier, recipient.country);
    }, 0);
    
    // Apply 15% discount for 5+ recipients
    const hasBulkDiscount = validRecipients.length >= 5;
    if (hasBulkDiscount) {
      total = Math.round(total * 0.85);
    }
    
    return { total, count: validRecipients.length, hasBulkDiscount };
  };

  const addSponsorRecipient = () => {
    setSponsorRecipients([...sponsorRecipients, { name: '', email: '', country: '', countrySearch: '' }]);
  };

  const removeSponsorRecipient = (index: number) => {
    if (sponsorRecipients.length > 1) {
      setSponsorRecipients(sponsorRecipients.filter((_, i) => i !== index));
    }
  };

  const updateSponsorRecipient = (index: number, field: 'name' | 'email' | 'country' | 'countrySearch', value: string) => {
    const updated = [...sponsorRecipients];
    updated[index] = { ...updated[index], [field]: value };
    setSponsorRecipients(updated);
  };

  const getFilteredCountriesForRecipient = (searchTerm: string) => {
    return Object.values(COUNTRY_PPP_DATA).filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 6);
  };

  const handleSponsorMembershipPurchase = async () => {
    const validRecipients = sponsorRecipients.filter(r => r.name && r.email && r.country);
    
    if (validRecipients.length === 0) {
      toast.error('Please add at least one recipient with name, email, and country');
      return;
    }

    if (!sponsorIsAnonymous && (!sponsorName || !sponsorEmail)) {
      toast.error('Please fill in your details or choose to remain anonymous');
      return;
    }

    setLoadingSponsor(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-sponsored-membership-checkout', {
        body: {
          membershipTier: sponsorTier,
          sponsorName: sponsorIsAnonymous ? 'Anonymous' : sponsorName,
          sponsorEmail: sponsorIsAnonymous ? '' : sponsorEmail,
          isAnonymous: sponsorIsAnonymous,
          recipients: validRecipients.map(r => ({
            name: r.name,
            email: r.email,
            country: r.country,
          })),
          giftMessage: sponsorMessage || undefined,
        },
      });

      if (error) throw error;

      if (data?.url) {
        setShowSponsorDialog(false);
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Sponsor membership checkout error:', error);
      toast.error('Failed to start checkout', {
        description: error.message || 'Please try again later.',
      });
    } finally {
      setLoadingSponsor(false);
    }
  };
  
  // PPP state
  const [pppOpen, setPppOpen] = useState(false);
  const [showCountrySearch, setShowCountrySearch] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const { isLoading: pppLoading, getAdjustedPrice, showPPPBadge, country, tier } = usePPPPricing();
  const { getPriceInDollars, getStripePriceId } = useDynamicPricing();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubscribe = async (tierKey: 'GOLD' | 'ROSE' | 'BLACK' | null, tierName: string) => {
    if (!tierKey) {
      // Free tier - go to lite assessment
      navigate('/assessment/lite');
      return;
    }

    if (!user) {
      toast.info('Please sign in to subscribe');
      navigate('/auth');
      return;
    }

    setLoadingPlan(tierName);

    try {
      const priceId = getStripePriceId(tierKey) || DEFAULT_STRIPE_PRICES[tierKey];
      
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId,
          mode: 'subscription',
          productType: 'membership',
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast.error('Failed to start checkout');
      console.error(err);
    } finally {
      setLoadingPlan(null);
    }
  };

  const formatPrice = (basePrice: number) => {
    const adjusted = getAdjustedPrice(basePrice);
    return {
      original: basePrice,
      adjusted,
      hasDiscount: adjusted < basePrice,
    };
  };

  const handleGiftCardClick = () => {
    if (!selectedGiftAmount && !customGiftAmount) {
      toast.info('Please select a gift card amount');
      return;
    }
    setShowGiftCardDialog(true);
  };

  const handleGiftCardPurchase = async () => {
    if (!recipientEmail || !recipientName || !senderName) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setLoadingGiftCard(true);
    try {
      const amount = selectedGiftAmount || parseInt(customGiftAmount);
      const { data, error } = await supabase.functions.invoke('create-gift-checkout', {
        body: {
          amount,
          senderName,
          recipientName,
          recipientEmail,
          giftMessage,
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast.error('Failed to create gift card checkout');
      console.error(err);
    } finally {
      setLoadingGiftCard(false);
    }
  };

  // Feature icon component using ONE badge
  const FeatureIcon = () => (
    <img 
      src={oneBadge} 
      alt="" 
      className="w-4 h-4 shrink-0 mt-0.5 opacity-70 grayscale"
    />
  );

  const isEmbed = useEmbedMode();

  return (
    <div className="min-h-screen bg-background">
      {!isEmbed && <UniversalNavbar />}

      {/* Hero Section */}
      <section className="pt-20 pb-4 lg:pt-28 lg:pb-6">
        <div className="container max-w-6xl">
          <h1 className="font-montserrat text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-2">
            Start where you are. Scale as you grow.
          </h1>
          <p className="font-montserrat font-light text-base md:text-lg text-muted-foreground max-w-3xl mb-1">
            Every tier unlocks deeper access to AI-powered mentorship, capital AND contract pathways, and a global builder network.
          </p>
          <p className="font-montserrat text-sm text-primary font-medium">
            Start for free. Upgrade only when you need more.
          </p>
          {!pppLoading && showPPPBadge && (
            <div className="mt-3">
              <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                <Sparkles className="h-3 w-3 mr-1" />
                {Math.round(tier.discount * 100)}% discount for {country.name}
              </Badge>
            </div>
          )}
        </div>
      </section>

      {/* Membership Tiers - Compact Cards */}
      <section className="pb-8">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 max-w-6xl mx-auto">
            {MEMBERSHIP_TIERS.map((membership) => {
              const isSelected = selectedTier === membership.name;
              const priceData = membership.price ? formatPrice(
                membership.tier ? getPriceInDollars(membership.tier) : membership.price
              ) : null;
              
              return (
                <div
                  key={membership.name}
                  className="flex flex-col cursor-pointer"
                  onClick={() => setSelectedTier(membership.name)}
                >
                  <div
                    className={`group relative rounded-xl overflow-hidden transition-all duration-300 p-4 ${
                      isSelected 
                        ? 'bg-gradient-to-br from-primary/90 to-accent/90 shadow-xl ring-2 ring-primary/50' 
                        : 'bg-[hsl(220,8%,92%)] hover:bg-[hsl(220,8%,88%)]'
                    }`}
                  >
                    {membership.popular && (
                      <Badge 
                        className={`absolute top-2 right-2 text-[10px] ${
                          isSelected 
                            ? 'bg-white/20 text-white border-white/30' 
                            : 'bg-primary/10 text-primary border-primary/20'
                        }`}
                      >
                        Popular
                      </Badge>
                    )}

                    <div className="relative z-10">
                      <h3 className={`font-montserrat text-lg font-bold mb-0.5 ${
                        isSelected ? 'text-white' : 'text-foreground'
                      }`}>
                        {membership.name}
                      </h3>
                      <p className={`font-montserrat font-light text-[11px] mb-3 leading-tight ${
                        isSelected ? 'text-white/70' : 'text-muted-foreground'
                      }`}>
                        {membership.description}
                      </p>

                      <div className={isSelected ? 'text-white' : 'text-foreground'}>
                        {priceData ? (
                          <div className="flex items-baseline gap-1">
                            {priceData.hasDiscount && (
                              <span className="text-xs line-through opacity-50">${priceData.original}</span>
                            )}
                            <span className="font-montserrat text-2xl font-bold">${priceData.adjusted}</span>
                            <span className="font-montserrat font-light text-xs opacity-70">{membership.period}</span>
                          </div>
                        ) : (
                          <div className="flex items-baseline gap-1">
                            <span className="font-montserrat text-2xl font-bold">$0</span>
                            <span className="font-montserrat font-light text-xs opacity-70">{membership.period}</span>
                          </div>
                        )}
                      </div>

                      <div className={`mt-3 pt-3 border-t ${isSelected ? 'border-white/20' : 'border-foreground/10'}`}>
                        {membership.usageHighlights.map((highlight, i) => (
                          <div 
                            key={i}
                            className={`font-montserrat text-[11px] font-medium ${
                              isSelected ? 'text-white/90' : 'text-foreground/80'
                            }`}
                          >
                            {highlight}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button 
                    size="sm"
                    className={`w-full mt-2 font-montserrat text-sm ${
                      isSelected 
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                        : 'bg-foreground text-background hover:bg-foreground/90'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSubscribe(membership.tier, membership.name);
                    }}
                    disabled={loadingPlan === membership.name}
                  >
                    {loadingPlan === membership.name ? 'Loading...' : membership.cta}
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              );
            })}
          </div>

          {/* Scroll to compare prompt */}
          <div className="mt-6 text-center">
            <button
              onClick={() => document.getElementById('compare-plans')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 font-montserrat text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronDown className="h-4 w-4 animate-bounce" />
              Scroll down to compare all benefits included
              <ChevronDown className="h-4 w-4 animate-bounce" />
            </button>
          </div>
        </div>
      </section>

      {/* Full Assessment & ONEBlueprint Promo Bar */}
      <section className="py-8">
        <div className="container max-w-5xl">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border border-primary/20 p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-montserrat text-xl md:text-2xl font-bold mb-2">
                  Full Assessment & ONEBlueprint
                </h3>
                <p className="font-montserrat font-light text-muted-foreground mb-3">
                  Purchase à la carte for <span className="font-semibold text-foreground">$197</span>, or pay upfront with a membership and your monthly fees reduce accordingly.
                </p>
                <button
                  onClick={() => setShowSavingsModal(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-montserrat font-medium text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
                >
                  <Calculator className="h-4 w-4" />
                  Show me what my monthly fee will be
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  variant="outline" 
                  className="font-montserrat gap-2"
                  onClick={() => navigate('/assessment/prep')}
                >
                  Learn More
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button 
                  className="font-montserrat bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                  onClick={async () => {
                    if (!user) {
                      toast.info('Please sign in to purchase');
                      navigate('/auth');
                      return;
                    }
                    try {
                      const { data, error } = await supabase.functions.invoke('create-checkout', {
                        body: {
                          priceId: DEFAULT_STRIPE_PRICES.FULL_ASSESSMENT,
                          mode: 'payment',
                          productType: 'assessment',
                        },
                      });
                      if (error) throw error;
                      if (data?.url) window.location.href = data.url;
                    } catch (err) {
                      toast.error('Failed to start checkout');
                    }
                  }}
                >
                  Get Assessment — $197
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Assessment Savings Modal */}
      <Dialog open={showSavingsModal} onOpenChange={setShowSavingsModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-montserrat text-xl font-bold">
              Your Monthly Fee with Assessment Upfront
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="font-montserrat font-light text-sm text-muted-foreground">
              When you purchase the Full Assessment ($197) upfront, the value is applied to reduce your monthly membership fees:
            </p>
            
            <div className="space-y-3">
              {/* Gold */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border">
                <div>
                  <div className="font-montserrat font-semibold">Gold</div>
                  <div className="font-montserrat text-xs text-muted-foreground">Was $59/mo</div>
                </div>
                <div className="text-right">
                  <div className="font-montserrat text-2xl font-bold text-primary">$43</div>
                  <div className="font-montserrat text-xs text-green-600">Save $16/mo</div>
                </div>
              </div>
              
              {/* Rose */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border">
                <div>
                  <div className="font-montserrat font-semibold">Rose</div>
                  <div className="font-montserrat text-xs text-muted-foreground">Was $197/mo</div>
                </div>
                <div className="text-right">
                  <div className="font-montserrat text-2xl font-bold text-primary">$181</div>
                  <div className="font-montserrat text-xs text-green-600">Save $16/mo</div>
                </div>
              </div>
              
              {/* Black */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border">
                <div>
                  <div className="font-montserrat font-semibold">Black</div>
                  <div className="font-montserrat text-xs text-muted-foreground">Was $497/mo</div>
                </div>
                <div className="text-right">
                  <div className="font-montserrat text-2xl font-bold text-primary">$481</div>
                  <div className="font-montserrat text-xs text-green-600">Save $16/mo</div>
                </div>
              </div>
            </div>
            
            <p className="font-montserrat text-xs text-muted-foreground text-center pt-2">
              *Savings calculated by spreading $197 assessment over 12 months (~$16/mo)
            </p>
            
            <Button 
              className="w-full font-montserrat"
              onClick={() => setShowSavingsModal(false)}
            >
              Got It!
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Lens Toggle + Feature Comparison Table */}
      <LensToggle activeLens={activeLens} onLensChange={setActiveLens} />
      <section id="compare-plans" className="py-16 bg-muted/20">
        <div className="container max-w-5xl">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-montserrat text-3xl md:text-4xl font-bold">Compare Plans</h2>
            <Badge 
              variant="outline" 
              className={`font-montserrat text-xs ${
                activeLens === 'anna' 
                  ? 'bg-blue-50 text-blue-700 border-blue-200' 
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {activeLens === 'anna' ? "Anna's Lens" : "Emra's Lens"}
            </Badge>
          </div>
          <p className="font-montserrat font-light text-muted-foreground mb-8">
            All plans include BANXX earning potential—the more active you are, the more credits you earn.
          </p>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="py-4 px-4 text-left font-montserrat font-semibold text-sm">Feature</th>
                  <th className="py-4 px-4 text-center font-montserrat font-semibold text-sm">Free</th>
                  <th className="py-4 px-4 text-center font-montserrat font-semibold text-sm">Starter</th>
                  <th className="py-4 px-4 text-center font-montserrat font-semibold text-sm bg-primary/5">Gold</th>
                  <th className="py-4 px-4 text-center font-montserrat font-semibold text-sm">Rose</th>
                  <th className="py-4 px-4 text-center font-montserrat font-semibold text-sm">Black</th>
                </tr>
              </thead>
              <tbody className="font-montserrat text-sm">
                {getSortedCompareRows(activeLens).map((row, index) => (
                  <tr key={row.feature} className="border-b">
                    <td className="py-3 px-4 font-medium">{row.feature}</td>
                    <td className={`py-3 px-4 text-center ${row.free === '—' ? 'text-muted-foreground' : ''}`}>
                      {row.free}
                    </td>
                    <td className={`py-3 px-4 text-center ${row.starter === '—' ? 'text-muted-foreground' : ''}`}>
                      {row.starter}
                    </td>
                    <td className={`py-3 px-4 text-center bg-primary/5 ${index === 0 ? 'font-bold' : ''}`}>
                      {row.gold}
                    </td>
                    <td className="py-3 px-4 text-center">{row.rose}</td>
                    <td className={`py-3 px-4 text-center ${row.black === '∞' || row.black.includes('VIP') || row.black.includes('Grad') ? 'text-primary font-bold' : ''}`}>
                      {row.black}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* For Businesses Section */}
      <section className="py-16">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {/* Header Column */}
            <div className="flex flex-col justify-center">
              <Badge className="w-fit mb-3 bg-muted text-muted-foreground border-muted-foreground/20 font-montserrat">
                Teams & Enterprise
              </Badge>
              <h2 className="font-montserrat text-3xl md:text-4xl font-bold mb-2">
                For<br />Businesses
              </h2>
              <p className="font-montserrat font-light text-sm text-muted-foreground">
                Shared capacity pools, team management, and enterprise features.
              </p>
            </div>

            {/* Business Tiers */}
            {BUSINESS_TIERS.map((biz) => (
              <div
                key={biz.name}
                className="flex flex-col"
              >
                {/* Card Visual */}
                <div
                  className="group relative rounded-xl bg-[hsl(220,8%,92%)] hover:bg-[hsl(220,8%,88%)] overflow-hidden transition-all duration-300 p-5"
                >
                  {/* Holographic Hover Effect */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.3) 30%, rgba(255,255,255,0.1) 40%, transparent 50%, transparent 70%, rgba(255,255,255,0.2) 80%, transparent 90%)',
                      backgroundSize: '200% 100%',
                      animation: 'holographic 2s ease-in-out infinite',
                    }}
                  />

                  <div className="relative z-10">
                    <h3 className="font-montserrat text-xl font-bold text-foreground mb-1">
                      {biz.name}
                    </h3>
                    <p className="font-montserrat font-light text-xs text-muted-foreground mb-4">
                      {biz.description}
                    </p>

                    {biz.price ? (
                      <div className="flex items-baseline gap-1">
                        <span className="font-montserrat text-2xl font-bold text-foreground">
                          ${biz.price.toLocaleString()}
                        </span>
                        <span className="font-montserrat font-light text-sm text-muted-foreground">
                          {biz.period}
                        </span>
                      </div>
                    ) : (
                      <span className="font-montserrat text-lg font-medium text-foreground">
                        {biz.period}
                      </span>
                    )}

                    {/* Usage Highlights */}
                    <div className="mt-4 pt-4 border-t border-foreground/10">
                      <div className="grid grid-cols-1 gap-1">
                        {biz.usageHighlights.map((highlight, i) => (
                          <div 
                            key={i}
                            className="font-montserrat text-xs font-medium text-foreground/80"
                          >
                            {highlight}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <Button 
                  className="w-full mt-4 font-montserrat bg-foreground text-background hover:bg-foreground/90"
                  onClick={() => {
                    if (biz.name === 'Enterprise') {
                      window.open('https://www.ebwnetworks.com', '_blank');
                    } else {
                      toast.info('Contact us for business plans');
                    }
                  }}
                >
                  {biz.cta}
                </Button>

                {/* Features */}
                <div className="mt-6 space-y-2">
                  {biz.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <FeatureIcon />
                      <span className="font-montserrat font-light text-sm text-foreground">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DFY Services Section */}
      <section className="py-16 bg-muted/30">
        <div className="container max-w-5xl">
          <p className="font-montserrat text-lg text-primary font-medium mb-2">Want Us to Take It Off Your Plate?</p>
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold mb-3">Onboarding Done-for-You Services</h2>
          <p className="font-montserrat font-light text-muted-foreground mb-8 max-w-2xl">
            Our team will set everything up so you can focus on growing your business and earning.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {DFY_SERVICES.map((service) => (
              <div key={service.name} className="flex gap-4 p-6 rounded-xl border bg-card hover:shadow-md transition-shadow">
                <div className="text-3xl">{service.icon}</div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-montserrat font-semibold">{service.name}</h3>
                    <span className="font-montserrat text-lg font-bold whitespace-nowrap">${service.price.toLocaleString()}</span>
                  </div>
                  <p className="font-montserrat font-light text-sm text-muted-foreground">{service.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Button variant="outline" className="gap-2 font-montserrat">
              Schedule a Consultation
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>


      {/* List on ONEBOARD / ONETV Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold mb-3">
            List on The ONEBOARD / Host a Show on ONETV
          </h2>
          <p className="font-montserrat font-light text-muted-foreground mb-6 text-lg">
            Leverage EBW's Reach, Brand & Trust to Grow Your Impact and Your Sales
          </p>
          <div className="bg-card rounded-xl border p-8">
            <p className="font-montserrat font-light text-foreground leading-relaxed">
              We earn when you earn. EBW's platform and processing fees are <span className="font-semibold text-primary">20%</span> for when you get selected and hired as an Expert (virtual call) and we earn <span className="font-semibold text-primary">20%</span> as your affiliate when shoppers click through to purchase on your site.
            </p>
            <div className="mt-6 pt-6 border-t">
              <Badge variant="outline" className="font-montserrat">
                Available to Members
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Member Benefits Section - Simplified */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-bold">ONE Member Preferred Access & Savings: We Got You.</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We're securing preferred pricing and trusted partners across financial services, legal & insurance, 
                  healthcare & wellness, technology, childcare, and travel.
                </p>
                <p className="text-sm text-muted-foreground/70 mb-6">
                  Coming soon — Members will be notified as benefits go live.
                </p>
                <Button 
                  variant="default" 
                  className="gap-2"
                  onClick={() => navigate('/benefits')}
                >
                  View Member Benefits
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Collapsible: Global PPP Pricing */}
      <section id="global-accessibility" className="py-12">
        <div className="container">
          <Collapsible open={pppOpen} onOpenChange={setPppOpen} className="max-w-4xl mx-auto">
            <CollapsibleTrigger className="flex items-center justify-between w-full p-6 bg-card rounded-xl border hover:bg-accent/10 transition-colors">
              <div className="text-left">
                <h3 className="text-xl font-bold">🌍 Global Accessibility (PPP Pricing)</h3>
                <p className="text-sm text-muted-foreground">Fair pricing based on local purchasing power</p>
              </div>
              <ChevronDown className={`h-5 w-5 transition-transform ${pppOpen ? 'rotate-180' : ''}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-4">
              <div className="bg-card rounded-xl border p-6">
                <p className="text-muted-foreground mb-6">
                  We believe everyone deserves access regardless of where they live. Our prices automatically adjust 
                  based on your country's purchasing power. This ensures the same relative value for members globally.
                </p>

                {/* Current user's pricing */}
                {!pppLoading && (
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <Globe className="h-5 w-5 text-primary" />
                      <span className="font-semibold">Your Location: {country.name}</span>
                      {showPPPBadge && (
                        <Badge variant="secondary" className="bg-green-500/20 text-green-700">
                          {Math.round(tier.discount * 100)}% discount
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {showPPPBadge 
                        ? `You're seeing discounted prices adjusted for ${country.name}'s purchasing power.`
                        : `You're in a Tier 1 country and seeing standard pricing.`
                      }
                    </p>
                  </div>
                )}

                {/* Tier breakdown */}
                <h4 className="font-semibold mb-4">How PPP Tiers Work</h4>
                <div className="grid md:grid-cols-5 gap-3 mb-6">
                  {Object.entries(PPP_TIERS).map(([tierNum, tierData]) => (
                    <div 
                      key={tierNum} 
                      className={`p-3 rounded-lg border text-center ${
                        country.tier === parseInt(tierNum) ? 'border-primary bg-primary/5' : ''
                      }`}
                    >
                      <div className="font-bold text-lg">
                        {tierData.discount === 0 ? 'List Price' : `${Math.round(tierData.discount * 100)}% Off`}
                      </div>
                      <div className="text-xs text-muted-foreground">{tierData.name}</div>
                    </div>
                  ))}
                </div>

                {/* Example countries */}
                <div className="grid md:grid-cols-5 gap-3 text-xs">
                  <div>
                    <p className="font-medium mb-1">Tier 1 Examples</p>
                    <p className="text-muted-foreground">US, UAE, Bahrain, Brunei, Austria, Australia</p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Tier 2 Examples</p>
                    <p className="text-muted-foreground">France, Spain, Germany, Canada, Japan, South Korea</p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Tier 3 Examples</p>
                    <p className="text-muted-foreground">Malaysia, Kazakhstan, Poland, Mexico, Turkey</p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Tier 4 Examples</p>
                    <p className="text-muted-foreground">Bosnia, Brazil, Indonesia, Philippines, Ukraine</p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Tier 5 Examples</p>
                    <p className="text-muted-foreground">Liberia, India, Nigeria, Kenya, Pakistan</p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground text-center mt-6">
                  💡 Remember! If money is an issue, gain access by earning enough BANXX credits through engagement (building value) and the assessment & memberships become <strong>free</strong>.
                </p>

                {/* Country Search */}
                <div className="mt-8 pt-6 border-t">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowCountrySearch(!showCountrySearch)}
                    className="w-full mb-2 gap-2"
                  >
                    <Search className="h-4 w-4" />
                    Find Your Country's Pricing
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mb-4">
                    Pricing will be reflected automatically when you checkout.
                  </p>
                  
                  {showCountrySearch && (
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Search for your country..."
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      
                      {countrySearch.length >= 2 && (
                        <div className="max-h-64 overflow-y-auto space-y-2">
                          {Object.values(COUNTRY_PPP_DATA)
                            .filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()))
                            .slice(0, 10)
                            .map((countryData) => {
                              const tierInfo = PPP_TIERS[countryData.tier];
                              const goldPrice = Math.round(59 * tierInfo.multiplier);
                              const rosePrice = Math.round(197 * tierInfo.multiplier);
                              const blackPrice = Math.round(497 * tierInfo.multiplier);
                              const assessmentPrice = Math.round(197 * tierInfo.multiplier);
                              
                              return (
                                <div 
                                  key={countryData.code} 
                                  className="p-4 rounded-lg border bg-background hover:bg-accent/10 transition-colors"
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-semibold">{countryData.name}</span>
                                    {countryData.tier > 1 && (
                                      <Badge variant="secondary" className="bg-green-500/20 text-green-700">
                                        {Math.round(tierInfo.discount * 100)}% off
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                                    <div>
                                      <span className="text-muted-foreground">Assessment:</span>
                                      <span className="ml-1 font-medium">${assessmentPrice}/yr</span>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">GOLD:</span>
                                      <span className="ml-1 font-medium">${goldPrice}/mo</span>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">ROSE:</span>
                                      <span className="ml-1 font-medium">${rosePrice}/mo</span>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">BLACK:</span>
                                      <span className="ml-1 font-medium">${blackPrice}/mo</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          {Object.values(COUNTRY_PPP_DATA)
                            .filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()))
                            .length === 0 && (
                            <p className="text-center text-muted-foreground py-4">
                              Country not found. Contact us for pricing in your region.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </section>

      {/* BANXX Gift Card Section */}
      <section className="py-8">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-rose-500 to-pink-600 rounded-xl p-6 text-white shadow-lg">
              <div className="flex flex-col lg:flex-row items-center gap-6">
                <div className="shrink-0 bg-white/20 rounded-lg p-4">
                  <Gift className="h-10 w-10 text-white" />
                </div>
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="font-bold text-xl mb-2">Buy a BANXX Gift Card!</h3>
                  <p className="text-white/90 text-sm mb-4">
                    Buy the gift of personalized access to opportunity for the ONE(s) you love.
                  </p>
                  
                  {/* Amount Selection */}
                  <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-4">
                    {GIFT_CARD_OPTIONS.map((option) => (
                      <button
                        key={option.amount}
                        onClick={() => {
                          setSelectedGiftAmount(option.amount);
                          setCustomGiftAmount('');
                        }}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                          selectedGiftAmount === option.amount
                            ? 'bg-white text-rose-600 shadow-md'
                            : 'bg-white/20 hover:bg-white/30 text-white'
                        }`}
                      >
                        ${option.amount}
                      </button>
                    ))}
                    <div className="flex items-center gap-2">
                      <span className="text-white/80 text-sm">or</span>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-600 font-semibold">$</span>
                        <input
                          type="number"
                          min="5"
                          placeholder="Other"
                          value={customGiftAmount}
                          onChange={(e) => {
                            setCustomGiftAmount(e.target.value);
                            setSelectedGiftAmount(null);
                          }}
                          className="w-24 pl-7 pr-3 py-2 rounded-lg bg-white text-rose-600 font-semibold placeholder:text-rose-300 focus:outline-none focus:ring-2 focus:ring-white/50"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  <Button 
                    size="lg"
                    variant="secondary"
                    onClick={() => window.open('https://giftcards.banxx.ai', '_blank')}
                    className="bg-white text-rose-600 hover:bg-white/90 font-semibold shadow-md"
                  >
                    <span className="animate-[pulse_1s_ease-in-out_infinite] mr-2">❤️</span>
                    Buy Gift Card
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sponsor a Membership Section */}
      <section className="py-8">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-xl p-6 text-white shadow-lg">
              <div className="flex flex-col lg:flex-row items-center gap-6">
                <div className="shrink-0 bg-white/20 rounded-lg p-4">
                  <Heart className="h-10 w-10 text-white" />
                </div>
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="font-bold text-xl mb-2">Sponsor Someone (or Your Innovation Team!) You Mentor, Care About and/or Love! 💝</h3>
                  <p className="text-white/90 text-sm mb-2">
                    Give the gift of a Monthly Membership to one person or your entire team. 
                    Perfect for dads, parents, mentors, and leaders investing in their team's entrepreneurial journey.
                  </p>
                  <p className="text-white/70 text-xs">
                    PPP pricing applies based on recipient's location. <strong>15% discount for 5+ memberships!</strong>
                  </p>
                </div>
                <div className="shrink-0">
                  <Button 
                    size="lg"
                    variant="secondary"
                    onClick={() => setShowSponsorDialog(true)}
                    className="bg-white text-purple-700 hover:bg-white/90 font-semibold shadow-md"
                  >
                    <Users className="mr-2 h-5 w-5" />
                    Sponsor a Membership
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philanthropist & Donor Section */}
      <section className="py-12 bg-gradient-to-r from-amber-50 to-rose-50 dark:from-amber-950/20 dark:to-rose-950/20 border-y border-amber-200 dark:border-amber-800">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 flex items-center justify-center">
                <Heart className="h-8 w-8 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-3">For Philanthropists and Donors</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Make a group donation of $10,000 USD or more to the EBW Foundation 501(c)(3) to fund deserving scholarships for memberships — 
              and <span className="font-semibold text-foreground">EBW ONE will match your gift!</span> Great for 
              creating impact, leaving a legacy, and changing the lives of those in your church, your alma mater, 
              community and beyond!
            </p>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Not sure where (location(s)) to apply your gift? The EBW Foundation team is here and ready, happy to help you!
            </p>
            <Button
              size="lg"
              className="gap-2 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white"
              onClick={() => window.open('https://www.ebwfoundation.org', '_blank')}
            >
              <Gift className="h-5 w-5" />
              Learn More & Create a Gift
              <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="text-xs text-muted-foreground mt-4">
              Donations are tax-deductible through The EBW Foundation
            </p>
          </div>
        </div>
      </section>

      {/* Public-Private Sponsorships Section */}
      <section className="py-16">
        <div className="container max-w-4xl text-center">
          <HeartHandshake className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold mb-3">Public-Private Sponsorships</h2>
          <p className="font-montserrat font-light text-muted-foreground mb-8 max-w-2xl mx-auto">
            Partner with The ONE Network for larger-scale initiatives, visibility, and impact.
          </p>
          <Link to="/enterprise">
            <Button variant="outline" className="gap-2 font-montserrat">
              Explore Sponsorship Opportunities
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Gift Card Dialog */}
      <Dialog open={showGiftCardDialog} onOpenChange={setShowGiftCardDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-rose-500" />
              Send a BANXX Gift Card
            </DialogTitle>
            <DialogDescription>
              Fill in the details below to send the gift of personalized access to opportunity.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="bg-rose-50 rounded-lg p-3 text-center">
              <p className="text-sm text-rose-600">
                Gift Card Amount: <span className="font-bold text-lg">${selectedGiftAmount || customGiftAmount}</span>
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="senderName">Your Name *</Label>
              <Input
                id="senderName"
                placeholder="Your name"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="recipientName">Recipient's Name *</Label>
              <Input
                id="recipientName"
                placeholder="Who is this gift for?"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="recipientEmail">Recipient's Email *</Label>
              <Input
                id="recipientEmail"
                type="email"
                placeholder="recipient@email.com"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="giftMessage">Personal Message (optional)</Label>
              <Textarea
                id="giftMessage"
                placeholder="Write a heartfelt message..."
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowGiftCardDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleGiftCardPurchase}
              disabled={loadingGiftCard || !recipientEmail || !recipientName || !senderName}
              className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700"
            >
              {loadingGiftCard ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Send Gift Card
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sponsor Membership Dialog */}
      <Dialog open={showSponsorDialog} onOpenChange={setShowSponsorDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-purple-600" />
              Sponsor Memberships
            </DialogTitle>
            <DialogDescription>
              Gift monthly memberships to people you're mentoring or care about. Add multiple recipients and get 15% off for 5+!
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Membership Tier Selection */}
            <div className="space-y-2">
              <Label>Select Membership Tier *</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['GOLD', 'ROSE', 'BLACK'] as const).map((tierOption) => {
                  const basePrice = { GOLD: 59, ROSE: 197, BLACK: 497 }[tierOption];
                  const tierColors = {
                    GOLD: 'border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30',
                    ROSE: 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950/30',
                    BLACK: 'border-gray-800 bg-gray-100 text-gray-800 dark:bg-gray-900',
                  };
                  return (
                    <button
                      key={tierOption}
                      type="button"
                      onClick={() => setSponsorTier(tierOption)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        sponsorTier === tierOption 
                          ? `${tierColors[tierOption]} ring-2 ring-offset-2 ring-purple-500` 
                          : 'border-border bg-card hover:bg-accent/10'
                      }`}
                    >
                      <div className="font-bold">{tierOption}</div>
                      <div className="text-xs">
                        <span>${basePrice}</span>
                        <span className="text-muted-foreground">/mo each</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sponsor Info */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Your Information</h4>
              
              <div className="flex items-center space-x-2 mb-4">
                <Checkbox 
                  id="anonymous" 
                  checked={sponsorIsAnonymous}
                  onCheckedChange={(checked) => setSponsorIsAnonymous(checked === true)}
                />
                <Label htmlFor="anonymous" className="text-sm font-normal cursor-pointer">
                  Remain anonymous (your identity won't be revealed to recipients)
                </Label>
              </div>
              
              {!sponsorIsAnonymous && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="sponsorName">Your Name *</Label>
                    <Input
                      id="sponsorName"
                      placeholder="Your full name"
                      value={sponsorName}
                      onChange={(e) => setSponsorName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sponsorEmail">Your Email *</Label>
                    <Input
                      id="sponsorEmail"
                      type="email"
                      placeholder="your@email.com"
                      value={sponsorEmail}
                      onChange={(e) => setSponsorEmail(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Recipients */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Recipients ({sponsorRecipients.length})</h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSponsorRecipient}
                  className="gap-1"
                >
                  <Users className="h-4 w-4" />
                  Add Recipient
                </Button>
              </div>
              
              {sponsorRecipients.length >= 5 && (
                <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4">
                  <p className="text-sm text-green-700 dark:text-green-400 font-medium">
                    🎉 15% bulk discount applied for 5+ recipients!
                  </p>
                </div>
              )}
              
              <div className="space-y-4">
                {sponsorRecipients.map((recipient, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-card relative">
                    {sponsorRecipients.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSponsorRecipient(index)}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        ×
                      </button>
                    )}
                    <div className="text-xs text-muted-foreground mb-2">Recipient {index + 1}</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Name *</Label>
                        <Input
                          placeholder="Recipient's name"
                          value={recipient.name}
                          onChange={(e) => updateSponsorRecipient(index, 'name', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Email *</Label>
                        <Input
                          type="email"
                          placeholder="recipient@email.com"
                          value={recipient.email}
                          onChange={(e) => updateSponsorRecipient(index, 'email', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Country *</Label>
                        <div className="relative">
                          <Input
                            placeholder="Search country..."
                            value={recipient.countrySearch}
                            onChange={(e) => {
                              updateSponsorRecipient(index, 'countrySearch', e.target.value);
                              if (e.target.value === '') {
                                updateSponsorRecipient(index, 'country', '');
                              }
                            }}
                          />
                          {recipient.countrySearch.length >= 1 && !recipient.country && (
                            <div className="absolute z-20 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-40 overflow-y-auto">
                              {getFilteredCountriesForRecipient(recipient.countrySearch).map((c) => {
                                const tierInfo = PPP_TIERS[c.tier];
                                return (
                                  <button
                                    key={c.code}
                                    type="button"
                                    onClick={() => {
                                      updateSponsorRecipient(index, 'country', c.code);
                                      updateSponsorRecipient(index, 'countrySearch', c.name);
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-sm hover:bg-accent/10 flex items-center justify-between"
                                  >
                                    <span>{c.name}</span>
                                    {c.tier > 1 && (
                                      <Badge variant="secondary" className="bg-green-500/20 text-green-700 text-[10px]">
                                        {Math.round(tierInfo.discount * 100)}% off
                                      </Badge>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          {recipient.country && (
                            <button
                              type="button"
                              onClick={() => {
                                updateSponsorRecipient(index, 'country', '');
                                updateSponsorRecipient(index, 'countrySearch', '');
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              ×
                            </button>
                          )}
                        </div>
                        {recipient.country && (
                          <p className="text-[10px] text-green-600">
                            ${getSponsorPrice(sponsorTier, recipient.country)}/mo
                            {COUNTRY_PPP_DATA[recipient.country]?.tier > 1 && ' (PPP adjusted)'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
                
            <div className="space-y-2">
              <Label htmlFor="sponsorMessage">Personal Message (optional)</Label>
              <Textarea
                id="sponsorMessage"
                placeholder="Write a heartfelt message to accompany the gift..."
                value={sponsorMessage}
                onChange={(e) => setSponsorMessage(e.target.value)}
                rows={2}
              />
            </div>

            {/* Price Summary */}
            {(() => {
              const { total, count, hasBulkDiscount } = calculateSponsorTotal();
              if (count === 0) return null;
              return (
                <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">{count} × {sponsorTier} Monthly Membership{count > 1 ? 's' : ''}</span>
                      {hasBulkDiscount && (
                        <span className="ml-2 text-xs text-green-600 font-medium">(15% bulk discount!)</span>
                      )}
                    </div>
                    <span className="text-xl font-bold text-purple-700 dark:text-purple-400">
                      ${total}/year
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowSponsorDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSponsorMembershipPurchase}
              disabled={
                loadingSponsor || 
                sponsorRecipients.filter(r => r.name && r.email && r.country).length === 0 ||
                (!sponsorIsAnonymous && (!sponsorName || !sponsorEmail))
              }
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800"
            >
              {loadingSponsor ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Heart className="mr-2 h-4 w-4" />
                  Sponsor {sponsorRecipients.filter(r => r.name && r.email && r.country).length} Membership{sponsorRecipients.filter(r => r.name && r.email && r.country).length !== 1 ? 's' : ''}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {!isEmbed && <Footer />}
    </div>
  );
};

export default PricingPreview;
