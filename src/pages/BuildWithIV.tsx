/**
 * Build with IV — Guided Builder Launcher
 * 
 * Post-activation momentum page. IV has reviewed the user's ONEprint
 * and presents structured action cards for their next meaningful step.
 * When an action is selected, shows a focused guided view.
 */

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BuildWithIVHero } from '@/components/build-with-iv/BuildWithIVHero';
import { ActionCardGrid } from '@/components/build-with-iv/ActionCardGrid';
import { GuidedActionView } from '@/components/build-with-iv/GuidedActionView';
import { setPageMeta } from '@/lib/seo';

export default function BuildWithIV() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { actionId } = useParams<{ actionId?: string }>();
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageMeta({
      title: 'Build with IV • ONE Signal',
      description: 'Your AI Chief of Staff is ready to help you take your next step.',
      canonicalPath: '/build',
    });
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      const { data } = await supabase
        .from('network_profiles')
        .select('display_name')
        .eq('user_id', user.id)
        .maybeSingle();
      setDisplayName(data?.display_name || null);
      setLoading(false);
    })();
  }, [user?.id]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top nav */}
      <div className="relative z-10 p-4 flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/dashboard')}
          className="gap-2 text-muted-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </Button>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 pb-16">
        {actionId ? (
          <GuidedActionView
            actionId={actionId}
            userId={user?.id || ''}
            onBack={() => navigate('/build')}
          />
        ) : (
          <>
            <BuildWithIVHero displayName={displayName} />
            <ActionCardGrid userId={user?.id || ''} />
          </>
        )}
      </div>
    </div>
  );
}