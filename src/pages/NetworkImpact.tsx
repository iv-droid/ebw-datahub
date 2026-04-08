import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, Users, Coins, DollarSign, MapPin, Briefcase, Award, Sparkles,
  Building2, Rocket, Zap, TrendingUp, Network, BarChart3, Target
} from "lucide-react";
import { getBadgeLabel } from "@/lib/badgeUtils";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GlobalImpactMap } from "@/components/network/GlobalImpactMap";
import { LiveActivityTicker } from "@/components/network/LiveActivityTicker";
import { AnimatedStatCard } from "@/components/network/AnimatedCounter";
import { useRealtimeNetworkStats } from "@/hooks/useRealtimeNetworkStats";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";

const BELT_COLORS: Record<string, string> = {
  white: "bg-gray-100 text-gray-800 border-gray-300",
  yellow: "bg-yellow-100 text-yellow-800 border-yellow-400",
  orange: "bg-orange-100 text-orange-800 border-orange-400",
  green: "bg-green-100 text-green-800 border-green-400",
  blue: "bg-teal-100 text-teal-800 border-teal-400",
  teal: "bg-teal-100 text-teal-800 border-teal-400",
  purple: "bg-purple-100 text-purple-800 border-purple-400",
  black: "bg-gray-900 text-white border-gray-700",
};

const USER_TYPE_LABELS: Record<string, string> = {
  entrepreneur_first_time: "First-Time Founders",
  entrepreneur_serial: "Serial Entrepreneurs",
  entrepreneur_proven: "Proven Founders",
  entrepreneur_executive: "Executive Entrepreneurs",
  investor: "Investors",
  mentor_advisor: "Mentors & Advisors",
  service_provider: "Service Providers",
  government: "Government Leaders",
  corporate_leader: "Corporate Leaders",
};

const CONTACT_TYPE_LABELS: Record<string, string> = {
  investor: "Investors & Capital Partners",
  partner: "Strategic Partners",
  entrepreneur: "Entrepreneurs & Founders",
  expert: "Experts & Advisors",
  contact: "Network Contacts",
  corporate: "Corporate Leaders",
  government: "Government & Policy",
};

const formatCurrency = (value: number): string => {
  if (value >= 1000000000) return `$${(value / 1000000000).toFixed(1)}B`;
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
};

const formatNumber = (value: number): string => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toLocaleString();
};

