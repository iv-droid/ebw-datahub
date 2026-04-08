import { useState } from 'react';
import { Copy, Check, Share2, Zap, MousePointerClick, BookOpen, Users, Activity, ShoppingCart, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface DashboardSidebarProps {
  userId: string;
}

const earnOptions = [
  { icon: Share2, label: 'Share Your Link', sub: 'Per sign-up', credits: '+10', color: 'text-card-orange' },
  { icon: BookOpen, label: 'Complete Assessment', sub: 'Full assessment', credits: '+50', color: 'text-card-orange' },
  { icon: Users, label: 'Join Community', sub: 'One-time bonus', credits: '+25', color: 'text-card-orange' },
  { icon: Activity, label: 'Daily Activity', sub: 'Daily bonus', credits: '+5', color: 'text-card-orange' },
];

export const DashboardSidebar = ({ userId }: DashboardSidebarProps) => {
  const [copied, setCopied] = useState(false);
  const referralCode = userId.slice(0, 8).toUpperCase();

  // Fetch wallet balance
  const { data: wallet } = useQuery({
    queryKey: ['wallet-balance', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wallet_balances')
        .select('credits')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  // Fetch click stats
  const { data: clickStats } = useQuery({
    queryKey: ['referral-clicks', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('referral_clicks')
        .select('id')
        .eq('referrer_id', userId);
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch who invited this user
  const { data: referrer } = useQuery({
    queryKey: ['referrer', userId],
    queryFn: async () => {
      // First get the referred_by from current user's profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('referred_by')
        .eq('id', userId)
        .maybeSingle();
      
      if (profileError || !profile?.referred_by) return null;
      
      // Then get the referrer's name
      const { data: referrerProfile, error: referrerError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', profile.referred_by)
        .maybeSingle();
      
      if (referrerError) return null;
      return referrerProfile;
    },
  });

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  return (
    <aside className="w-full lg:w-80 flex-shrink-0 space-y-4">
      {/* Share Card */}
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-sm text-gray-900">Share The ONE Network</h4>
            <p className="text-xs text-gray-500">Earn 10 credits per signup</p>
          </div>
          <div className="p-2 rounded-full bg-[hsl(24,95%,53%)]/20">
            <Share2 className="w-5 h-5 text-[hsl(24,95%,53%)]" />
          </div>
        </div>
      </div>

      {/* Upgrade Card */}
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-sm text-gray-900">Upgrade to Pro</h4>
            <p className="text-xs text-gray-500">Unlock more benefits</p>
          </div>
          <div className="p-2 rounded-full bg-[hsl(217,91%,60%)]/20">
            <Zap className="w-5 h-5 text-[hsl(217,91%,60%)]" />
          </div>
        </div>
      </div>

      {/* Referral Code Card */}
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-full bg-[hsl(173,80%,45%)]/20">
            <MousePointerClick className="w-4 h-4 text-[hsl(173,80%,45%)]" />
          </div>
          <span className="text-sm font-medium text-gray-900">Your Referral Code</span>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 mb-2">
          <code className="text-lg flex-1 font-mono font-bold text-gray-900 tracking-wider blur-sm select-none">{referralCode}</code>
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-gray-100 opacity-50 cursor-not-allowed" disabled>
            <Copy className="w-3.5 h-3.5 text-gray-500" />
          </Button>
        </div>
        
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[hsl(24,95%,53%)]" />
          Every unique click earns you <span className="text-[hsl(24,95%,53%)] font-medium">1 credit</span> — share anywhere!
        </p>
      </div>

      {/* Who Invited You Card */}
      {referrer?.full_name && (
        <div className="bg-gradient-to-r from-[hsl(24,95%,53%)]/10 to-[hsl(24,95%,53%)]/5 backdrop-blur-sm border border-[hsl(24,95%,53%)]/20 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-[hsl(24,95%,53%)]/20">
              <Heart className="w-4 h-4 text-[hsl(24,95%,53%)]" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Invited By</p>
              <p className="text-sm font-semibold text-gray-900">{referrer.full_name}</p>
            </div>
          </div>
        </div>
      )}

      {/* Ways to Earn Credits */}
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Ways to Earn Credits
        </h4>
        <div className="space-y-2">
          {earnOptions.map((opt) => (
            <div key={opt.label} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="p-2 rounded-lg bg-gray-100">
                <opt.icon className="w-4 h-4 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{opt.label}</p>
                <p className="text-xs text-gray-500">{opt.sub}</p>
              </div>
              <span className="text-sm font-semibold text-[hsl(24,95%,53%)]">{opt.credits}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Balance Card */}
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Your Balance</span>
          <span className="text-2xl font-bold text-gray-900">{wallet?.credits || 0} credits</span>
        </div>
      </div>
    </aside>
  );
};
