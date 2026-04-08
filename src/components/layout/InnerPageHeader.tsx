/**
 * InnerPageHeader
 * 
 * Shared minimal header for all inner pages linked from the Command Center.
 * Shows: back button (navigate(-1)), page title, and "My Page" profile link.
 * Replaces old Header/navbar on these pages for a clean, app-like experience.
 */

import { useNavigate } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface InnerPageHeaderProps {
  title: string;
  subtitle?: string;
  /** Optional icon element to show next to title */
  icon?: React.ReactNode;
  /** Additional actions to render on the right side */
  actions?: React.ReactNode;
}

export function InnerPageHeader({ title, subtitle, icon, actions }: InnerPageHeaderProps) {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const isEmbed = new URLSearchParams(window.location.search).get('embed') === 'true';

  if (isEmbed) return null;
  const { user } = useAuth();

  const { data: profileSlug } = useQuery({
    queryKey: ['inner-header-slug', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('network_profiles')
        .select('display_name')
        .eq('user_id', user.id)
        .maybeSingle();
      return data?.display_name?.toLowerCase().replace(/\s+/g, '-') || null;
    },
    enabled: !!user?.id,
    staleTime: 60_000,
  });

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between max-w-6xl">
        {/* Left: Back + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="flex-shrink-0 h-9 w-9 rounded-full"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-foreground flex items-center gap-2 truncate">
              {icon}
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Right: Actions + My Page */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {actions}
          {profileSlug && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/u/${profileSlug}`)}
              className="gap-1.5 text-xs hidden sm:inline-flex"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              IVONE
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="gap-1.5 text-xs"
          >
            Dashboard
          </Button>
        </div>
      </div>
    </header>
  );
}
