import { useEffect, useState } from 'react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Check, Zap, Crown, TrendingUp, Gem, ChevronDown, Loader2, Wrench, ArrowLeft, Globe, Sparkles, Search, ChevronDownCircle, ArrowRight, Gift, Mail, Heart, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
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
import { AssessmentConfirmDialog } from '@/components/AssessmentConfirmDialog';


// Card images
import goldCard from '@/assets/cards/gold-card.png';
import roseCard from '@/assets/cards/rose-card.png';
import blackCard from '@/assets/cards/black-card.png';

// Default Stripe price IDs (fallback if dynamic pricing fails)
const DEFAULT_STRIPE_PRICES = {
  GOLD: 'price_1Sf5PwLRbJoAZbgHX5kh155V',
  ROSE: 'price_1Sf5QHLRbJoAZbgH7EUM3QKg',
  BLACK: 'price_1Sf5QWLRbJoAZbgHwAOHeBJH',
  FULL_ASSESSMENT: 'price_1SwTo7LRbJoAZbgHTqOoIw88',
};

// Helper to get referrer code from URL or sessionStorage
const getReferrerCode = (): string | null => {
  // Check URL first
  const urlParams = new URLSearchParams(window.location.search);
  const refFromUrl = urlParams.get('ref');
  if (refFromUrl) {
    sessionStorage.setItem('ebw_referrer_code', refFromUrl);
    return refFromUrl;
  }
  // Fall back to sessionStorage
  return sessionStorage.getItem('ebw_referrer_code');
};

// Base card configurations (prices and priceIds are set dynamically)
const BASE_ACCESS_CARDS = [
  {
    name: 'FREE',
    subtitle: null,
    basePrice: 0,
    period: '/month',
    color: 'border-border',
    headerBg: 'bg-muted/50',
    cardImage: null,
    tier: null as 'GOLD' | 'ROSE' | 'BLACK' | null,
    features: [
      'Complete Create your ONE Signal: 5 minute LITE Assessment (White Badge eligibility)',
      'Activate your ONE Signal: Request Invitation. (Orange Badge eligibility)',
      'Gain access to and begin building your custom ONELOVE (Growth Builder) Dashboard.',
      'Also includes:',
      'Get your BANXX account and start earning',
      'Receive an invitation code to earn credits',
      'Access 24/7 Mentor IV',
      'Join FREE Facebook Community',
      'Access ONE Network general community',
      'List on ONEBoard (free tier)',
    ],
    cta: 'Start by Getting Your ONE Signal Free',
    popular: false,
  },
  {
    name: 'GOLD',
    subtitle: 'Card',
    basePrice: 59,
    period: '/month',
    color: 'border-yellow-500',
    headerBg: 'bg-gradient-to-br from-yellow-100 to-yellow-50',
    cardImage: goldCard,
    tier: 'GOLD' as 'GOLD' | 'ROSE' | 'BLACK' | null,
    features: [
      'Everything in FREE, plus:',
      'Full Assessment & ONE Blueprint included',
      'Build your custom profile and projects to help you maximize your brand, marketing, sales and opportunity matches inside and out of The ONE Network.',
      'Also includes:',
      'Access to The ONE University: A BRIDGE to Making the Impossible, Possible Levels #1-3 (College-level Masterclasses). Receive certification upon successful completion from each College.',
      'Priority ONE Board listing',
      'Virtual learning accelerators',
      'Virtual and live chapter meeting access (in person fees may apply per location - check the chapter information before you go)',
      'Monthly virtual coaching calls',
      'Host up to four shows a year (once a quarter) on ONETV to build your brand awareness and drive sales',
    ],
    cta: 'Upgrade to GOLD',
    popular: true,
  },
  {
    name: 'ROSE',
    subtitle: 'Card',
    basePrice: 197,
    period: '/month',
    color: 'border-rose-400',
    headerBg: 'bg-gradient-to-br from-rose-100 to-rose-50',
    cardImage: roseCard,
    tier: 'ROSE' as 'GOLD' | 'ROSE' | 'BLACK' | null,
    features: [
      'Everything in GOLD, plus:',
      'Advance features to your custom profile and projects to help you maximize your brand, marketing, sales and opportunity matches inside and out of The ONE Network.',
      'Also includes:',
      'Access to The ONE University: A BRIDGE to Making the Impossible, Possible Levels #1-5 (College-level Masterclasses). Receive certification upon successful completion from each College.',
      'Deal Maker Mindset training',
      'Investor pitch preparation',
      'Featured ONEBoard placement',
      'Dedicated virtual ROSE group calls',
      'Prioritized investor introductions as your ONE Badge qualifies',
      'Host up to one show/month on ONETV to build your brand awareness and drive sales',
    ],
    cta: 'Upgrade to ROSE',
    popular: false,
  },
  {
    name: 'BLACK',
    subtitle: 'Card',
    basePrice: 497,
    period: '/month',
    color: 'border-gray-800',
    headerBg: 'bg-gradient-to-br from-gray-200 to-gray-100',
    cardImage: blackCard,
    tier: 'BLACK' as 'GOLD' | 'ROSE' | 'BLACK' | null,
    features: [
      'Everything in ROSE, plus:',
      'Pro features to your custom profile and projects to help you maximize your brand, marketing, sales and opportunity matches inside and out of The ONE Network.',
      'Also includes:',
      'Access to The ONE University: A BRIDGE to Making the Impossible, Possible Levels #1-7 (College-level Masterclasses). Receive certification upon successful completion from each College. At the end of Level 7- you will be eligible to receive The ONE University Graduation Certification.',
      'Private 1:1 strategy calls with members of our ONE Expert team (choose based on need)',
      'Prioritized concierge support',
      'Prioritized Executive & Investor introductions',
      'Billion Dollar Funders Circle (BDFC) Accelerator & Pitch Competition (ONE Badge must be qualified and/or be invited to participate)',
      'Exit strategy guidance',
      'Host unlimited shows on ONETV to build your brand awareness and drive sales',
    ],
    cta: 'Upgrade to BLACK',
    popular: false,
    requirementNotice: "In line with EBW.ONE's ethos of give and then ask, we require all Black Card holders to give back by hosting at least one, one-hour virtual mentoring session per year (Zoom is fine) to mentor those coming up after you. By purchasing, you acknowledge and agree to these terms. You will work with a member of our ONE Expert team to schedule topic(s) and time(s) that work for you. Thank you for joining us in lifting others to achieve!",
  },
  {
    name: 'ENTERPRISE',
    subtitle: null,
    basePrice: null,
    period: 'pricing',
    credits: 'Unlimited credits',
    color: 'border-primary',
    headerBg: 'bg-gradient-to-br from-primary/10 to-primary/5',
    cardImage: null,
    tier: null as 'GOLD' | 'ROSE' | 'BLACK' | null,
    features: [
      'Everything in BLACK, plus:',
      'Multi-seat team access',
      'White-label options',
      'Custom network building',
      'Dedicated account manager',
      'API & integration access',
      'Custom reporting & analytics',
    ],
    cta: 'Contact Us',
    popular: false,
  },
];

