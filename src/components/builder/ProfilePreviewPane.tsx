import { ExpertCard, ExpertCardData } from '@/components/expert';
import { StripeConnectCard } from '@/components/wallet/StripeConnectCard';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Upload, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import type { StagedChange } from './AlexandraSidebar';

interface ProfilePreviewPaneProps {
  cardData: ExpertCardData;
  userId?: string;
  stagedChanges: StagedChange[];
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function ProfilePreviewPane({ 
  cardData, 
  userId,
  stagedChanges,
  onRefresh,
  isRefreshing = false
}: ProfilePreviewPaneProps) {
  const navigate = useNavigate();

  const handleSyncToOneBoard = async () => {
    if (!userId) return;
    
    try {
      const { data: expertData, error: expertError } = await supabase
        .from('experts')
        .select('id, name, title, hourly_rate, expertise, website_url, image_url, is_available, show_pricing, show_in_ambassador_directory')
        .eq('user_id', userId)
        .maybeSingle();

      if (expertError) {
        toast.error(`Verification failed: ${expertError.message}`);
        return;
      }

      if (!expertData) {
        toast.warning('No expert profile found. Complete your profile with Alexandra first.');
        return;
      }

      const issues: string[] = [];
      if (!expertData.name) issues.push('Name');
      if (!expertData.image_url) issues.push('Profile Image');
      if (!expertData.hourly_rate) issues.push('Rate');

      onRefresh();

      if (issues.length > 0) {
        toast.warning(`Profile synced with missing fields: ${issues.join(', ')}`, {
          description: 'Complete these to maximize visibility on ONE Board'
        });
      } else {
        toast.success('Sync verified! Your profile is ready for ONE Board.', {
          description: `Rate: $${expertData.hourly_rate}/15min • Pricing: ${expertData.show_pricing ? 'Visible' : 'Hidden'}`
        });
      }
    } catch (err: any) {
      toast.error(err.message || 'Sync verification failed');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[hsl(30,20%,98%)] relative overflow-hidden">
      {/* Watercolor paint splash effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-20 top-1/4 w-[500px] h-[500px] bg-[hsl(15,75%,88%)]/50 rounded-full blur-[80px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[hsl(350,60%,90%)]/40 rounded-full blur-[60px]" />
        <div className="absolute top-20 -left-10 w-[300px] h-[400px] bg-[hsl(190,50%,85%)]/35 rounded-full blur-[60px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-gray-200/60 bg-white/70 backdrop-blur-xl flex-shrink-0">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => navigate('/dashboard')}
              className="border-2 border-gray-400 text-gray-700 hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display font-bold text-xl text-gray-900">Profile Builder</h1>
              <p className="text-xs text-gray-600">Build your ONE Board profile with Alexandra</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRefresh}
              disabled={isRefreshing}
              className="gap-2 border-2 border-gray-400 text-gray-900 hover:bg-gray-100"
            >
              <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
              Refresh
            </Button>
            <Button 
              variant="glow" 
              size="sm" 
              onClick={handleSyncToOneBoard}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              Sync to ONE Board
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 overflow-auto p-8">
        <div className="max-w-md mx-auto space-y-6">
          {/* Live Preview Label */}
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Eye className="w-4 h-4" />
            <span>Live Preview — This is how you'll appear on ONE Board</span>
          </div>

          {/* Staged Changes Indicator */}
          {stagedChanges.length > 0 && (
            <div className="text-center">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                {stagedChanges.length} pending change{stagedChanges.length > 1 ? 's' : ''} — say "save" to apply
              </span>
            </div>
          )}

          {/* Expert Card Preview */}
          <div className="transform hover:scale-[1.02] transition-transform duration-300">
            <ExpertCard expert={cardData} variant="card" />
          </div>

          {/* Stripe Connect */}
          <div className="mt-8">
            <StripeConnectCard />
          </div>
        </div>
      </div>
    </div>
  );
}
