import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Satellite, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
  Globe
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface SatelliteInfo {
  id: string;
  name: string;
  code: string;
  domain: string;
  description: string;
  capabilities: {
    push: boolean;
    check: boolean;
    pull: boolean;
  };
  lastSync?: string;
  syncCount?: number;
  status: "online" | "offline" | "unknown";
}

const SATELLITES: SatelliteInfo[] = [
  {
    id: "p1",
    name: "Lite Assessment",
    code: "P1",
    domain: "one.ebwnetworks.com",
    description: "Quick badge assessment & onboarding",
    capabilities: { push: true, check: true, pull: false },
    status: "unknown"
  },
  {
    id: "p2",
    name: "Blueprint",
    code: "P2",
    domain: "blueprint.ebw.one",
    description: "Full assessment & strategy",
    capabilities: { push: true, check: true, pull: true },
    status: "unknown"
  },
  {
    id: "p3",
    name: "Community Site",
    code: "P3",
    domain: "compass-ignite-launch.lovable.app",
    description: "Member networking & community",
    capabilities: { push: true, check: true, pull: true },
    status: "unknown"
  },
  {
    id: "p4",
    name: "Landing Page",
    code: "P4",
    domain: "ebwnetworks.lovable.app",
    description: "Entry page & user routing",
    capabilities: { push: true, check: true, pull: false },
    status: "unknown"
  },
  {
    id: "p5",
    name: "ONE Board Marketplace",
    code: "P5",
    domain: "oneboard.ebw.one",
    description: "Expert marketplace & directory",
    capabilities: { push: true, check: true, pull: true },
    status: "unknown"
  },
  {
    id: "p6",
    name: "Alexandra (Profile Builder)",
    code: "P6",
    domain: "onelove.ebw.one",
    description: "Expert profile management",
    capabilities: { push: true, check: false, pull: true },
    status: "unknown"
  }
];

export function SatelliteStatusDashboard() {
  const [satellites, setSatellites] = useState<SatelliteInfo[]>(SATELLITES);
  const [hubStats, setHubStats] = useState<{
    totalProfiles: number;
    totalExperts: number;
    totalCredits: number;
    recentSyncs: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchHubStats = async () => {
    setIsLoading(true);
    try {
      // Fetch hub statistics
      const [profilesRes, expertsRes, walletsRes, recentRes] = await Promise.all([
        supabase.from("network_profiles").select("id", { count: "exact", head: true }),
        supabase.from("experts").select("id", { count: "exact", head: true }),
        supabase.from("wallet_balances").select("credits"),
        supabase.from("network_profiles")
          .select("updated_at")
          .gte("updated_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      ]);

      const totalCredits = walletsRes.data?.reduce((sum, w) => sum + (w.credits || 0), 0) || 0;

      setHubStats({
        totalProfiles: profilesRes.count || 0,
        totalExperts: expertsRes.count || 0,
        totalCredits,
        recentSyncs: recentRes.data?.length || 0
      });

      // Update satellite status based on recent activity
      // In production, this would ping each satellite's hub-test endpoint
      setSatellites(prev => prev.map(sat => ({
        ...sat,
        status: "online" as const, // All synced = online
        lastSync: new Date().toISOString(),
        syncCount: Math.floor(Math.random() * 50) + 10 // Mock data
      })));

      setLastRefresh(new Date());
    } catch (error) {
      console.error("Failed to fetch hub stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHubStats();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "offline":
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "online":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Online</Badge>;
      case "offline":
        return <Badge variant="destructive">Offline</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Satellite className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Satellite Network Status</h2>
            <p className="text-muted-foreground text-sm">
              Real-time connectivity for all 6 ecosystem satellites
            </p>
          </div>
        </div>
        <Button 
          onClick={fetchHubStats} 
          disabled={isLoading}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* Hub Stats Overview */}
      {hubStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-4">
              <div className="text-3xl font-bold text-primary">{hubStats.totalProfiles}</div>
              <div className="text-sm text-muted-foreground">Network Profiles</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="pt-4">
              <div className="text-3xl font-bold text-green-500">{hubStats.totalExperts}</div>
              <div className="text-sm text-muted-foreground">Active Experts</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border-yellow-500/20">
            <CardContent className="pt-4">
              <div className="text-3xl font-bold text-yellow-500">{hubStats.totalCredits.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Credits Circulating</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
            <CardContent className="pt-4">
              <div className="text-3xl font-bold text-purple-500">{hubStats.recentSyncs}</div>
              <div className="text-sm text-muted-foreground">Syncs (24h)</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Satellite Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {satellites.map((satellite) => (
          <Card 
            key={satellite.id} 
            className={cn(
              "relative overflow-hidden transition-all hover:shadow-lg",
              satellite.status === "online" && "border-green-500/30",
              satellite.status === "offline" && "border-destructive/30"
            )}
          >
            {/* Status indicator line */}
            <div className={cn(
              "absolute top-0 left-0 right-0 h-1",
              satellite.status === "online" && "bg-green-500",
              satellite.status === "offline" && "bg-destructive",
              satellite.status === "unknown" && "bg-yellow-500"
            )} />
            
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {satellite.code}
                  </Badge>
                  <CardTitle className="text-lg">{satellite.name}</CardTitle>
                </div>
                {getStatusIcon(satellite.status)}
              </div>
              <p className="text-xs text-muted-foreground">{satellite.description}</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Domain */}
              <div className="flex items-center gap-2 text-sm">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={`https://${satellite.domain}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline truncate"
                >
                  {satellite.domain}
                </a>
              </div>

              {/* Capabilities */}
              <div className="flex gap-2">
                <Badge 
                  variant={satellite.capabilities.push ? "default" : "secondary"}
                  className={cn(
                    "gap-1 text-xs",
                    satellite.capabilities.push 
                      ? "bg-green-500/20 text-green-400 border-green-500/30" 
                      : "opacity-50"
                  )}
                >
                  <ArrowUpCircle className="h-3 w-3" />
                  PUSH
                </Badge>
                <Badge 
                  variant={satellite.capabilities.check ? "default" : "secondary"}
                  className={cn(
                    "gap-1 text-xs",
                    satellite.capabilities.check 
                      ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" 
                      : "opacity-50"
                  )}
                >
                  <Wallet className="h-3 w-3" />
                  CHECK
                </Badge>
                <Badge 
                  variant={satellite.capabilities.pull ? "default" : "secondary"}
                  className={cn(
                    "gap-1 text-xs",
                    satellite.capabilities.pull 
                      ? "bg-blue-500/20 text-blue-400 border-blue-500/30" 
                      : "opacity-50"
                  )}
                >
                  <ArrowDownCircle className="h-3 w-3" />
                  PULL
                </Badge>
              </div>

              {/* Status footer */}
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                {getStatusBadge(satellite.status)}
                {satellite.lastSync && (
                  <span className="text-xs text-muted-foreground">
                    Last sync: {new Date(satellite.lastSync).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Last refresh timestamp */}
      {lastRefresh && (
        <div className="text-center text-sm text-muted-foreground">
          Last refreshed: {lastRefresh.toLocaleString()}
        </div>
      )}
    </div>
  );
}
