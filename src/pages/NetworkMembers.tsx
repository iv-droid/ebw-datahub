import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { RiskRewardChart } from '@/components/network/RiskRewardChart';
import { FloatingMentorIV } from '@/components/dashboard/FloatingMentorIV';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Users, MapPin, Briefcase, Search, X, Filter, LayoutGrid, LineChart, ArrowUpDown } from 'lucide-react';
import type { EntrepreneurType, RevenueLevel } from '@/lib/badgeUtils';
import { MembershipGate } from '@/components/membership/MembershipGate';

// Belt level order for sorting (higher index = higher level)
const BELT_ORDER = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black'];

// Sorting options
type SortOption = 'recent' | 'name' | 'score' | 'belt';
const sortLabels: Record<SortOption, string> = {
  recent: 'Most Recent',
  name: 'Name (A-Z)',
  score: 'Score (High-Low)',
  belt: 'Belt Level (High-Low)',
};

// Map DB user_type to EntrepreneurType for badge display
const userTypeToEntrepreneur: Record<string, EntrepreneurType> = {
  entrepreneur_first_time: 'First Time',
  entrepreneur_serial: 'Serial',
  entrepreneur_proven: 'Proven',
  entrepreneur_executive: 'Executive Turned',
  investor: 'First Time',
  government: 'First Time',
  corporate_leader: 'Executive Turned',
  mentor_advisor: 'First Time',
  service_provider: 'First Time',
};

// Map DB belt_color to RevenueLevel
const beltToRevenue: Record<string, RevenueLevel> = {
  white: 'white',
  yellow: 'yellow',
  orange: 'orange',
  green: 'green',
  blue: 'blue',
  purple: 'purple',
  black: 'black',
};

// User type display labels
const userTypeLabels: Record<string, string> = {
  entrepreneur_first_time: 'First-Time Entrepreneur',
  entrepreneur_serial: 'Serial Entrepreneur',
  entrepreneur_proven: 'Proven Entrepreneur',
  entrepreneur_executive: 'Executive Entrepreneur',
  investor: 'Investor',
  government: 'Government',
  corporate_leader: 'Corporate Leader',
  mentor_advisor: 'Mentor / Advisor',
  service_provider: 'Service Provider',
};

// Belt color display labels
const beltLabels: Record<string, string> = {
  white: 'White Belt',
  yellow: 'Yellow Belt',
  orange: 'Orange Belt',
  green: 'Green Belt',
  blue: 'Blue Belt',
  purple: 'Purple Belt',
  black: 'Black Belt',
};

// Certification status labels
const certificationLabels: Record<string, string> = {
  general: 'General (Lite)',
  certified: 'Certified',
  verified: 'Verified',
};

// Experience level (prior achievement) labels
const experienceLevelLabels: Record<string, string> = {
  white: 'White (Pre-Revenue)',
  yellow: 'Yellow ($0-100K)',
  orange: 'Orange ($100K-500K)',
  green: 'Green ($500K-1M)',
  blue: 'Blue ($1M-5M)',
  purple: 'Purple ($5M-10M)',
  black: 'Black ($10M+)',
};

interface NetworkMember {
  id: string;
  user_id: string;
  display_name: string | null;
  anonymous_alias: string | null;
  user_type: string;
  display_belt_color: string | null;
  display_badge_level: string | null;
  prior_experience_level: string | null;
  business_name: string | null;
  industry: string[] | null;
  location: string | null;
  bio: string | null;
  assessment_score: number | null;
  certification_status: string | null;
  created_at: string | null;
}

