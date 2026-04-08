import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { getBadgeLabel } from '@/lib/badgeUtils';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  User, 
  Award,
  MapPin, 
  Building2, 
  Briefcase,
  Shield,
  Sparkles,
  Download,
  Loader2,
  FileText
} from 'lucide-react';
import type { BeltColor } from '@/types/assessment';

type BadgeLevel = 'emerging' | 'rising' | 'established' | 'leading' | 'visionary' | 'pioneer' | 'trailblazer' | 'growing' | 'owning' | 'deal_maker' | 'agency' | 'proven' | 'deal_making' | 'scaling';
type NetworkUserType = 'entrepreneur_first_time' | 'entrepreneur_serial' | 'entrepreneur_proven' | 'entrepreneur_executive' | 'investor' | 'government' | 'corporate_leader' | 'mentor_advisor' | 'service_provider';

interface NetworkProfile {
  user_id: string;
  display_name: string | null;
  user_type: NetworkUserType;
  badge_level: BadgeLevel | null;
  belt_color: BeltColor | null;
  prior_experience_level: BeltColor | null;
  prior_experience_type: string | null;
  assessment_score: number | null;
  business_name: string | null;
  industry: string[] | null;
  location: string | null;
  country: string | null;
  bio: string | null;
  is_verified: boolean;
}

// Map badge levels to belt colors for display
const badgeToBelt: Record<BadgeLevel, BeltColor> = {
  emerging: 'white',
  rising: 'yellow',
  established: 'orange',
  growing: 'orange',
  leading: 'green',
  owning: 'green',
  visionary: 'blue',
  deal_maker: 'blue',
  deal_making: 'blue',
  pioneer: 'purple',
  agency: 'purple',
  scaling: 'purple',
  trailblazer: 'black',
  proven: 'black',
};

// Map user types to entrepreneur types for badge display
const userTypeToEntrepreneur = (userType: NetworkUserType): 'First Time' | 'Serial' | 'Proven' | 'Executive Turned' => {
  switch (userType) {
    case 'entrepreneur_first_time': return 'First Time';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_executive': return 'Executive Turned';
    case 'investor': return 'Proven';
    case 'corporate_leader': return 'Executive Turned';
    default: return 'First Time';
  }
};

// Friendly labels for user types
const userTypeLabels: Record<NetworkUserType, string> = {
  entrepreneur_first_time: 'First-Time Entrepreneur',
  entrepreneur_serial: 'Serial Entrepreneur',
  entrepreneur_proven: 'Proven Entrepreneur',
  entrepreneur_executive: 'Executive-Turned Entrepreneur',
  investor: 'Investor / Capital Partner',
  government: 'Government Official',
  corporate_leader: 'Corporate Leader',
  mentor_advisor: 'Mentor / Advisor',
  service_provider: 'Service Provider',
};

// Badge level labels
const badgeLevelLabels: Record<BadgeLevel, string> = {
  emerging: 'Emerging',
  rising: 'Rising',
  established: 'Established',
  leading: 'Leading',
  visionary: 'Visionary',
  pioneer: 'Pioneer',
  trailblazer: 'Trailblazer',
  // New naming convention
  growing: 'Growing',
  owning: 'Owning',
  deal_maker: 'Deal Maker',
  deal_making: 'DealMaking',
  agency: 'Agency',
  scaling: 'Scaling',
  proven: 'Proven',
};

// Belt color labels
const beltColorLabels: Record<BeltColor, string> = {
  white: 'White Belt',
  yellow: 'Yellow Belt',
  orange: 'Orange Belt',
  green: 'Green Belt',
  blue: 'Blue Belt',
  purple: 'Purple Belt',
  black: 'Black Belt',
};

// Belt colors for styling
const beltColorClasses: Record<BeltColor, string> = {
  white: 'bg-white text-gray-900 border border-gray-300',
  yellow: 'bg-yellow-400 text-yellow-900',
  orange: 'bg-orange-500 text-white',
  green: 'bg-green-500 text-white',
  blue: 'bg-blue-500 text-white',
  purple: 'bg-purple-600 text-white',
  black: 'bg-gray-900 text-white',
};

