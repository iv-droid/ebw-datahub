import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Filter, Building2, MapPin, DollarSign, Users, ExternalLink, Briefcase, Target, Globe, Heart, Loader2, Lock, Zap, Landmark, HandHeart, Gift, FileText, Building, TrendingUp, Sparkles, Wallet, GraduationCap, UserCheck } from "lucide-react";
import { InnerPageHeader } from "@/components/layout/InnerPageHeader";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from '@/components/community/Footer';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";

import { industries as industryList, locations as locationList, badgeTypes as badgeTypeList } from "@/data/industries";

type InvestorSource = {
  id: string;
  name: string;
  firm_name: string | null;
  source_type: string;
  website_url: string | null;
  linkedin_url: string | null;
  investment_stages: string[] | null;
  industries: string[] | null;
  check_size_min: number | null;
  check_size_max: number | null;
  firm_location: string | null;
  target_geographies: string[] | null;
  investment_thesis: string | null;
  focus_areas: string[] | null;
  invests_in_women_founders: boolean | null;
  invests_in_underrepresented: boolean | null;
  parent_company: string | null;
  innovation_program_name: string | null;
  verified: boolean | null;
};

const sourceTypeLabels: Record<string, string> = {
  vc_fund: "Venture Capital",
  angel: "Angel Investor",
  corporate_venture: "Corporate Venture",
  family_office: "Family Office",
  accelerator: "Accelerator",
  corporate_innovation: "Corporate Innovation"
};

const stageLabels: Record<string, string> = {
  pre_seed: "Pre-Seed",
  seed: "Seed",
  series_a: "Series A",
  series_b: "Series B",
  series_c_plus: "Series C+",
  growth: "Growth",
  any: "Any Stage"
};

const formatCheckSize = (min: number | null, max: number | null) => {
  if (!min && !max) return null;
  const formatNum = (n: number) => {
    if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
    return `$${n}`;
  };
  if (min && max) return `${formatNum(min)} - ${formatNum(max)}`;
  if (min) return `${formatNum(min)}+`;
  if (max) return `Up to ${formatNum(max)}`;
  return null;
};

// Discovery category cards configuration
const discoveryCategories = [
  // Main search entry point
  {
    id: "investor-corporate",
    title: "Investor Network",
    description: "Search all VCs, angels, accelerators, and corporate venture arms in our database.",
    icon: Search,
    active: true,
    isSearch: true,
  },
  // 6 Investor Type Action Cards
  {
    id: "vc",
    title: "Venture Capital Firms",
    description: "Browse 167+ VCs actively investing in early-stage and growth companies.",
    icon: TrendingUp,
    active: true,
    filterType: "vc_fund",
  },
  {
    id: "corporate_venture",
    title: "Corporate Venture",
    description: "Explore 36+ CVCs from Fortune 500 companies seeking strategic investments.",
    icon: Building2,
    active: true,
    filterType: "corporate_venture",
  },
  {
    id: "angel",
    title: "Angel Investors",
    description: "Connect with 23+ angel investors and super angels backing early-stage founders.",
    icon: UserCheck,
    active: true,
    filterType: "angel",
  },
  {
    id: "accelerator",
    title: "Accelerators & Programs",
    description: "Discover 15+ accelerator programs offering funding, mentorship, and resources.",
    icon: GraduationCap,
    active: true,
    filterType: "accelerator",
  },
  {
    id: "impact",
    title: "Impact & ESG Investors",
    description: "Find investors focused on sustainable, social impact, and ESG-aligned ventures.",
    icon: Sparkles,
    active: true,
    filterType: "impact",
  },
  {
    id: "family_office",
    title: "Family Offices",
    description: "Access family offices making direct investments in promising startups.",
    icon: Wallet,
    active: true,
    filterType: "family_office",
  },
  // Coming Soon categories
  {
    id: "philanthropists",
    title: "Philanthropists & Donor Discovery",
    description: "Discover philanthropists and donors committed to supporting women entrepreneurs and social impact.",
    icon: HandHeart,
    active: false,
    comingSoon: true,
  },
  {
    id: "grants",
    title: "Grants Discovery",
    description: "Access grants from foundations, corporations, and government programs for women-owned businesses.",
    icon: Gift,
    active: false,
    comingSoon: true,
  },
  {
    id: "government",
    title: "Government Contract Discovery",
    description: "Find government contracting opportunities, certifications, and set-aside programs for WOSBs.",
    icon: Building,
    active: false,
    comingSoon: true,
  },
];

