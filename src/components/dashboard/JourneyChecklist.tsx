/**
 * JourneyChecklist — Compact dashboard widget showing Stage 1 progress
 * Data stored in network_profiles.onboarding_progress JSONB
 */

import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, ChevronRight, Zap, Rocket } from 'lucide-react';

interface ChecklistItem {
  id: string;
  label: string;
  autoCheck: (profile: any, wallet: any) => boolean;
  route?: string;
}

const STAGE_1_ITEMS: ChecklistItem[] = [
  { id: 'account_created', label: 'Create Account', autoCheck: () => true },
  { id: 'assessment_complete', label: 'Complete Assessment', autoCheck: (p) => p?.canonical_assessment_id != null },
  { id: 'page_live', label: 'See Your WOW Page', autoCheck: (p) => p?.page_ready === true, route: '/u/' },
  { id: 'photo_uploaded', label: 'Upload Photo', autoCheck: (p) => p?.has_photo === true },
  { id: 'profile_edited', label: 'Edit Profile Content', autoCheck: (p) => !!(p?.headline || p?.bio) },
  { id: 'stripe_connected', label: 'Connect Stripe', autoCheck: (p) => !!p?.stripe_account_id, route: '/earn' },
  { id: 'wallet_visited', label: 'Visit BANXX Wallet', autoCheck: (_p, w) => w != null, route: '/wallet' },
  { id: 'command_center', label: 'Visit Command Center', autoCheck: () => true },
  { id: 'community_joined', label: 'Join Community', autoCheck: () => false, route: '/discover' },
];

interface JourneyChecklistWidgetProps {
  userId: string;
}

export function JourneyChecklistWidget({ userId }: JourneyChecklistWidgetProps) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: pData }, { data: wData }] = await Promise.all([
        supabase.from('network_profiles')
          .select('canonical_assessment_id, page_ready, has_photo, headline, bio, stripe_account_id, display_name, onboarding_progress')
          .eq('user_id', userId).maybeSingle(),
        supabase.from('wallet_balances')
          .select('credits').eq('user_id', userId).maybeSingle(),
      ]);
      setProfile(pData);
      setWallet(wData);
      setLoading(false);
    })();
  }, [userId]);

  if (loading) return null;

  const completed = STAGE_1_ITEMS.filter(item => item.autoCheck(profile, wallet)).length;
  const total = STAGE_1_ITEMS.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Rocket className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Stage 1: ASK
          </span>
        </div>
        <button
          onClick={() => navigate('/my-checklist')}
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          View all 7 stages <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">{completed}/{total} complete</span>
          <span className="font-medium text-primary">{pct}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Items */}
      <div className="space-y-1.5">
        {STAGE_1_ITEMS.map(item => {
          const done = item.autoCheck(profile, wallet);
          return (
            <button
              key={item.id}
              onClick={() => {
                if (!done && item.route) {
                  const route = item.id === 'page_live' && profile?.display_name
                    ? `/u/${profile.display_name}` : item.route;
                  navigate(route);
                }
              }}
              className={`w-full flex items-center gap-2.5 py-1.5 px-2 rounded-lg text-left text-sm transition-colors ${
                done ? 'text-muted-foreground' : 'text-foreground hover:bg-muted/50 cursor-pointer'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground/50 flex-shrink-0" />
              )}
              <span className={done ? 'line-through' : ''}>{item.label}</span>
              {!done && item.route && (
                <ChevronRight className="w-3 h-3 ml-auto text-muted-foreground" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