export default function NetworkImpact() {
  const { stats, isLoading, error, hasLiveUpdates } = useRealtimeNetworkStats();

  const { data: mapboxData } = useQuery({
    queryKey: ["mapbox-token"],
    queryFn: async () => {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-mapbox-token`,
        { headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` } }
      );
      if (!response.ok) return null;
      return response.json() as Promise<{ token: string }>;
    },
    staleTime: Infinity,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading network impact data...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">Failed to load network data</p>
          <Button asChild variant="outline"><Link to="/">Return Home</Link></Button>
        </div>
      </div>
    );
  }

  const economicImpact = stats.totalTargetRevenue + stats.totalPriorRaise + stats.totalInvestorCapital;
  const totalEcosystem = stats.totalContacts + stats.totalMembers;

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 px-4">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        <div className="container mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">
              <Globe className="h-3 w-3 mr-1" />
              Live Network Data
              {hasLiveUpdates && <Zap className="h-3 w-3 ml-1 animate-pulse text-yellow-500" />}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              ONE Network Global Impact
            </h1>
            <p className="text-lg text-muted-foreground mb-2">
              Real-time insights into our ecosystem of innovators, investors, enterprise executives, government and thought leaders.
            </p>
            <p className="text-2xl font-bold text-primary mb-8">
              {formatNumber(totalEcosystem)}+ People & Organizations Connected
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/join"><Sparkles className="h-4 w-4 mr-2" />Join the Network</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/solutions">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Top-Level Hero Stats — The BIG Numbers */}
      <div className="container mx-auto px-4 -mt-8 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-shadow overflow-hidden">
            <AnimatedStatCard
              value={totalEcosystem}
              label="Total Ecosystem"
              icon={<Network className="h-8 w-8" />}
              format="compact"
              iconColor="text-primary"
            />
          </Card>
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-shadow overflow-hidden">
            <AnimatedStatCard
              value={stats.totalContacts}
              label="Network Contacts"
              icon={<Users className="h-8 w-8" />}
              format="compact"
              iconColor="text-blue-500"
            />
          </Card>
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-shadow overflow-hidden">
            <AnimatedStatCard
              value={stats.totalInvestorCapital}
              label="Investor Capital"
              icon={<DollarSign className="h-8 w-8" />}
              format="currency"
              iconColor="text-green-500"
            />
          </Card>
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-shadow overflow-hidden">
            <AnimatedStatCard
              value={stats.uniqueCompanies}
              label="Companies & Firms"
              icon={<Building2 className="h-8 w-8" />}
              format="compact"
              iconColor="text-purple-500"
            />
          </Card>
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-shadow overflow-hidden">
            <AnimatedStatCard
              value={stats.countriesRepresented}
              label="Countries"
              icon={<Globe className="h-8 w-8" />}
              format="number"
              iconColor="text-accent"
            />
          </Card>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        
        {/* Map & Live Activity */}
        <div className="grid lg:grid-cols-3 gap-6 mb-12">
          <div className="lg:col-span-2">
            <Card className="border-border/50 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Globe className="h-5 w-5 text-primary" />
                  Global Network Map
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {mapboxData?.token ? (
                  <GlobalImpactMap locations={stats.topLocations} memberLocations={(stats as any).memberLocations || []} mapboxToken={mapboxData.token} />
                ) : (
                  <div className="h-[400px] flex items-center justify-center bg-muted/30 text-muted-foreground">
                    <div className="text-center">
                      <Globe className="h-12 w-12 mx-auto mb-2 opacity-30" />
                      <p>Map loading...</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-1">
            <LiveActivityTicker />
          </div>
        </div>

        {/* Contact Registry Breakdown — NEW */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Contact Types */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="h-5 w-5 text-primary" />
                Network by Category
                <Badge variant="secondary" className="ml-auto">{formatNumber(stats.totalContacts)} total</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.contactTypes?.map(({ name, count }) => {
                  const pct = Math.round((count / stats.totalContacts) * 100);
                  return (
                    <div key={name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{CONTACT_TYPE_LABELS[name] || name}</span>
                        <span className="text-muted-foreground">{formatNumber(count)} ({pct}%)</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Contact Categories / Sub-types */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="h-5 w-5 text-primary" />
                Specialist Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {stats.contactCategories?.map(({ name, count }) => (
                  <Badge key={name} variant="outline" className="px-3 py-1.5 text-sm">
                    {name} <span className="ml-1 text-muted-foreground">({formatNumber(count)})</span>
                  </Badge>
                ))}
                {(!stats.contactCategories || stats.contactCategories.length === 0) && (
                  <p className="text-sm text-muted-foreground">Categories populating via enrichment pipeline...</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Capital & Financial + Country Breakdown */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          
          {/* Capital Network */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="h-5 w-5 text-primary" />
                Capital Network
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <span className="text-sm font-medium">Investor Capital Available</span>
                <span className="font-bold text-lg text-green-500">{formatCurrency(stats.totalInvestorCapital)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Active Investors</span>
                <span className="font-bold">{formatNumber(stats.investorCount)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Capital Being Raised</span>
                <span className="font-bold text-primary">{formatCurrency(stats.totalRaisingAmount)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Prior Capital Raised</span>
                <span className="font-bold">{formatCurrency(stats.totalPriorRaise)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Target Revenue</span>
                <span className="font-bold">{formatCurrency(stats.totalTargetRevenue)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Country Breakdown */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Top Locations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {stats.topLocations.map((loc, i) => (
                  <div key={loc.name} className="flex items-center justify-between p-2 hover:bg-muted/30 rounded transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground w-5">{i + 1}</span>
                      <span className="text-sm font-medium">{loc.name}</span>
                    </div>
                    <Badge variant="secondary">{formatNumber(loc.count)}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* BANXX Economy + Member Stats */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Rocket className="h-5 w-5 text-primary" />
                BANXX Economy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                <span className="text-sm font-medium">Total Credits</span>
                <span className="font-bold text-lg text-yellow-500">{formatNumber(stats.totalCredits)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Member Earnings</span>
                <span className="font-bold text-green-500">{formatCurrency(stats.totalBANXXEarnings)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Assessments Completed</span>
                <span className="font-bold">{stats.completedAssessments}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Referral Activity</span>
                <span className="font-bold">{formatNumber(stats.totalClicks)} clicks</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Companies & Firms</span>
                <span className="font-bold">{formatNumber(stats.uniqueCompanies)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Member Experience + Badge Distribution */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="h-5 w-5 text-primary" />
                Active Members by Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(stats.userTypeCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([type, count]) => (
                    <div key={type} className="flex justify-between items-center p-2 hover:bg-muted/30 rounded">
                      <span className="text-sm">{USER_TYPE_LABELS[type] || type}</span>
                      <Badge variant="secondary">{count}</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="h-5 w-5 text-primary" />
                Experience Levels
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(stats.badgeCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([belt, count]) => (
                    <Badge key={belt} variant="outline" className={`${BELT_COLORS[belt] || BELT_COLORS.white} px-3 py-1`}>
                      {getBadgeLabel(belt, null)} ({count})
                    </Badge>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Economic Impact Summary */}
        <Card className="bg-gradient-to-r from-green-500/10 via-primary/5 to-yellow-500/10 border-primary/20 mb-12">
          <CardContent className="py-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-1">Economic Impact Summary</h2>
              <p className="text-muted-foreground">Combined value flowing through the ONE Network</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-green-500">{formatCurrency(stats.totalInvestorCapital)}</p>
                <p className="text-sm text-muted-foreground mt-1">Investor Capital</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary">{formatCurrency(stats.totalRaisingAmount)}</p>
                <p className="text-sm text-muted-foreground mt-1">Currently Raising</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-purple-500">{formatCurrency(stats.totalTargetRevenue)}</p>
                <p className="text-sm text-muted-foreground mt-1">Target Revenue</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-yellow-500">{formatNumber(stats.totalCredits)}</p>
                <p className="text-sm text-muted-foreground mt-1">BANXX in Circulation</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center">
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
            <CardContent className="py-8">
              <h2 className="text-2xl font-bold mb-2">Ready to Make Your Impact?</h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Join {formatNumber(totalEcosystem)}+ entrepreneurs, investors, and leaders who are building something meaningful.
              </p>
              <Button asChild size="lg">
                <Link to="/join"><Sparkles className="h-4 w-4 mr-2" />Start by Getting Your ONE Signal Free</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