export default function NetworkMembers() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // View state
  const [viewMode, setViewMode] = useState<'panels' | 'index'>('panels');

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState<string>('all');
  const [beltFilter, setBeltFilter] = useState<string>('all');
  const [experienceLevelFilter, setExperienceLevelFilter] = useState<string>('all');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [certificationFilter, setCertificationFilter] = useState<string>('all');

  // Sort state
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Fetch network members
  const { data: members, isLoading } = useQuery({
    queryKey: ['network-members', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('network_profiles')
        .select('id, user_id, display_name, anonymous_alias, user_type, display_belt_color, display_badge_level, prior_experience_level, business_name, industry, location, bio, assessment_score, certification_status, created_at')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as NetworkMember[];
    },
    enabled: !!user,
  });

  // Extract unique industries from all members
  const allIndustries = useMemo(() => {
    if (!members) return [];
    const industries = new Set<string>();
    members.forEach((member) => {
      member.industry?.forEach((ind) => industries.add(ind));
    });
    return Array.from(industries).sort();
  }, [members]);

  // Filter members based on search and filters
  const filteredMembers = useMemo(() => {
    if (!members) return [];

    return members.filter((member) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const displayName = (member.display_name || member.anonymous_alias || '').toLowerCase();
        const businessName = (member.business_name || '').toLowerCase();
        const location = (member.location || '').toLowerCase();
        const bio = (member.bio || '').toLowerCase();
        const industries = (member.industry || []).join(' ').toLowerCase();

        const matchesSearch =
          displayName.includes(query) ||
          businessName.includes(query) ||
          location.includes(query) ||
          bio.includes(query) ||
          industries.includes(query);

        if (!matchesSearch) return false;
      }

      // User type filter
      if (userTypeFilter !== 'all' && member.user_type !== userTypeFilter) {
        return false;
      }

      // Belt filter (current level)
      if (beltFilter !== 'all' && member.display_belt_color !== beltFilter) {
        return false;
      }

      // Experience level filter (prior achievement)
      if (experienceLevelFilter !== 'all' && member.prior_experience_level !== experienceLevelFilter) {
        return false;
      }

      // Industry filter
      if (industryFilter !== 'all') {
        if (!member.industry || !member.industry.includes(industryFilter)) {
          return false;
        }
      }

      // Certification filter
      if (certificationFilter !== 'all') {
        const status = member.certification_status || 'general';
        if (status !== certificationFilter) {
          return false;
        }
      }

      return true;
    });
  }, [members, searchQuery, userTypeFilter, beltFilter, experienceLevelFilter, industryFilter, certificationFilter]);

  // Sort filtered members
  const sortedMembers = useMemo(() => {
    if (!filteredMembers.length) return [];

    return [...filteredMembers].sort((a, b) => {
      switch (sortBy) {
        case 'name': {
          const nameA = (a.display_name || a.anonymous_alias || '').toLowerCase();
          const nameB = (b.display_name || b.anonymous_alias || '').toLowerCase();
          return nameA.localeCompare(nameB);
        }
        case 'score': {
          const scoreA = a.assessment_score ?? 0;
          const scoreB = b.assessment_score ?? 0;
          return scoreB - scoreA; // Higher scores first
        }
        case 'belt': {
          const beltA = BELT_ORDER.indexOf(a.display_belt_color || 'white');
          const beltB = BELT_ORDER.indexOf(b.display_belt_color || 'white');
          return beltB - beltA; // Higher belt first
        }
        case 'recent':
        default: {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA; // Most recent first
        }
      }
    });
  }, [filteredMembers, sortBy]);

  // Check if any filters are active
  const hasActiveFilters = searchQuery || userTypeFilter !== 'all' || beltFilter !== 'all' || experienceLevelFilter !== 'all' || industryFilter !== 'all' || certificationFilter !== 'all';

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setUserTypeFilter('all');
    setBeltFilter('all');
    setExperienceLevelFilter('all');
    setIndustryFilter('all');
    setCertificationFilter('all');
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
      <UniversalNavbar />
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Preview component for non-members
  const NetworkPreview = () => (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/wallet')}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Network Members</h1>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="text-center py-16">
          <Users className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-muted-foreground mb-2">
            Connect with Network Members
          </h2>
          <p className="text-muted-foreground/70">
            Discover entrepreneurs, mentors, investors, and collaborators in the ONE Network.
          </p>
        </div>
      </main>
    </div>
  );

  return (
    <MembershipGate 
      featureName="Network Members"
      previewContent={<NetworkPreview />}
    >
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/wallet')}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Network Members</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* View Toggle */}
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'panels' | 'index')}>
              <TabsList className="h-9">
                <TabsTrigger value="panels" className="gap-1.5 px-3">
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">Panels</span>
                </TabsTrigger>
                <TabsTrigger value="index" className="gap-1.5 px-3">
                  <LineChart className="h-4 w-4" />
                  <span className="hidden sm:inline">Index</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            {/* Sort Dropdown */}
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger className="w-[150px] h-9 bg-background">
                <ArrowUpDown className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {Object.entries(sortLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <span className="text-muted-foreground text-sm">
              {sortedMembers.length} of {members?.length || 0} member{members?.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <div className="border-b border-border bg-card/30">
        <div className="max-w-6xl mx-auto px-6 py-4 space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, business, location, or industry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filter row */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Filters:</span>
            </div>

            {/* User Type Filter */}
            <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
              <SelectTrigger className="w-[180px] h-9 bg-background">
                <SelectValue placeholder="User Type" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(userTypeLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Belt Filter (Current Level) */}
            <Select value={beltFilter} onValueChange={setBeltFilter}>
              <SelectTrigger className="w-[150px] h-9 bg-background">
                <SelectValue placeholder="Current Belt" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All Current</SelectItem>
                {Object.entries(beltLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Experience Level Filter (Prior Achievement) */}
            <Select value={experienceLevelFilter} onValueChange={setExperienceLevelFilter}>
              <SelectTrigger className="w-[170px] h-9 bg-background">
                <SelectValue placeholder="Experience Level" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All Experience</SelectItem>
                {Object.entries(experienceLevelLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Industry Filter */}
            {allIndustries.length > 0 && (
              <Select value={industryFilter} onValueChange={setIndustryFilter}>
                <SelectTrigger className="w-[160px] h-9 bg-background">
                  <SelectValue placeholder="Industry" />
                </SelectTrigger>
                <SelectContent className="bg-popover max-h-[300px]">
                  <SelectItem value="all">All Industries</SelectItem>
                  {allIndustries.map((industry) => (
                    <SelectItem key={industry} value={industry}>
                      {industry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Certification Status Filter */}
            <Select value={certificationFilter} onValueChange={setCertificationFilter}>
              <SelectTrigger className="w-[140px] h-9 bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All Status</SelectItem>
                {Object.entries(certificationLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear filters button */}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {!members || members.length === 0 ? (
          <div className="text-center py-16">
            <Users className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2">
              No members visible yet
            </h2>
            <p className="text-muted-foreground/70">
              Network members will appear here once they set their privacy to allow visibility.
            </p>
          </div>
        ) : sortedMembers.length === 0 ? (
          <div className="text-center py-16">
            <Search className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2">
              No members match your filters
            </h2>
            <p className="text-muted-foreground/70 mb-4">
              Try adjusting your search or filter criteria.
            </p>
            <Button variant="outline" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        ) : viewMode === 'index' ? (
          /* Risk/Reward Index Chart View */
          <RiskRewardChart 
            members={sortedMembers} 
            onMemberClick={(member) => {
              // Future: open member detail modal
              console.log('Member clicked:', member);
            }}
          />
        ) : (
          /* Panels/Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedMembers.map((member) => {
              // Determine entrepreneur type for badge display
              // If they have prior_experience_level, treat them as "Proven" to show striped badge
              const hasProvenExperience = member.prior_experience_level != null;
              const entrepreneurType = hasProvenExperience 
                ? 'Proven' 
                : (userTypeToEntrepreneur[member.user_type] || 'First Time');
              
              // Use display_belt_color for member-facing view
              const effectiveBeltColor = member.display_belt_color || member.prior_experience_level || 'white';
              const currentLevel = beltToRevenue[effectiveBeltColor] || 'white';
              const pastLevel = member.prior_experience_level 
                ? beltToRevenue[member.prior_experience_level] 
                : null;
              const displayName = member.display_name || member.anonymous_alias || 'Anonymous Member';
              const certStatus = member.certification_status || 'general';

              return (
                <Card 
                  key={member.id} 
                  className="overflow-hidden hover:shadow-lg transition-shadow duration-200 border-border/50"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Badge */}
                      <div className="relative">
                        <BadgeDisplay
                          entrepreneurType={entrepreneurType}
                          currentLevel={currentLevel}
                          pastHighestLevel={pastLevel}
                          size="lg"
                          className="shrink-0"
                        />
                        {/* Certification indicator */}
                        {certStatus === 'certified' && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-card" title="Certified" />
                        )}
                        {certStatus === 'verified' && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-500 border-2 border-card" title="Verified" />
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">
                          {displayName}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {userTypeLabels[member.user_type] || member.user_type}
                        </p>

                        {/* Business name */}
                        {member.business_name && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-1">
                            <Briefcase className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{member.business_name}</span>
                          </div>
                        )}

                        {/* Location */}
                        {member.location && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{member.location}</span>
                          </div>
                        )}

                        {/* Industry tags */}
                        {member.industry && member.industry.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {member.industry.slice(0, 2).map((ind, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full"
                              >
                                {ind}
                              </span>
                            ))}
                            {member.industry.length > 2 && (
                              <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full">
                                +{member.industry.length - 2}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bio preview */}
                    {member.bio && (
                      <p className="mt-4 text-sm text-muted-foreground line-clamp-2">
                        {member.bio}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Mentor IV Chat */}
      <FloatingMentorIV />
    </div>
    </MembershipGate>
  );
}