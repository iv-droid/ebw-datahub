import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, MousePointerClick, Zap } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";
import { motion, AnimatePresence } from "framer-motion";

interface RealTimeGrowthTrackerProps {
  userId: string;
}

interface ClickEvent {
  id: string;
  source: string | null;
  created_at: string;
}

interface ChartDataPoint {
  time: string;
  clicks: number;
  credits: number;
}

export const RealTimeGrowthTracker = ({ userId }: RealTimeGrowthTrackerProps) => {
  const [recentClicks, setRecentClicks] = useState<ClickEvent[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [newClickFlash, setNewClickFlash] = useState(false);

  // Fetch initial data - personal (filtered by userId)
  useEffect(() => {
    const fetchInitialData = async () => {
      const { data, error } = await supabase
        .from("referral_clicks")
        .select("id, source, created_at")
        .eq("referrer_id", userId)
        .order("created_at", { ascending: true });

      if (!error && data) {
        setRecentClicks(data.slice(-10));
        setTotalClicks(data.length);
        
        // Build chart data from historical clicks
        const clicksByHour = new Map<string, number>();
        data.forEach((click) => {
          const hour = new Date(click.created_at).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          });
          clicksByHour.set(hour, (clicksByHour.get(hour) || 0) + 1);
        });

        let cumulative = 0;
        const chartPoints: ChartDataPoint[] = [];
        clicksByHour.forEach((count, time) => {
          cumulative += count;
          chartPoints.push({ time, clicks: count, credits: cumulative });
        });
        
        // Ensure we have at least some data points for the chart
        if (chartPoints.length === 0) {
          const now = new Date();
          for (let i = 5; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 3600000);
            chartPoints.push({
              time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              clicks: 0,
              credits: 0
            });
          }
        }
        
        setChartData(chartPoints);
      }
    };

    fetchInitialData();
  }, [userId]);

  // Subscribe to real-time updates - personal only
  useEffect(() => {
    const channel = supabase
      .channel('referral-clicks-realtime-personal')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'referral_clicks',
          filter: `referrer_id=eq.${userId}`
        },
        (payload) => {
          const newClick = payload.new as ClickEvent;
          
          // Flash animation
          setNewClickFlash(true);
          setTimeout(() => setNewClickFlash(false), 1000);
          
          // Update recent clicks
          setRecentClicks((prev) => [...prev.slice(-9), newClick]);
          setTotalClicks((prev) => prev + 1);
          
          // Update chart data
          const time = new Date(newClick.created_at).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          });
          
          setChartData((prev) => {
            const lastCredits = prev.length > 0 ? prev[prev.length - 1].credits : 0;
            const existingPoint = prev.find(p => p.time === time);
            
            if (existingPoint) {
              return prev.map(p => 
                p.time === time 
                  ? { ...p, clicks: p.clicks + 1, credits: p.credits + 1 }
                  : p
              );
            }
            
            return [...prev.slice(-11), { time, clicks: 1, credits: lastCredits + 1 }];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const getSourceEmoji = (source: string | null) => {
    switch (source) {
      case 'email': return '📧';
      case 'social': return '📱';
      case 'linkedin': return '💼';
      case 'twitter': return '🐦';
      case 'facebook': return '👥';
      default: return '🔗';
    }
  };

  return (
    <Card className={`relative overflow-hidden transition-all duration-300 ${newClickFlash ? 'ring-2 ring-primary shadow-lg shadow-primary/20' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            My Growth Tracker
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Watch your personal referrals grow in real-time
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Growth Chart */}
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCredits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10 }} 
                stroke="hsl(var(--muted-foreground))"
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 10 }} 
                stroke="hsl(var(--muted-foreground))"
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Area 
                type="monotone" 
                dataKey="credits" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                fill="url(#colorCredits)"
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(var(--primary))' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">{totalClicks}</div>
            <div className="text-xs text-muted-foreground">My Clicks</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-green-500">+{totalClicks}</div>
            <div className="text-xs text-muted-foreground">Credits Earned</div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Zap className="h-4 w-4 text-yellow-500" />
            Recent Activity
          </div>
          <div className="max-h-24 overflow-y-auto space-y-1">
            <AnimatePresence>
              {recentClicks.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-2">
                  Share your link and watch clicks appear here live!
                </p>
              ) : (
                recentClicks.slice().reverse().map((click, index) => (
                  <motion.div
                    key={click.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-2 text-xs p-2 bg-muted/30 rounded"
                  >
                    <MousePointerClick className="h-3 w-3 text-primary" />
                    <span>{getSourceEmoji(click.source)}</span>
                    <span className="text-muted-foreground">
                      Click from {click.source || 'direct link'}
                    </span>
                    <span className="ml-auto text-muted-foreground">
                      {new Date(click.created_at).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </CardContent>

      {/* Flash overlay for new clicks */}
      <AnimatePresence>
        {newClickFlash && (
          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 bg-primary/10 pointer-events-none"
          />
        )}
      </AnimatePresence>
    </Card>
  );
};
