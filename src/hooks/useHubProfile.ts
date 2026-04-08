import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { BeltColor } from '@/types/assessment';

type BadgeLevel = 'emerging' | 'rising' | 'established' | 'leading' | 'visionary' | 'pioneer' | 'trailblazer' | 'growing' | 'owning' | 'deal_maker' | 'agency' | 'proven' | 'deal_making' | 'scaling';
type NetworkUserType = 'entrepreneur_first_time' | 'entrepreneur_serial' | 'entrepreneur_proven' | 'entrepreneur_executive' | 'investor' | 'government' | 'corporate_leader' | 'mentor_advisor' | 'service_provider';

export interface HubProfile {
  // From network_profiles
  user_id: string;
  display_name: string | null;
  user_type: NetworkUserType;
  display_badge_level: BadgeLevel | null;
  display_belt_color: BeltColor | null;
  badge_level: BadgeLevel | null; // legacy compatibility
  belt_color: BeltColor | null;   // legacy compatibility
  prior_experience_level: BeltColor | null;
  prior_experience_type: string | null;
  assessment_score: number | null;
  business_name: string | null;
  industry: string[] | null;
  location: string | null;
  country: string | null;
  bio: string | null;
  is_verified: boolean;
  expertise: string[] | null;
  looking_for: string[] | null;
  can_offer: string[] | null;
  badge_image_url: string | null;
  
  // From profiles table
  email: string | null;
  full_name: string | null;
  credentials: string | null;
  is_ambassador: boolean | null;
  
  // From experts table (optional marketplace data)
  hourly_rate: number | null;
  title: string | null;
  company: string | null;
  website_url: string | null;
  image_url: string | null;
  video_intro_url: string | null;
}

export interface HubProfileUpdate {
  display_name?: string;
  bio?: string;
  business_name?: string;
  location?: string;
  country?: string;
  industry?: string[];
  expertise?: string[];
  looking_for?: string[];
  can_offer?: string[];
  // Expert/marketplace fields
  title?: string;
  company?: string;
  hourly_rate?: number;
  website_url?: string;
  video_intro_url?: string;
}

interface UseHubProfileReturn {
  profile: HubProfile | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateProfile: (updates: HubProfileUpdate) => Promise<{ success: boolean; error?: string }>;
  uploadImage: (imageBase64: string) => Promise<{ success: boolean; url?: string; error?: string }>;
}

/**
 * Hook to fetch and update a user's consolidated Hub profile.
 * This fetches from network_profiles, profiles, and experts tables.
 * 
 * For SATELLITES: Call the Hub's API endpoints instead:
 * - GET/POST to Hub's fetch-expert-profile for reading
 * - POST to Hub's sync-profile for writing
 */