const GIFT_CARD_OPTIONS = [
  { amount: 25, priceId: 'price_1Smb2gLRbJoAZbgHMq25G7Te' },
  { amount: 50, priceId: 'price_1Smb33LRbJoAZbgHpPIjR5vM' },
  { amount: 100, priceId: 'price_1Smb3YLRbJoAZbgHrN5GiIjU' },
  { amount: 500, priceId: 'price_1Smb42LRbJoAZbgHvMtre97x' },
  { amount: 1000, priceId: 'price_1Smb4wLRbJoAZbgHnj2kK9LY' },
];

const Pricing = () => {
  const [pppOpen, setPppOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountrySearch, setShowCountrySearch] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [showAssessmentConfirm, setShowAssessmentConfirm] = useState(false);
  const [selectedGiftAmount, setSelectedGiftAmount] = useState<number | null>(null);
  const [customGiftAmount, setCustomGiftAmount] = useState('');
  const [loadingGiftCard, setLoadingGiftCard] = useState(false);
  const [showGiftCardDialog, setShowGiftCardDialog] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  
  // Sponsor Membership state
  const [showSponsorDialog, setShowSponsorDialog] = useState(false);
  const [sponsorTier, setSponsorTier] = useState<'GOLD' | 'ROSE' | 'BLACK'>('GOLD');
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorEmail, setSponsorEmail] = useState('');
  const [sponsorIsAnonymous, setSponsorIsAnonymous] = useState(false);
  const [sponsorRecipients, setSponsorRecipients] = useState<Array<{name: string; email: string; country: string; countrySearch: string}>>([
    { name: '', email: '', country: '', countrySearch: '' }
  ]);
  const [sponsorMessage, setSponsorMessage] = useState('');
  const [loadingSponsor, setLoadingSponsor] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // PPP Pricing hook - detects country and calculates discounts
  const { isLoading: pppLoading, country, tier, getAdjustedPrice, showPPPBadge } = usePPPPricing();
  
  // Dynamic pricing from ecosystem_config
  const { pricing, isLoading: pricingLoading, getPriceInDollars, getStripePriceId } = useDynamicPricing();

  // Build access cards with dynamic pricing
  const accessCards = BASE_ACCESS_CARDS.map(card => ({
    ...card,
    price: card.basePrice === null ? 'Custom' : `$${card.tier ? getPriceInDollars(card.tier) : card.basePrice}`,
    priceId: card.tier ? (getStripePriceId(card.tier) || DEFAULT_STRIPE_PRICES[card.tier]) : null,
  }));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Helper to format price with PPP adjustment
  const formatPriceWithPPP = (basePrice: number): { original: string; adjusted: string; hasDiscount: boolean } => {
    const adjustedPrice = getAdjustedPrice(basePrice);
    return {
      original: `$${basePrice}`,
      adjusted: `$${adjustedPrice}`,
      hasDiscount: adjustedPrice < basePrice
    };
  };

  const handleSubscribe = async (card: typeof accessCards[number]) => {
    // Free tier - redirect to get started
    if (!card.priceId) {
      if (card.name === 'ENTERPRISE') {
        window.location.href = 'mailto:enterprise@ebw.one?subject=Enterprise%20Inquiry';
        return;
      }
      navigate('/assessment/lite');
      return;
    }

    // Paid tiers - require auth
    if (!user) {
      toast.info('Please sign in to subscribe', {
        description: "You'll be redirected to complete your subscription after signing in.",
      });
      navigate('/auth');
      return;
    }

    setLoadingPlan(card.name);

    try {
      // Get referrer code from sessionStorage (captured from URL)
      const referrerCode = getReferrerCode();

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId: card.priceId, mode: 'subscription', referrerCode },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error('Failed to start checkout', {
        description: error.message || 'Please try again later.',
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  // Opens the confirmation dialog first
  const handleAssessmentClick = () => {
    // Require auth for assessment purchase
    if (!user) {
      toast.info('Please sign in to purchase', {
        description: "You'll be redirected to complete your purchase after signing in.",
      });
      navigate('/auth');
      return;
    }
    setShowAssessmentConfirm(true);
  };

  // Actually processes the checkout after confirmation
  const handleAssessmentCheckout = async () => {
    setShowAssessmentConfirm(false);
    setLoadingAssessment(true);

    try {
      const referrerCode = getReferrerCode();

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { 
          priceId: getStripePriceId('FULL_ASSESSMENT') || DEFAULT_STRIPE_PRICES.FULL_ASSESSMENT, 
          mode: 'payment', 
          referrerCode,
          productType: 'assessment'
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Assessment checkout error:', error);
      toast.error('Failed to start checkout', {
        description: error.message || 'Please try again later.',
      });
    } finally {
      setLoadingAssessment(false);
    }
  };

  const handleGiftCardClick = () => {
    const amount = selectedGiftAmount || (customGiftAmount ? parseInt(customGiftAmount) : null);
    
    if (!amount || amount < 5) {
      toast.error('Please select or enter a valid amount (minimum $5)');
      return;
    }
    
    setShowGiftCardDialog(true);
  };

  const handleGiftCardPurchase = async () => {
    const amount = selectedGiftAmount || (customGiftAmount ? parseInt(customGiftAmount) : null);
    
    if (!amount || amount < 5) {
      toast.error('Please select or enter a valid amount (minimum $5)');
      return;
    }

    if (!recipientEmail || !recipientName || !senderName) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoadingGiftCard(true);

    try {
      // Find matching price ID for preset amounts
      const presetOption = GIFT_CARD_OPTIONS.find(opt => opt.amount === amount);
      
      const { data, error } = await supabase.functions.invoke('create-gift-card-checkout', {
        body: { 
          amount: amount * 100, // Convert to cents
          priceId: presetOption?.priceId || null,
          recipientEmail,
          recipientName,
          senderName,
          giftMessage: giftMessage || undefined,
        },
      });

      if (error) throw error;

      if (data?.url) {
        setShowGiftCardDialog(false);
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Gift card checkout error:', error);
      toast.error('Failed to start checkout', {
        description: error.message || 'Please try again later.',
      });
    } finally {
      setLoadingGiftCard(false);
    }
  };

  // Calculate PPP-adjusted price for sponsored membership
  const getSponsorPrice = (tierName: 'GOLD' | 'ROSE' | 'BLACK', countryCode: string) => {
    const basePrice = getPriceInDollars(tierName);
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

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />

      {/* Hero Section with Orange CTA */}
      <section className="relative py-12 lg:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto pt-16">

            {/* Valentine's CTA Banner */}
            <div className="text-center mb-6">
              <Link 
                to="/banxx"
                className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-primary/20 px-5 py-2.5 rounded-full shadow-md hover:shadow-lg hover:bg-white transition-all group"
              >
                <span className="text-[10px] animate-[pulse_1s_ease-in-out_infinite]">❤️</span>
                <span className="text-muted-foreground text-[10px] tracking-wide">Buy BANXX Gift Cards for the ONE(s) you love this Valentine's Day!</span>
                <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                Get Involved Today!
              </h1>
              <p className="text-lg text-muted-foreground">
                Choose Your Access Level, and upgrade to pay for exact capacity you and/or your team need to reach your goals.
              </p>
            </div>

            {/* International Pricing Note moved up */}

            {/* International Pricing Note */}
            <div className="text-center mb-4">
              <p className="text-sm text-muted-foreground mb-2">
                🌍 If you are outside of the United States, scroll below to see pricing for your country.
              </p>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => document.getElementById('ppp-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="gap-1 text-primary"
              >
                <ChevronDownCircle className="h-4 w-4" />
                View International Pricing
              </Button>
            </div>
            
            {/* PPP Banner */}
            {!pppLoading && showPPPBadge && (
              <div className="text-center">
                <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 text-sm">
                  <Globe className="h-4 w-4 text-green-600" />
                  <span className="text-green-700 dark:text-green-400">
                    <strong>{Math.round(tier.discount * 100)}% PPP discount</strong> applied for {country.name}
                  </span>
                  <Sparkles className="h-4 w-4 text-green-600" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Access Cards - PRIMARY FOCUS */}
      <section className="py-8 pb-16">
        <div className="container">
          <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-6 max-w-7xl mx-auto">
            {accessCards.map((card) => (
              <div
                key={card.name}
                className={`relative flex flex-col rounded-xl border-2 ${card.color} bg-card overflow-hidden ${
                  card.popular ? 'ring-2 ring-primary shadow-xl' : ''
                }`}
              >
                {card.popular && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                    Most Popular
                  </div>
                )}

                <div className={`p-6 text-center ${card.headerBg}`}>
                  {card.cardImage ? (
                    <img 
                      src={card.cardImage} 
                      alt={`${card.name} card`} 
                      className="w-full max-w-[160px] mx-auto mb-3 rounded-lg shadow-md"
                    />
                  ) : null}
                  <h3 className="text-2xl font-bold">{card.name}</h3>
                  {card.subtitle && (
                    <span className="text-sm text-muted-foreground">{card.subtitle}</span>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  {/* Price display with PPP */}
                  {(() => {
                    const basePrice = card.price === '$0' ? 0 : card.price === 'Custom' ? null : parseInt(card.price.replace('$', ''));
                    if (basePrice === null) {
                      return (
                        <div className="text-center mb-4">
                          <span className="text-4xl font-bold">{card.price}</span>
                          <span className="text-muted-foreground">{card.period}</span>
                        </div>
                      );
                    }
                    if (basePrice === 0) {
                      return (
                        <div className="text-center mb-4">
                          <span className="text-4xl font-bold">$0</span>
                          <span className="text-muted-foreground">{card.period}</span>
                        </div>
                      );
                    }
                    const { original, adjusted, hasDiscount } = formatPriceWithPPP(basePrice);
                    return (
                      <div className="text-center mb-4">
                        {hasDiscount ? (
                          <>
                            <div className="text-sm text-muted-foreground line-through mb-1">{original}</div>
                            <span className="text-4xl font-bold text-green-600">{adjusted}</span>
                            <span className="text-muted-foreground">{card.period}</span>
                          </>
                        ) : (
                          <>
                            <span className="text-4xl font-bold">{original}</span>
                            <span className="text-muted-foreground">{card.period}</span>
                          </>
                        )}
                      </div>
                    );
                  })()}

                  

                  <ul className="space-y-3 flex-1 mb-6">
                    {card.features.map((feature, i) => {
                      const isAlsoIncludes = feature === 'Also includes:';
                      const alsoIncludesIndex = card.features.findIndex(f => f === 'Also includes:');
                      const shouldIndent = alsoIncludesIndex !== -1 && i > alsoIncludesIndex;

                      return (
                        <li key={i} className={`flex items-start gap-2 text-sm ${shouldIndent ? 'pl-4' : ''}`}>
                          {!isAlsoIncludes && <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />}
                          <span className={isAlsoIncludes ? 'font-semibold text-muted-foreground' : ''}>
                            {feature}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* BLACK Card Requirement Notice */}
                  {(card as any).requirementNotice && (
                    <p className="text-xs text-orange-500 mb-4 leading-relaxed">
                      {(card as any).requirementNotice}
                    </p>
                  )}

                  <Button
                    className="w-full"
                    variant={card.popular ? 'default' : 'outline'}
                    onClick={() => handleSubscribe(card)}
                    disabled={loadingPlan === card.name}
                  >
                    {loadingPlan === card.name ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      card.cta
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Full Assessment Action Block - Below monthly options */}
      <section className="py-8">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-5 text-white shadow-lg">
              <div className="flex flex-col lg:flex-row items-center gap-4">
                <div className="shrink-0 bg-white/20 rounded-lg p-3">
                  <Gem className="h-7 w-7 text-white" />
                </div>
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="font-bold text-lg mb-1">Full Assessment & Your ONE Blueprint</h3>
                  <p className="text-white/90 text-sm">
                    Gain Certified Status and get your customized ONE Blueprint which includes 40+ pages of curated mindset, growth, and a recommended 12-month business strategy and gameplan overview based off where you are today and where you seek to go. Renews annually to provide an up-to-date Certification and 12-month strategy based on progress. (You can choose to go at your pace and upgrade during the year as anything changes in your business during the year).
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2 shrink-0">
                  {(() => {
                    const basePrice = 197;
                    const adjustedPrice = getAdjustedPrice(basePrice);
                    const hasDiscount = adjustedPrice < basePrice;
                    return (
                      <>
                        {hasDiscount && (
                          <span className="text-white/60 text-sm line-through">${basePrice}/Annual</span>
                        )}
                        <span className="text-2xl font-bold">${adjustedPrice}<span className="text-sm font-normal">/Annual</span></span>
                      </>
                    );
                  })()}
                  <span className="text-xs text-white font-bold">or 1,000 BANXX credits</span>
                  <span className="text-xs text-white font-bold">FREE with GOLD+</span>
                  <Button 
                    size="sm"
                    variant="secondary"
                    onClick={handleAssessmentClick}
                    disabled={loadingAssessment}
                    className="mt-1 bg-white text-orange-600 hover:bg-white/90 font-semibold"
                  >
                    {loadingAssessment ? (
                      <>
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      'Buy Now'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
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
                    onClick={handleGiftCardClick}
                    disabled={!selectedGiftAmount && !customGiftAmount}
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
                    Give the gift of an Annual Membership to one person or your entire team. 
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



      {/* Additional Member Benefits Section */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-bold">Additional Member Benefits</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground leading-relaxed mb-6">
                  EBW.ONE, "The ONE Network", are a federated enterprise, community, and global financial ecosystem 
                  designed to help our members and partners access, build, and scale successfully in the final frontier 
                  of the global economy. By leveraging our collective purchasing power and brand, 
                  EBW advocates for and secures trusted world-class solutions with aligned partners at preferred 
                  pricing for our member community.
                </p>
                <Button 
                  variant="default" 
                  className="gap-2"
                  onClick={() => window.open('/benefits', '_blank')}
                >
                  Click here to learn more
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Collapsible: Global PPP Pricing */}
      <section id="ppp-section" className="py-12">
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

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Begin with our free assessment and earn your first badge. Upgrade anytime.
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate('/assessment/lite')}
          >
            Start Free Assessment
          </Button>
        </div>
      </section>

      {/* Assessment Confirmation Dialog */}
      <AssessmentConfirmDialog
        open={showAssessmentConfirm}
        onOpenChange={setShowAssessmentConfirm}
        onConfirm={handleAssessmentCheckout}
        isGoldPlus={false}
        adjustedPrice={getAdjustedPrice(197)}
      />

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
              Gift annual memberships to people you're mentoring or care about. Add multiple recipients and get 10% off for 5+!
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
                        <span className="text-muted-foreground">/yr each</span>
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
                            ${getSponsorPrice(sponsorTier, recipient.country)}/yr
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
                      <span className="font-medium">{count} × {sponsorTier} Annual Membership{count > 1 ? 's' : ''}</span>
                      {hasBulkDiscount && (
                        <span className="ml-2 text-xs text-green-600 font-medium">(10% bulk discount!)</span>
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
    </div>
  );
};

export default Pricing;