// Privacy & Data Section Component (GDPR Compliance)
function PrivacyDataSection() {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast.error('Please log in to export your data');
        return;
      }

      const { data, error } = await supabase.functions.invoke('export-user-data', {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      });

      if (error) throw error;

      // Create and download the JSON file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ebw-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Your data has been exported successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error('Failed to export data: ' + (error.message || 'Unknown error'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="glass-card p-6">
      <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
        <Shield className="w-5 h-5 text-primary" />
        Privacy & Data
      </h3>
      <p className="text-sm text-muted-foreground mb-4">
        Under GDPR and CCPA, you have the right to access and export all personal data we hold about you.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={handleExportData}
          disabled={isExporting}
          className="gap-2"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Download My Data
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          asChild
          className="gap-2 text-muted-foreground"
        >
          <a href="mailto:privacy@ebw.one?subject=Data%20Deletion%20Request">
            <FileText className="w-4 h-4" />
            Request Data Deletion
          </a>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-4">
        Export includes: profile, assessments, wallet, referrals, connections, and preferences.
      </p>
    </div>
  );
}

export default function Profile() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<NetworkProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('network_profiles')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (fetchError) throw fetchError;
      setProfile(data as NetworkProfile | null);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoadingProfile(false);
    }
  };

  if (loading || loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display font-bold text-xl">My Profile</h1>
              <p className="text-xs text-muted-foreground">Your ONE Network identity</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-4xl">
        {error ? (
          <div className="glass-card p-8 text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchProfile}>Try Again</Button>
          </div>
        ) : !profile ? (
          <div className="glass-card p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <User className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-xl mb-2">No Profile Yet</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Complete an assessment to create your network profile and unlock your badge.
            </p>
            <Button onClick={() => navigate('/assessment')}>
              Take Assessment
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="glass-card p-8">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                {/* Badge Display */}
                <div className="flex-shrink-0 text-center">
                  {profile.badge_level && profile.belt_color ? (
                    <BadgeDisplay
                      entrepreneurType={userTypeToEntrepreneur(profile.user_type)}
                      currentLevel={profile.belt_color}
                      pastHighestLevel={profile.prior_experience_level}
                      size="xl"
                    />
                  ) : (
                    <div className="w-48 h-48 rounded-full bg-muted flex items-center justify-center">
                      <Award className="w-20 h-20 text-muted-foreground" />
                    </div>
                  )}
                  
                  {profile.is_verified && (
                    <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                      <Shield className="w-4 h-4" />
                      Verified
                    </div>
                  )}
                </div>

                {/* Profile Info */}
                <div className="flex-1 text-center md:text-left">
                  <h2 className="font-display text-3xl font-bold mb-2">
                    {profile.display_name || 'Anonymous'}
                  </h2>
                  
                  <p className="text-lg text-muted-foreground mb-4">
                    {userTypeLabels[profile.user_type]}
                  </p>

                  {/* Badge & Belt */}
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-6">
                    {profile.belt_color && (
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
                        <Sparkles className="w-4 h-4" />
                        <span className="font-semibold">
                          {getBadgeLabel(profile.belt_color, profile.prior_experience_level)}
                        </span>
                      </div>
                    )}
                    
                    {profile.belt_color && (
                      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${beltColorClasses[profile.belt_color]}`}>
                        <Award className="w-4 h-4" />
                        <span className="font-semibold">{beltColorLabels[profile.belt_color]}</span>
                      </div>
                    )}
                  </div>

                  {/* Bio */}
                  {profile.bio && (
                    <p className="text-muted-foreground mb-6">{profile.bio}</p>
                  )}

                  {/* Details */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {profile.business_name && (
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <span>{profile.business_name}</span>
                      </div>
                    )}
                    
                    {(profile.location || profile.country) && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{[profile.location, profile.country].filter(Boolean).join(', ')}</span>
                      </div>
                    )}
                    
                    {profile.industry && profile.industry.length > 0 && (
                      <div className="flex items-center gap-2 text-sm sm:col-span-2">
                        <Briefcase className="w-4 h-4 text-muted-foreground" />
                        <span>{profile.industry.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Score Card */}
            {profile.assessment_score !== null && (
              <div className="glass-card p-6">
                <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  Assessment Score
                </h3>
                <div className="flex items-center gap-4">
                  <div className="text-5xl font-display font-bold gradient-text">
                    {profile.assessment_score}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    points earned through your assessment
                  </div>
                </div>
              </div>
            )}

            {/* Prior Experience */}
            {profile.prior_experience_type && profile.prior_experience_level && (
              <div className="glass-card p-6">
                <h3 className="font-display font-semibold text-lg mb-4">Prior Experience</h3>
                <div className="flex items-center gap-4">
                  <div className={`px-4 py-2 rounded-full ${beltColorClasses[profile.prior_experience_level]}`}>
                    {beltColorLabels[profile.prior_experience_level]}
                  </div>
                  <span className="text-muted-foreground capitalize">
                    {profile.prior_experience_type.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            )}

            {/* Privacy & Data (GDPR) */}
            <PrivacyDataSection />
          </div>
        )}
      </main>
    </div>
  );
}