export function useHubProfile(userId?: string): UseHubProfileReturn {
  const { user } = useAuth();
  const targetUserId = userId || user?.id;
  
  const [profile, setProfile] = useState<HubProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch from all three tables in parallel
      const [networkResult, profileResult, expertResult] = await Promise.all([
        supabase
          .from('network_profiles')
          .select('*')
          .eq('user_id', targetUserId)
          .maybeSingle(),
        supabase
          .from('profiles')
          .select('email, full_name, credentials, is_ambassador')
          .eq('id', targetUserId)
          .maybeSingle(),
        supabase
          .from('experts')
          .select('hourly_rate, title, company, website_url, image_url, video_intro_url')
          .eq('user_id', targetUserId)
          .maybeSingle(),
      ]);

      if (networkResult.error && networkResult.error.code !== 'PGRST116') {
        throw networkResult.error;
      }

      const networkData = networkResult.data;
      const profileData = profileResult.data;
      const expertData = expertResult.data;

      if (!networkData) {
        setProfile(null);
        return;
      }

      // Merge all data into consolidated profile
      const consolidatedProfile: HubProfile = {
        user_id: networkData.user_id,
        display_name: networkData.display_name,
        user_type: networkData.user_type as NetworkUserType,
        display_badge_level: (networkData.display_badge_level || networkData.badge_level) as BadgeLevel | null,
        display_belt_color: (networkData.display_belt_color || networkData.belt_color) as BeltColor | null,
        badge_level: networkData.badge_level as BadgeLevel | null,
        belt_color: networkData.belt_color as BeltColor | null,
        prior_experience_level: networkData.prior_experience_level as BeltColor | null,
        prior_experience_type: networkData.prior_experience_type,
        assessment_score: networkData.assessment_score,
        business_name: networkData.business_name,
        industry: networkData.industry,
        location: networkData.location,
        country: networkData.country,
        bio: networkData.bio,
        is_verified: networkData.is_verified ?? false,
        expertise: networkData.expertise,
        looking_for: networkData.looking_for,
        can_offer: networkData.can_offer,
        badge_image_url: networkData.badge_image_url,
        // From profiles
        email: profileData?.email ?? null,
        full_name: profileData?.full_name ?? null,
        credentials: profileData?.credentials ?? null,
        is_ambassador: profileData?.is_ambassador ?? null,
        // From experts
        hourly_rate: expertData?.hourly_rate ?? null,
        title: expertData?.title ?? null,
        company: expertData?.company ?? null,
        website_url: expertData?.website_url ?? null,
        image_url: expertData?.image_url ?? null,
        video_intro_url: expertData?.video_intro_url ?? null,
      };

      setProfile(consolidatedProfile);
    } catch (err) {
      console.error('Error fetching hub profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(async (updates: HubProfileUpdate): Promise<{ success: boolean; error?: string }> => {
    if (!targetUserId) {
      return { success: false, error: 'No user ID' };
    }

    try {
      // Separate updates for different tables
      const networkUpdates: Record<string, unknown> = {};
      const expertUpdates: Record<string, unknown> = {};

      // Network profile fields
      if (updates.display_name !== undefined) networkUpdates.display_name = updates.display_name;
      if (updates.bio !== undefined) networkUpdates.bio = updates.bio;
      if (updates.business_name !== undefined) networkUpdates.business_name = updates.business_name;
      if (updates.location !== undefined) networkUpdates.location = updates.location;
      if (updates.country !== undefined) networkUpdates.country = updates.country;
      if (updates.industry !== undefined) networkUpdates.industry = updates.industry;
      if (updates.expertise !== undefined) networkUpdates.expertise = updates.expertise;
      if (updates.looking_for !== undefined) networkUpdates.looking_for = updates.looking_for;
      if (updates.can_offer !== undefined) networkUpdates.can_offer = updates.can_offer;

      // Expert table fields
      if (updates.title !== undefined) expertUpdates.title = updates.title;
      if (updates.company !== undefined) expertUpdates.company = updates.company;
      if (updates.hourly_rate !== undefined) expertUpdates.hourly_rate = updates.hourly_rate;
      if (updates.website_url !== undefined) expertUpdates.website_url = updates.website_url;
      if (updates.video_intro_url !== undefined) expertUpdates.video_intro_url = updates.video_intro_url;

      // Update network_profiles
      if (Object.keys(networkUpdates).length > 0) {
        networkUpdates.updated_at = new Date().toISOString();
        const { error: networkError } = await supabase
          .from('network_profiles')
          .update(networkUpdates)
          .eq('user_id', targetUserId);
        
        if (networkError) throw networkError;
      }

      // Update or insert experts record
      if (Object.keys(expertUpdates).length > 0) {
        expertUpdates.updated_at = new Date().toISOString();
        
        // Get name for required field
        const name = profile?.display_name || profile?.full_name || 'Unknown';
        
        const { error: expertError } = await supabase
          .from('experts')
          .upsert({
            user_id: targetUserId,
            name,
            ...expertUpdates,
          }, { onConflict: 'user_id' });
        
        if (expertError) throw expertError;
      }

      // Refetch to get updated data
      await fetchProfile();
      return { success: true };
    } catch (err) {
      console.error('Error updating hub profile:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
      return { success: false, error: errorMessage };
    }
  }, [targetUserId, profile, fetchProfile]);

  const uploadImage = useCallback(async (imageBase64: string): Promise<{ success: boolean; url?: string; error?: string }> => {
    if (!targetUserId || !profile?.email) {
      return { success: false, error: 'No user ID or email' };
    }

    try {
      const { data, error: invokeError } = await supabase.functions.invoke('upload-profile-image', {
        body: {
          imageBase64,
          email: profile.email,
        },
      });

      if (invokeError) throw invokeError;

      if (data?.url) {
        // Update expert record with new image URL
        await supabase
          .from('experts')
          .upsert({
            user_id: targetUserId,
            name: profile.display_name || profile.full_name || 'Unknown',
            image_url: data.url,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });

        await fetchProfile();
        return { success: true, url: data.url };
      }

      return { success: false, error: 'No URL returned' };
    } catch (err) {
      console.error('Error uploading image:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Upload failed' };
    }
  }, [targetUserId, profile, fetchProfile]);

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
    updateProfile,
    uploadImage,
  };
}
