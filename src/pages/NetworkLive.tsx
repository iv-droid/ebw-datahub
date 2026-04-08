/**
 * NetworkLive — Public real-time dashboard showing profiles populating live.
 * Accessible at /network-live. Shows new members joining in real time.
 */

import { useEffect, useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Footer } from '@/components/Footer';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Globe, TrendingUp, Sparkles, ArrowRight,
  Zap, Activity, Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import type { BeltColor } from '@/types/assessment';
import type { EntrepreneurType } from '@/lib/badgeUtils';

interface LiveProfile {
  id: string;
  display_name: string;
  business_name: string | null;
  belt_color: string | null;
  badge_level: string | null;
  user_type: string | null;
  location: string | null;
  industry: string[] | null;
  site_template_type: string | null;
  page_ready: boolean | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

function mapUserType(userType: string | null): EntrepreneurType {
  switch (userType) {
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_executive':
    case 'corporate_leader': return 'Executive Turned';
    default: return 'First Time';
  }
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function NetworkLive() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [realtimeFlash, setRealtimeFlash] = useState<string | null>(null);

  // Fetch recent profiles
  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['network-live-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('network_profiles')
        .select('id, display_name, business_name, belt_color, badge_level, user_type, location, industry, site_template_type, page_ready, photo_url, created_at, updated_at')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data || []) as LiveProfile[];
    },
    refetchInterval: 30000,
  });

  // Fetch counts
  const { data: stats } = useQuery({
    queryKey: ['network-live-stats'],
    queryFn: async () => {
      const [totalRes, liveRes, todayRes] = await Promise.all([
        supabase.from('network_profiles').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('network_profiles').select('id', { count: 'exact', head: true }).eq('page_ready', true),
        supabase.from('network_profiles').select('id', { count: 'exact', head: true })
          .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
      ]);
      return {
        total: totalRes.count || 0,
        live: liveRes.count || 0,
        today: todayRes.count || 0,
      };
    },
    refetchInterval: 15000,
  });

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('network-live-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'network_profiles' },
        (payload) => {
          console.log('[NetworkLive] Realtime event:', payload.eventType);
          queryClient.invalidateQueries({ queryKey: ['network-live-profiles'] });
          queryClient.invalidateQueries({ queryKey: ['network-live-stats'] });
          
          const newRecord = payload.new as any;
          if (newRecord?.display_name) {
            setRealtimeFlash(newRecord.display_name);
            setTimeout(() => setRealtimeFlash(null), 3000);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  const profilesWithPages = profiles.filter(p => p.page_ready);
  const profilesBuilding = profiles.filter(p => !p.page_ready);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <UniversalNavbar />
      
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -right-40 top-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute -left-20 bottom-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px]" />
        </div>
        
        <div className="container mx-auto px-4 py-12 md:py-16 max-w-6xl relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-primary">Live Feed</span>
          </div>
          <h1 className="font-playfair text-3xl md:text-5xl font-semibold tracking-tight text-foreground mb-3">
            The Network Is Growing
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Watch in real time as entrepreneurs, innovators, and leaders join the ONE Network. Every profile represents a new opportunity for connection.
          </p>

          {/* Realtime flash notification */}
          <AnimatePresence>
            {realtimeFlash && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium"
              >
                <Zap className="w-4 h-4" />
                <span className="capitalize">{realtimeFlash.replace(/-/g, ' ')}</span> just joined!
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-b border-border/50 bg-card/50">
        <div className="container mx-auto px-4 py-6 max-w-6xl">
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-foreground font-playfair">
                {stats?.total ?? '…'}
              </p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1 flex items-center justify-center gap-1">
                <Users className="w-3.5 h-3.5" /> Total Members
              </p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary font-playfair">
                {stats?.live ?? '…'}
              </p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1 flex items-center justify-center gap-1">
                <Globe className="w-3.5 h-3.5" /> Pages Live
              </p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-foreground font-playfair">
                {stats?.today ?? '…'}
              </p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1 flex items-center justify-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Joined Today
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Profiles Grid */}
      <main className="container mx-auto px-4 py-10 max-w-6xl flex-1">
        {/* Live Pages */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="font-playfair text-xl font-semibold text-foreground">Live ONEprint Pages</h2>
            <span className="ml-auto text-xs text-muted-foreground">{profilesWithPages.length} live</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {profilesWithPages.map((profile, i) => (
                  <ProfileCard key={profile.id} profile={profile} index={i} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Building / In Progress */}
        {profilesBuilding.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-muted-foreground" />
              <h2 className="font-playfair text-xl font-semibold text-foreground">Building Their Profile</h2>
              <span className="ml-auto text-xs text-muted-foreground">{profilesBuilding.length} in progress</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {profilesBuilding.slice(0, 20).map((profile) => (
                <div
                  key={profile.id}
                  className="p-3 rounded-xl border border-border/50 bg-card/50 flex items-center gap-3"
                >
                  <BadgeDisplay
                    entrepreneurType={mapUserType(profile.user_type)}
                    currentLevel={(profile.belt_color as BeltColor) || 'white'}
                    pastHighestLevel={null}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate capitalize">
                      {profile.display_name?.replace(/-/g, ' ')}
                    </p>
                    <p className="text-xs text-muted-foreground">{timeAgo(profile.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-16 text-center space-y-4"
        >
          <h2 className="font-playfair text-2xl font-semibold text-foreground">
            Ready to Join?
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Get your ONE Signal, your AI-generated profile page, and your BANXX wallet — all in under 5 minutes.
          </p>
          <Button
            size="lg"
            className="gap-2 text-lg px-8 py-6"
            onClick={() => navigate('/assessment/lite')}
          >
            Start by Getting Your ONE Signal Free
            <ArrowRight className="w-5 h-5" />
          </Button>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

function ProfileCard({ profile, index }: { profile: LiveProfile; index: number }) {
  const navigate = useNavigate();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: Math.min(index * 0.05, 0.5) }}
      onClick={() => navigate(`/u/${profile.display_name}`)}
      className="group cursor-pointer rounded-xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 overflow-hidden"
    >
      {/* Color accent bar */}
      <div className={`h-1 w-full ${
        profile.belt_color === 'black' ? 'bg-foreground' :
        profile.belt_color === 'purple' ? 'bg-purple-500' :
        profile.belt_color === 'blue' ? 'bg-blue-500' :
        profile.belt_color === 'green' ? 'bg-emerald-500' :
        profile.belt_color === 'orange' ? 'bg-orange-500' :
        profile.belt_color === 'yellow' ? 'bg-yellow-500' :
        'bg-muted-foreground/20'
      }`} />
      
      <div className="p-4 flex items-start gap-3">
        {/* Badge */}
        <div className="flex-shrink-0">
          <BadgeDisplay
            entrepreneurType={mapUserType(profile.user_type)}
            currentLevel={(profile.belt_color as BeltColor) || 'white'}
            pastHighestLevel={null}
            size="sm"
          />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground truncate capitalize group-hover:text-primary transition-colors">
            {profile.display_name?.replace(/-/g, ' ')}
          </p>
          {profile.business_name && (
            <p className="text-xs text-muted-foreground truncate">{profile.business_name}</p>
          )}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {profile.location && (
              <span className="text-xs text-muted-foreground">📍 {profile.location}</span>
            )}
            {profile.industry?.[0] && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground capitalize">
                {profile.industry[0]}
              </span>
            )}
          </div>
        </div>

        {/* View indicator */}
        <Eye className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
      </div>

      <div className="px-4 pb-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground capitalize">
          {profile.badge_level?.replace('_', ' ')}
        </span>
        <span className="text-xs text-muted-foreground">{timeAgo(profile.updated_at)}</span>
      </div>
    </motion.div>
  );
}