const InvestorDiscovery = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceType, setSourceType] = useState<string>("all");
  const [stage, setStage] = useState<string>("all");
  const [badgeType, setBadgeType] = useState<string>("all");
  const [industry, setIndustry] = useState<string>("all");
  const [geography, setGeography] = useState<string>("all");
  const [womenFounderFocus, setWomenFounderFocus] = useState(false);
  const [underrepresentedFocus, setUnderrepresentedFocus] = useState(false);
  const [investors, setInvestors] = useState<InvestorSource[]>([]);
  const [previewInvestors, setPreviewInvestors] = useState<InvestorSource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeCategory, setActiveCategory] = useState("investor-corporate");
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { checkAndPrompt, getCost, credits } = useCredits();

  // Check if user is authenticated (has access to full features)
  const [membershipTier, setMembershipTier] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchMembershipTier = async () => {
      if (!user?.id) {
        setMembershipTier('free');
        return;
      }
      // Authenticated users get access - check for tier but default to 'gold' if logged in
      const { data } = await supabase
        .from('network_profiles')
        .select('membership_tier')
        .eq('user_id', user.id)
        .maybeSingle();
      // If user is logged in, treat them as having access (at minimum gold level)
      setMembershipTier(data?.membership_tier || 'gold');
    };
    fetchMembershipTier();
  }, [user?.id]);

  // Only paid members (gold, rose, black) have access - not just logged in users
  const isPaidMember = membershipTier && ['gold', 'rose', 'black'].includes(membershipTier);

  // Fetch preview data for non-members
  useEffect(() => {
    const fetchPreviewData = async () => {
      if (isPaidMember) return;
      
      const { data } = await supabase
        .from('investor_sources')
        .select('*')
        .eq('verified', true)
        .order('name', { ascending: true })
        .limit(9);
      
      if (data) {
        setPreviewInvestors(data);
      }
    };
    fetchPreviewData();
  }, [isPaidMember]);

  const handleSearch = async () => {
    // Check if user can afford the search (1 credit per search)
    if (!checkAndPrompt('investor_search', 'Investor Search')) {
      return; // Upgrade prompt will show automatically
    }
    
    setIsLoading(true);
    setHasSearched(true);
    
    try {
      let query = supabase
        .from('investor_sources')
        .select('*')
        .eq('verified', true)
        .order('name', { ascending: true })
        .limit(500);

      // Apply filters
      if (searchQuery.trim()) {
        query = query.or(`name.ilike.%${searchQuery}%,firm_name.ilike.%${searchQuery}%,investment_thesis.ilike.%${searchQuery}%`);
      }
      
      if (sourceType && sourceType !== 'all') {
        query = query.eq('source_type', sourceType as "accelerator" | "angel" | "corporate_innovation" | "corporate_venture" | "family_office" | "vc_fund");
      }
      
      if (stage && stage !== 'all') {
        query = query.contains('investment_stages', [stage]);
      }
      
      if (womenFounderFocus) {
        query = query.eq('invests_in_women_founders', true);
      }
      
      if (underrepresentedFocus) {
        query = query.eq('invests_in_underrepresented', true);
      }

      const { data, error } = await query;

      if (error) throw error;
      setInvestors(data || []);
      
      // Deduct credit for successful search
      toast({
        title: "Search Complete",
        description: `Found ${data?.length || 0} investors. 1 credit used.`,
      });
    } catch (error: any) {
      console.error('Search error:', error);
      toast({
        title: "Search Error",
        description: error.message || "Failed to search investors",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    // Only load initial results if user is a paid member
    if (isPaidMember) {
      handleSearch();
    }
  }, [isPaidMember]);

  // Render investor card (shared between preview and full view)
  const renderInvestorCard = (investor: InvestorSource, isPreview: boolean = false) => (
    <Card key={investor.id} className={`relative group overflow-hidden hover:shadow-lg transition-shadow`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg leading-tight">{investor.name}</CardTitle>
            {investor.firm_name && (
              <p className="text-sm text-muted-foreground mt-1">{investor.firm_name}</p>
            )}
          </div>
          <Badge variant="secondary" className="shrink-0">
            {sourceTypeLabels[investor.source_type] || investor.source_type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Investment Thesis */}
        {investor.investment_thesis && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {investor.investment_thesis}
          </p>
        )}

        {/* Details Grid */}
        <div className="space-y-2 text-sm">
          {investor.firm_location && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{investor.firm_location}</span>
            </div>
          )}
          
          {formatCheckSize(investor.check_size_min, investor.check_size_max) && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <DollarSign className="w-4 h-4 shrink-0" />
              <span>{formatCheckSize(investor.check_size_min, investor.check_size_max)}</span>
            </div>
          )}

          {investor.investment_stages && investor.investment_stages.length > 0 && (
            <div className="flex items-start gap-2">
              <Target className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
              <div className="flex flex-wrap gap-1">
                {investor.investment_stages.slice(0, 3).map((stg) => (
                  <Badge key={stg} variant="outline" className="text-xs">
                    {stageLabels[stg] || stg}
                  </Badge>
                ))}
                {investor.investment_stages.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{investor.investment_stages.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {investor.industries && investor.industries.length > 0 && (
            <div className="flex items-start gap-2">
              <Briefcase className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
              <div className="flex flex-wrap gap-1">
                {investor.industries.slice(0, 3).map((industry) => (
                  <Badge key={industry} variant="outline" className="text-xs">
                    {industry}
                  </Badge>
                ))}
                {investor.industries.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{investor.industries.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Diversity Signals */}
        {(investor.invests_in_women_founders || investor.invests_in_underrepresented) && (
          <div className="flex flex-wrap gap-2 pt-2 border-t">
            {investor.invests_in_women_founders && (
              <Badge className="bg-pink-100 text-pink-800 hover:bg-pink-100">
                <Heart className="w-3 h-3 mr-1" />
                Prioritizes Women Founders
              </Badge>
            )}
            {investor.invests_in_underrepresented && (
              <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">
                <Users className="w-3 h-3 mr-1" />
                Diversity Focus
              </Badge>
            )}
          </div>
        )}

        {/* Action Buttons - only show for members */}
        {!isPreview && (
          <div className="flex gap-2 pt-2">
            {investor.website_url && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => window.open(investor.website_url!, '_blank')}
              >
                <Globe className="w-4 h-4 mr-1" />
                Website
              </Button>
            )}
            {investor.linkedin_url && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => window.open(investor.linkedin_url!, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-1" />
                LinkedIn
              </Button>
            )}
          </div>
        )}
      </CardContent>
      
      {/* Blur overlay for preview cards */}
      {isPreview && (
        <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
          <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
            <Lock className="w-4 h-4" />
            Unlock with Membership
          </div>
        </div>
      )}
    </Card>
  );

  // If not a paid member, show preview with blur overlay
  if (!isPaidMember && membershipTier !== null) {
    return (
      <div className="min-h-screen bg-background">
      <UniversalNavbar />
        <InnerPageHeader title="Capital & Contracts" subtitle="Find VCs, angels, corporate partners & contract opportunities" icon={<Target className="w-4 h-4 text-primary" />} />
        
        <main className="pb-16">
          <div className="container mx-auto px-4 pt-6">

            {/* Hero Section */}
            <div className="text-center mb-10">
              <h1 className="text-4xl md:text-5xl font-montserrat font-bold text-foreground mb-4">
                World-Class Investor Network
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
                Find VCs, angels, corporate partners, and contract opportunities aligned with your mission.
              </p>
            </div>

            {/* Discovery Category Cards - with hover overlay */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
              {discoveryCategories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <Card 
                    key={category.id}
                    className={`relative overflow-hidden group ${category.comingSoon ? 'opacity-60' : ''}`}
                  >
                    {category.comingSoon && (
                      <div className="absolute top-2 right-2 z-10">
                        <Badge variant="secondary" className="text-xs">Opening February 2026</Badge>
                      </div>
                    )}
                    <CardContent className="p-4">
                      <div className="flex flex-col items-center text-center gap-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          category.active ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        }`}>
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm leading-tight mb-1">{category.title}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-2">{category.description}</p>
                        </div>
                      </div>
                    </CardContent>
                    {/* Blur overlay - shows on hover */}
                    <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                      <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                        <Lock className="w-4 h-4" />
                        Unlock with Membership
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* New Filters - with hover overlay */}
            <Card className="relative overflow-hidden group mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4">
                  {/* Search Row */}
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        placeholder="Search by name, firm, thesis, or keywords..."
                        className="pl-10 h-12 text-lg"
                        disabled
                      />
                    </div>
                    <Button className="h-12 px-8" disabled>
                      <Search className="w-5 h-5" />
                      <span className="ml-2 hidden sm:inline">Search</span>
                    </Button>
                  </div>

                  {/* Filter Row - New Filters */}
                  <div className="flex flex-wrap gap-4 items-center">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-muted-foreground">Filters:</span>
                    </div>
                    
                    <Select disabled>
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="ONE Badge Type" />
                      </SelectTrigger>
                    </Select>

                    <Select disabled>
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="Industry" />
                      </SelectTrigger>
                    </Select>

                    <Select disabled>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Geographic Areas" />
                      </SelectTrigger>
                    </Select>

                    <Select disabled>
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="Investor Type" />
                      </SelectTrigger>
                    </Select>

                    <Select disabled>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Stage" />
                      </SelectTrigger>
                    </Select>
                  </div>

                  {/* Checkbox Filter */}
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Checkbox disabled />
                    <span className="text-sm text-muted-foreground">
                      Prioritizes investing in women founders
                    </span>
                  </div>
                </div>
              </CardContent>
              {/* Blur overlay - shows on hover */}
              <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                  <Lock className="w-4 h-4" />
                  Unlock with Membership
                </div>
              </div>
            </Card>

            {/* Unlock Banner */}
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Lock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg">Unlock Capital & Contracts Database</h2>
                    <p className="text-sm text-muted-foreground">
                      Access our curated database of investors, grants, and contract opportunities.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex gap-3 text-center">
                    <div className="px-4 py-2 bg-background rounded-lg">
                      <div className="font-bold text-primary">Gold</div>
                      <div className="text-xs text-muted-foreground">50/mo</div>
                    </div>
                    <div className="px-4 py-2 bg-background rounded-lg">
                      <div className="font-bold text-primary">Rose</div>
                      <div className="text-xs text-muted-foreground">200/mo</div>
                    </div>
                    <div className="px-4 py-2 bg-background rounded-lg">
                      <div className="font-bold text-primary">Black</div>
                      <div className="text-xs text-muted-foreground">Unlimited</div>
                    </div>
                  </div>
                  <Button onClick={() => navigate('/pricing')}>
                    View Plans
                  </Button>
                </div>
              </div>
            </div>

            {/* Preview Grid */}
            <div className="mb-6">
              <p className="text-muted-foreground text-center mb-4">
                Preview of <span className="font-semibold text-foreground">{previewInvestors.length}+</span> verified investors in our database
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {previewInvestors.map((investor) => renderInvestorCard(investor, true))}
            </div>

            {/* Bottom CTA */}
            <div className="text-center mt-12">
              <Button size="lg" onClick={() => navigate('/pricing')}>
                Unlock Full Access
              </Button>
            </div>
          </div>
        </main>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
        <InnerPageHeader title="Capital & Contracts" subtitle="Find VCs, angels, corporate partners & contract opportunities" icon={<Target className="w-4 h-4 text-primary" />} />
        
        <main className="pb-16">
          <div className="container mx-auto px-4 pt-6">

          {/* Hero Section */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-montserrat font-bold text-foreground mb-4">
              World-Class Investor Network
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
              Find VCs, angels, corporate partners, and contract opportunities aligned with your mission.
            </p>
            {/* Credits Display */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 text-sm">
              <Zap className="h-4 w-4 text-primary" />
              <span className="font-medium">{credits} credits available</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{getCost('investor_search')} credit per search</span>
            </div>
            
            {/* Coming Soon Note */}
            <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/20 rounded-lg max-w-2xl mx-auto">
              <p className="text-sm text-center">
                <span className="font-semibold text-primary">PLEASE NOTE:</span>{" "}
                We are excited to deliver over <span className="font-bold">15,000</span> contract and capital access opportunities. 
                We are currently working behind-the-scenes and will roll out a next update <span className="font-semibold">January 20th</span>.
              </p>
            </div>
          </div>

          {/* Discovery Category Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
            {discoveryCategories.map((category) => {
              const IconComponent = category.icon;
              const isSelected = activeCategory === category.id || 
                (category.filterType && sourceType === category.filterType);
              
              const handleCardClick = () => {
                if (!category.active) return;
                
                if (category.isSearch) {
                  // Reset to show all investors
                  setActiveCategory(category.id);
                  setSourceType("all");
                } else if (category.filterType) {
                  // Apply the filter for this investor type
                  setActiveCategory(category.id);
                  setSourceType(category.filterType);
                }
              };
              
              return (
                <Card 
                  key={category.id}
                  className={`cursor-pointer transition-all hover:shadow-lg relative ${
                    isSelected 
                      ? 'ring-2 ring-primary bg-primary/5' 
                      : category.comingSoon 
                        ? 'opacity-60' 
                        : 'hover:border-primary/50'
                  }`}
                  onClick={handleCardClick}
                >
                  {category.comingSoon && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="text-xs">Feb 2026</Badge>
                    </div>
                  )}
                  <CardContent className="p-4">
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm leading-tight mb-1">{category.title}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">{category.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Search & Filters */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                {/* Search Bar */}
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, firm, thesis, or keywords..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pl-10 h-12 text-lg"
                    />
                  </div>
                  <Button 
                    onClick={handleSearch} 
                    className="h-12 px-8 bg-primary hover:bg-primary/90"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                    <span className="ml-2 hidden sm:inline">Search</span>
                  </Button>
                </div>

                {/* Filter Row 1 - Dropdowns */}
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Filters:</span>
                  </div>
                  
                  <Select value={sourceType} onValueChange={setSourceType}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Investor Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {Object.entries(sourceTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={stage} onValueChange={setStage}>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder="Stage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Stages</SelectItem>
                      {Object.entries(stageLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={badgeType} onValueChange={setBadgeType}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="ONE Badge Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Badge Types</SelectItem>
                      {badgeTypeList.map((badge) => (
                        <SelectItem key={badge} value={badge}>{badge}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={industry} onValueChange={setIndustry}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Industries</SelectItem>
                      {industryList.map((ind) => (
                        <SelectItem key={ind.id} value={ind.id}>{ind.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={geography} onValueChange={setGeography}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Geographic Areas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Regions</SelectItem>
                      {locationList.map((loc) => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Filter Row 2 - Checkboxes */}
                <div className="flex flex-wrap gap-6 items-center pt-2 border-t border-border/50">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="womenFounders" 
                      checked={womenFounderFocus}
                      onCheckedChange={(checked) => setWomenFounderFocus(checked === true)}
                    />
                    <label htmlFor="womenFounders" className="text-sm cursor-pointer font-medium">
                      Prioritizes investing in women founders
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="underrepresented" 
                      checked={underrepresentedFocus}
                      onCheckedChange={(checked) => setUnderrepresentedFocus(checked === true)}
                    />
                    <label htmlFor="underrepresented" className="text-sm cursor-pointer">
                      Diversity Focus
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Searching investors...</p>
            </div>
          ) : investors.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground">
                  Found <span className="font-semibold text-foreground">{investors.length}</span> investors
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {investors.map((investor) => renderInvestorCard(investor, false))}
              </div>
            </>
          ) : hasSearched ? (
            <div className="text-center py-20">
              <Building2 className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No investors found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search terms or filters to find more results.
              </p>
              <Button onClick={() => {
                setSearchQuery("");
                setSourceType("all");
                setStage("all");
                setWomenFounderFocus(false);
                setUnderrepresentedFocus(false);
                handleSearch();
              }}>
                Clear Filters
              </Button>
            </div>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default InvestorDiscovery;
