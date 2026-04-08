/**
 * MyAssessment — Standalone page for members to manage their custom assessment.
 * Accessible via /my-assessment. Uses InnerPageHeader for consistent nav.
 */

import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { AssessmentBuilder } from '@/components/dashboard/AssessmentBuilder';
import { ClipboardList, Loader2 } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function MyAssessment() {
  const { user, loading: authLoading } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['my-assessment-profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('network_profiles')
        .select('id, display_name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  const profileSlug = profile?.display_name?.toLowerCase().replace(/\s+/g, '-') || null;

  return (
    <div className="min-h-screen bg-background">
      <InnerPageHeader
        title="My Assessment"
        subtitle="Build & manage your client assessment"
        icon={<ClipboardList className="w-4 h-4 text-primary" />}
      />
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <AssessmentBuilder
          userId={user.id}
          profileSlug={profileSlug}
          profileId={profile?.id || null}
        />
      </main>
    </div>
  );
}
