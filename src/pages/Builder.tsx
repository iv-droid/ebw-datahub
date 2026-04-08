import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useHubProfile } from '@/hooks/useHubProfile';
import { ExpertCardData } from '@/components/expert';
import { AlexandraSidebar, StagedChange } from '@/components/builder/AlexandraSidebar';
import { ProfilePreviewPane } from '@/components/builder/ProfilePreviewPane';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

/**
 * Builder Page - Lovable-Style Profile Builder
 * 
 * Alexandra (AI voice agent) on the left as persistent sidebar
 * Live profile preview on the right
 * No manual forms - everything happens through conversation
 */
export default function Builder() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { profile, loading: profileLoading, refetch } = useHubProfile();
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stagedChanges, setStagedChanges] = useState<StagedChange[]>([]);
  
  // Expert-specific fields from experts table
  const [expertData, setExpertData] = useState({
    primary_role: '',
    tagline: '',
    credentials: [] as string[],
    is_ambassador: false,
    is_available: true,
    show_pricing: true,
    show_in_ambassador_directory: true,
    hourly_rate: undefined as number | undefined,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Fetch extended expert data
  useEffect(() => {
    if (user?.id) {
      fetchExpertData();
    }
  }, [user?.id]);

  const fetchExpertData = async () => {
    if (!user?.id) return;
    
    const { data } = await supabase
      .from('experts')
      .select('primary_role, title, credentials, is_ambassador, is_available, show_pricing, show_in_ambassador_directory, hourly_rate')
      .eq('user_id', user.id)
      .maybeSingle();
    
    if (data) {
      setExpertData({
        primary_role: data.primary_role || '',
        tagline: data.title || '',
        credentials: data.credentials || [],
        is_ambassador: data.is_ambassador ?? false,
        is_available: data.is_available ?? true,
        show_pricing: data.show_pricing ?? true,
        show_in_ambassador_directory: data.show_in_ambassador_directory ?? true,
        hourly_rate: data.hourly_rate ?? undefined,
      });
    } else {
      // Check if user is FoundHers50 or Ambassador via profiles table
      const { data: profileData } = await supabase
        .from('profiles')
        .select('is_ambassador, foundhers50')
        .eq('id', user.id)
        .maybeSingle();
      
      if (profileData?.is_ambassador || profileData?.foundhers50) {
        setExpertData(prev => ({
          ...prev,
          is_ambassador: true,
          show_in_ambassador_directory: true,
        }));
      }
    }
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refetch();
    await fetchExpertData();
    setIsRefreshing(false);
  }, [refetch]);

  const handleProfileUpdated = useCallback(() => {
    handleRefresh();
    setStagedChanges([]);
  }, [handleRefresh]);

  const handleStagedChangesUpdate = useCallback((changes: StagedChange[]) => {
    setStagedChanges(changes);
  }, []);

  // Convert profile to ExpertCardData for preview
  const cardData: ExpertCardData = {
    name: profile?.display_name || profile?.full_name || 'Your Name',
    title: expertData.tagline || null,
    image_url: profile?.image_url,
    primary_role: expertData.primary_role || null,
    badge_level: profile?.display_badge_level || profile?.badge_level,
    belt_color: profile?.display_belt_color || profile?.belt_color,
    prior_experience_level: profile?.prior_experience_level,
    user_type: profile?.user_type,
    location: profile?.location,
    hourly_rate: expertData.show_pricing ? (expertData.hourly_rate || profile?.hourly_rate) : undefined,
    rate_currency: 'USD',
    show_pricing: expertData.show_pricing,
    expertise: profile?.expertise || [],
    credentials: expertData.credentials,
    is_available: true,
    is_ambassador: expertData.is_ambassador,
    rating: null,
    sessions_completed: 0,
    certification_status: profile?.is_verified ? 'verified' : 'general',
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Left: Alexandra Sidebar */}
      <div className="w-[400px] flex-shrink-0 h-full">
        {user && (
          <AlexandraSidebar
            userId={user.id}
            userName={profile?.display_name || profile?.full_name || undefined}
            onProfileUpdated={handleProfileUpdated}
            onStagedChangesUpdate={handleStagedChangesUpdate}
          />
        )}
      </div>

      {/* Right: Profile Preview */}
      <div className="flex-1 h-full">
        <ProfilePreviewPane
          cardData={cardData}
          userId={user?.id}
          stagedChanges={stagedChanges}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      </div>
    </div>
  );
}
