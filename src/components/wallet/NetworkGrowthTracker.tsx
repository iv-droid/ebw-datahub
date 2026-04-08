import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, MousePointerClick, Zap, Users, Globe } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";
import { motion, AnimatePresence } from "framer-motion";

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

interface CertificationCounts {
  general: number;
  certified: number;
  verified: number;
}

export const NetworkGrowthTracker = () => {
  const navigate = useNavigate();
  const [recentClicks, setRecentClicks] = useState<ClickEvent[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [totalMembers, setTotalMembers] = useState(0);
  const [certCounts, setCertCounts] = useState<CertificationCounts>({ general: 0, certified: 0, verified: 0 });
  const [newClickFlash, setNewClickFlash] = useState(false);

  // Fetch initial data - use public API for unauthenticated, direct query for authenticated
  useEffect(() => {
    const fetchInitialData = async () => {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        // Authenticated: Fetch clicks from database directly
        const { data, error } = await supabase
          .from("referral_clicks")
          .select("id, source, created_at")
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

        // Fetch members (network_profiles) + contacts (hub_contacts) for total network
        const [profilesResult, contactsCountResult] = await Promise.all([
          supabase
            .from("network_profiles")
            .select("certification_status")
            .eq("is_active", true),
          supabase
            .from("hub_contacts")
            .select("id", { count: 'exact', head: true }),
        ]);
        
        const profiles = profilesResult.data;
        const contactsCount = contactsCountResult.count || 0;
        
        if (profiles) {
          setTotalMembers(profiles.length + contactsCount);
          const counts = { general: 0, certified: 0, verified: 0 };
          profiles.forEach(p => {
            const status = p.certification_status || 'general';
            if (status in counts) {
              counts[status as keyof CertificationCounts]++;
            } else {
              counts.general++;
            }
          });
          setCertCounts(counts);
        }
      } else {
        // Unauthenticated: Use public API (now includes click data!)
        try {
          const { data, error } = await supabase.functions.invoke('public-network-stats');
          
          if (!error && data) {
            setTotalMembers((data.totalMembers || 0) + (data.totalContacts || 0));
            setTotalClicks(data.totalClicks || 0);
            
            // Use real click data from API
            if (data.recentClicks && data.recentClicks.length > 0) {
              setRecentClicks(data.recentClicks.slice(-10));
              
              // Build chart data from recent clicks
              const clicksByHour = new Map<string, number>();
              data.recentClicks.forEach((click: ClickEvent) => {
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
              
              setChartData(chartPoints);
            } else {
              // No clicks yet - show placeholder
              const now = new Date();
              const placeholderChart: ChartDataPoint[] = [];
              for (let i = 5; i >= 0; i--) {
                const time = new Date(now.getTime() - i * 3600000);
                placeholderChart.push({
                  time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  clicks: 0,
                  credits: 0
                });
              }
              setChartData(placeholderChart);
            }
            
            // Map badge counts to certification-like display
            const badgeCounts = data.badgeCounts || {};
            const certifiedCount = (badgeCounts.deal_making || 0) + (badgeCounts.scaling || 0) + (badgeCounts.proven || 0);
            const potentialCount = (badgeCounts.emerging || 0) + (badgeCounts.rising || 0) + (badgeCounts.growing || 0) + (badgeCounts.owning || 0);
            
            setCertCounts({
              general: potentialCount || data.totalMembers || 0,
              certified: certifiedCount || 0,
              verified: 0
            });
          }
        } catch (err) {
          console.error('Error fetching public network stats:', err);
          // Fallback chart
          const now = new Date();
          const fallbackChart: ChartDataPoint[] = [];
          for (let i = 5; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 3600000);
            fallbackChart.push({
              time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              clicks: 0,
              credits: 0
            });
          }
          setChartData(fallbackChart);
        }
      }
    };

    fetchInitialData();
  }, []);

  // Subscribe to real-time updates - entire network
  useEffect(() => {
    const channel = supabase
      .channel('network-growth-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'referral_clicks'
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
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'network_profiles'
        },
        () => {
          setTotalMembers((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
    <Card className={`relative overflow-hidden transition-all duration-300 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-accent/5 ${newClickFlash ? 'ring-2 ring-primary shadow-lg shadow-primary/20' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            Network Growth — Live
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-xs text-muted-foreground">LIVE</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Watch The ONE Network grow in real-time
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Growth Chart */}
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorNetworkCredits" x1="0" y1="0" x2="0" y2="1">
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
                fill="url(#colorNetworkCredits)"
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(var(--primary))' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Total Network Stats */}
        <div className="p-4 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg border border-primary/20 mb-4">
          <div className="text-center mb-3">
            <div className="text-3xl font-bold text-primary">{totalMembers}</div>
            <div className="text-sm font-medium text-foreground">Total Network Members</div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-background/50 rounded">
              <div className="text-lg font-semibold text-muted-foreground">{certCounts.general}</div>
              <div className="text-[10px] text-muted-foreground">Potential</div>
            </div>
            <div className="p-2 bg-background/50 rounded">
              <div className="text-lg font-semibold text-green-500">{certCounts.certified}</div>
              <div className="text-[10px] text-muted-foreground">Certified</div>
            </div>
            <div className="p-2 bg-background/50 rounded">
              <div className="text-lg font-semibold text-blue-500">{certCounts.verified}</div>
              <div className="text-[10px] text-muted-foreground">Verified</div>
            </div>
          </div>
        </div>

        {/* Live Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          <button 
            onClick={() => navigate('/network')}
            className="text-center p-3 bg-card rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <div className="text-2xl font-bold text-primary">{totalMembers}</div>
            <div className="text-xs text-muted-foreground">View Directory</div>
          </button>
          <div className="text-center p-3 bg-card rounded-lg border border-border">
            <div className="text-2xl font-bold text-foreground">{totalClicks}</div>
            <div className="text-xs text-muted-foreground">Network Clicks</div>
          </div>
          <div className="text-center p-3 bg-card rounded-lg border border-border">
            <div className="text-2xl font-bold text-green-500">+{totalClicks}</div>
            <div className="text-xs text-muted-foreground">Credits Generated</div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Zap className="h-4 w-4 text-yellow-500" />
            Live Activity
          </div>
          <div className="max-h-24 overflow-y-auto space-y-1">
            <AnimatePresence>
              {recentClicks.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-2">
                  Network activity will appear here in real-time!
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
                      New click from {click.source || 'direct link'}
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
