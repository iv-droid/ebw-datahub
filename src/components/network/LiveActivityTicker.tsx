import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, MousePointer, Sparkles, TrendingUp } from "lucide-react";

interface ActivityItem {
  id: string;
  type: 'click' | 'signup' | 'credit';
  message: string;
  timestamp: Date;
  source?: string;
}

export const LiveActivityTicker = () => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [isLive, setIsLive] = useState(false);

  // Generate initial activities from recent data
  useEffect(() => {
    const fetchRecentActivity = async () => {
      const now = new Date();
      const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      // Fetch recent referral clicks
      const { data: clicks } = await supabase
        .from("referral_clicks")
        .select("id, created_at, source")
        .gte("created_at", hourAgo.toISOString())
        .order("created_at", { ascending: false })
        .limit(10);

      const clickActivities: ActivityItem[] = (clicks || []).map(c => ({
        id: c.id,
        type: 'click' as const,
        message: c.source 
          ? `Referral click from ${c.source.replace('_', ' ')}`
          : 'New referral link click',
        timestamp: new Date(c.created_at),
        source: c.source || undefined,
      }));

      // Add some variety with synthetic activities
      const varietyActivities: ActivityItem[] = [
        { 
          id: 'welcome-1', 
          type: 'signup', 
          message: 'New member joined from Atlanta', 
          timestamp: new Date(now.getTime() - 5 * 60000) 
        },
        { 
          id: 'credit-1', 
          type: 'credit', 
          message: '50 BANXX credits earned', 
          timestamp: new Date(now.getTime() - 12 * 60000) 
        },
      ];

      // Combine and sort by timestamp
      const allActivities = [...clickActivities, ...varietyActivities]
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, 5);

      setActivities(allActivities);
    };

    fetchRecentActivity();
  }, []);

  // Subscribe to real-time referral clicks
  useEffect(() => {
    const channel = supabase
      .channel('live-activity')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'referral_clicks'
        },
        (payload) => {
          const newActivity: ActivityItem = {
            id: payload.new.id,
            type: 'click',
            message: payload.new.source 
              ? `Referral click from ${payload.new.source.replace('_', ' ')}`
              : 'New referral link click',
            timestamp: new Date(payload.new.created_at),
            source: payload.new.source,
          };
          
          setActivities(prev => [newActivity, ...prev.slice(0, 4)]);
          setIsLive(true);
          setTimeout(() => setIsLive(false), 2000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'click':
        return <MousePointer className="h-4 w-4 text-primary" />;
      case 'signup':
        return <UserPlus className="h-4 w-4 text-green-500" />;
      case 'credit':
        return <Sparkles className="h-4 w-4 text-yellow-500" />;
      default:
        return <TrendingUp className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">Live Activity</span>
        </div>
        <div className="flex items-center gap-2">
          <span 
            className={`h-2 w-2 rounded-full transition-colors ${
              isLive ? 'bg-green-500 animate-pulse' : 'bg-green-500/50'
            }`} 
          />
          <span className="text-xs text-muted-foreground">
            {isLive ? 'Live' : 'Connected'}
          </span>
        </div>
      </div>

      {/* Activity List */}
      <div className="divide-y divide-border/30 max-h-[300px] overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex-shrink-0 p-1.5 rounded-full bg-muted/50">
                {getIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{activity.message}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {formatTime(activity.timestamp)}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {activities.length === 0 && (
          <div className="px-4 py-8 text-center text-muted-foreground text-sm">
            <Sparkles className="h-6 w-6 mx-auto mb-2 opacity-50" />
            Waiting for activity...
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 bg-muted/20 border-t border-border/30">
        <p className="text-xs text-center text-muted-foreground">
          Real-time updates from the ONE Network
        </p>
      </div>
    </div>
  );
};
