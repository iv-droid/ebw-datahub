/**
 * CEO/CFO Command Center
 * Internal executive dashboard for platform oversight
 */

import { useEffect, useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Founders50AdminTab } from '@/components/admin/Founders50AdminTab';
import {
  ArrowLeft, Users, Database, Activity, TrendingUp,
  Search, Download, Mail, Building2, Shield, Wallet,
  BarChart3, Globe, UserCheck, Loader2, ChevronLeft, ChevronRight, RefreshCw, Play,
  LogIn, Eye
} from 'lucide-react';

// ─── KPI Card ───
function KPICard({ label, value, icon: Icon, accent = false }: { label: string; value: string | number; icon: React.ElementType; accent?: boolean }) {
  return (
    <Card className={accent ? 'border-primary/30 bg-primary/5' : ''}>
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          </div>
          <div className={`p-2.5 rounded-xl ${accent ? 'bg-primary/10' : 'bg-muted'}`}>
            <Icon className={`w-5 h-5 ${accent ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Category badge color map ───
const categoryColors: Record<string, string> = {
  investor_vc: 'bg-blue-500/10 text-blue-600 border-blue-200',
  investor_angel: 'bg-violet-500/10 text-violet-600 border-violet-200',
  investor_corporate_venture: 'bg-cyan-500/10 text-cyan-600 border-cyan-200',
  investor_family_office: 'bg-indigo-500/10 text-indigo-600 border-indigo-200',
  investor_accelerator: 'bg-teal-500/10 text-teal-600 border-teal-200',
  expert_advisor: 'bg-amber-500/10 text-amber-600 border-amber-200',
  expert_ambassador: 'bg-orange-500/10 text-orange-600 border-orange-200',
  network_member: 'bg-green-500/10 text-green-600 border-green-200',
  entrepreneur_first_time: 'bg-rose-500/10 text-rose-600 border-rose-200',
  entrepreneur_proven: 'bg-pink-500/10 text-pink-600 border-pink-200',
};

function formatCategory(cat: string | null) {
  if (!cat) return 'Unknown';
  return cat.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

export default function CEODashboard() {
  const { user, loading: authLoading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [adminChecked, setAdminChecked] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [enriching, setEnriching] = useState(false);

  const triggerCCProImport = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await supabase.functions.invoke('cc-pro-import');
      if (res.error) throw res.error;
      toast({ title: 'CC Pro Sync Started', description: `Imported ${res.data?.total_pushed || 0} contacts` });
      queryClient.invalidateQueries({ queryKey: ['ceo-kpis'] });
      queryClient.invalidateQueries({ queryKey: ['ceo-enrichment-stats'] });
    } catch (e) {
      toast({ title: 'Sync Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' });
    } finally {
      setSyncing(false);
    }
  }, [toast, queryClient]);

  const triggerEnrichment = useCallback(async () => {
    setEnriching(true);
    try {
      const res = await supabase.functions.invoke('batch-enrich');
      if (res.error) throw res.error;
      toast({ title: 'Enrichment Run Complete', description: `Processed ${res.data?.processed || 0} contacts (Apollo: ${res.data?.apollo_enriched || 0}, Perplexity: ${res.data?.perplexity_enriched || 0})` });
      queryClient.invalidateQueries({ queryKey: ['ceo-enrichment-stats'] });
    } catch (e) {
      toast({ title: 'Enrichment Error', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' });
    } finally {
      setEnriching(false);
    }
  }, [toast, queryClient]);

  // ─── Auth gate — wait for admin role to resolve ───
  useEffect(() => {
    if (!authLoading && user) {
      // Give the admin role check time to resolve
      const timer = setTimeout(() => setAdminChecked(true), 500);
      return () => clearTimeout(timer);
    }
    if (!authLoading && !user) {
      navigate('/dashboard');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (adminChecked && !isHubAdmin) {
      navigate('/dashboard');
    }
  }, [adminChecked, isHubAdmin, navigate]);

  // ─── Platform KPIs ───
  const { data: kpis } = useQuery({
    queryKey: ['ceo-kpis'],
    queryFn: async () => {
      const [profiles, networkProfiles, contacts, leads, wallets, sessions] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('network_profiles').select('id', { count: 'exact', head: true }),
        supabase.from('hub_contacts').select('id', { count: 'exact', head: true }),
        supabase.from('worldwide_stage_leads').select('id', { count: 'exact', head: true }),
        supabase.from('wallet_balances').select('credits, cash_balance'),
        supabase.from('agent_sessions').select('id', { count: 'exact', head: true }),
      ]);

      const totalCredits = (wallets.data || []).reduce((sum, w) => sum + (w.credits || 0), 0);

      return {
        totalUsers: profiles.count || 0,
        networkProfiles: networkProfiles.count || 0,
        hubContacts: contacts.count || 0,
        stageLeads: leads.count || 0,
        totalBanxx: totalCredits,
        agentSessions: sessions.count || 0,
      };
    },
    enabled: !!user && isHubAdmin,
  });

  // ─── Enrichment stats ───
  const { data: enrichmentStats } = useQuery({
    queryKey: ['ceo-enrichment-stats'],
    queryFn: async () => {
      const { data } = await supabase
        .from('hub_contacts')
        .select('profile_status');
      if (!data) return { pending: 0, enriching: 0, complete: 0, error: 0, total: 0 };
      const counts: Record<string, number> = { pending: 0, enriching: 0, complete: 0, error: 0 };
      data.forEach(r => {
        const s = (r as any).profile_status || 'pending';
        counts[s] = (counts[s] || 0) + 1;
      });
      return { ...counts, total: data.length };
    },
    enabled: !!user && isHubAdmin,
    refetchInterval: 60000, // refresh every minute
  });

  // ─── Contact category breakdown ───
  const { data: categoryBreakdown } = useQuery({
    queryKey: ['ceo-contact-categories'],
    queryFn: async () => {
      const { data } = await supabase
        .from('hub_contacts')
        .select('contact_category');
      if (!data) return [];
      const counts: Record<string, number> = {};
      data.forEach(r => {
        const cat = r.contact_category || 'uncategorized';
        counts[cat] = (counts[cat] || 0) + 1;
      });
      return Object.entries(counts)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);
    },
    enabled: !!user && isHubAdmin,
  });

  // ─── Contacts table state ───
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const pageSize = 25;

  const { data: contactsData, isLoading: contactsLoading } = useQuery({
    queryKey: ['ceo-contacts', search, categoryFilter, page],
    queryFn: async () => {
      let query = supabase
        .from('hub_contacts')
        .select('id, name, email, company, title, contact_category, source, status, firm_name, industries, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (search) {
        query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,company.ilike.%${search}%,firm_name.ilike.%${search}%`);
      }
      if (categoryFilter !== 'all') {
        query = query.eq('contact_category', categoryFilter);
      }

      const { data, count } = await query;
      return { contacts: data || [], total: count || 0 };
    },
    enabled: !!user && isHubAdmin,
  });

  // ─── Recent signups ───
  const { data: recentUsers } = useQuery({
    queryKey: ['ceo-recent-users'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, email, created_at')
        .order('created_at', { ascending: false })
        .limit(10);
      return data || [];
    },
    enabled: !!user && isHubAdmin,
  });

  // ─── Login activity ───
  const { data: loginActivity } = useQuery({
    queryKey: ['ceo-login-activity'],
    queryFn: async () => {
      const { data } = await supabase
        .from('auth_activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      return data || [];
    },
    enabled: !!user && isHubAdmin,
    refetchInterval: 30000,
  });

  // ─── All registered users with activity data ───
  const { data: userInsights } = useQuery({
    queryKey: ['ceo-user-insights'],
    queryFn: async () => {
      const [profilesRes, networkRes, walletsRes, assessmentsRes] = await Promise.all([
        supabase.from('profiles').select('id, email, full_name, created_at, referred_by'),
        supabase.from('network_profiles').select('user_id, display_name, belt_color, badge_level, onboarding_status, onboarding_step, updated_at, business_name, membership_tier'),
        supabase.from('wallet_balances').select('user_id, credits, lifetime_credits'),
        supabase.from('assessment_data').select('user_id, source, overall_score, completed_at'),
      ]);

      const networkMap = new Map((networkRes.data || []).map(n => [n.user_id, n]));
      const walletMap = new Map((walletsRes.data || []).map(w => [w.user_id, w]));
      const assessmentMap = new Map((assessmentsRes.data || []).map(a => [a.user_id, a]));

      return (profilesRes.data || []).map(p => ({
        ...p,
        network: networkMap.get(p.id),
        wallet: walletMap.get(p.id),
        assessment: assessmentMap.get(p.id),
      })).sort((a, b) => {
        const aDate = a.network?.updated_at || a.created_at;
        const bDate = b.network?.updated_at || b.created_at;
        return new Date(bDate).getTime() - new Date(aDate).getTime();
      });
    },
    enabled: !!user && isHubAdmin,
  });

  if (authLoading || !adminChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isHubAdmin) return null;

  const totalPages = Math.ceil((contactsData?.total || 0) / pageSize);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="container mx-auto px-4 py-3 flex items-center gap-4 max-w-7xl">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <div>
              <h1 className="font-semibold text-foreground text-sm">CEO / CFO Command Center</h1>
              <p className="text-xs text-muted-foreground">Internal Platform Intelligence</p>
            </div>
          </div>
          <Badge variant="outline" className="ml-auto text-xs border-primary/30 text-primary">
            Admin Only
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-7xl space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <KPICard label="Total Users" value={kpis?.totalUsers || 0} icon={Users} accent />
          <KPICard label="Network Profiles" value={kpis?.networkProfiles || 0} icon={UserCheck} />
          <KPICard label="Hub Contacts" value={kpis?.hubContacts || 0} icon={Database} accent />
          <KPICard label="Stage Leads" value={kpis?.stageLeads || 0} icon={Globe} />
          <KPICard label="BANXX Circulating" value={kpis?.totalBanxx || 0} icon={Wallet} />
          <KPICard label="Agent Sessions" value={kpis?.agentSessions || 0} icon={Activity} />
        </div>

        {/* Enrichment Progress + Actions */}
        <Card>
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Profile Enrichment Pipeline</h3>
                <p className="text-xs text-muted-foreground">Apollo + Perplexity • Auto-runs every 30 min • CC Pro sync every 6h</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={triggerCCProImport}
                  disabled={syncing}
                  className="gap-1.5 text-xs"
                >
                  {syncing ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                  Sync CC Pro
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={triggerEnrichment}
                  disabled={enriching}
                  className="gap-1.5 text-xs"
                >
                  {enriching ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                  Run Enrichment
                </Button>
                {enrichmentStats && (
                  <Badge variant="outline" className="text-xs">
                    {enrichmentStats.complete}/{enrichmentStats.total} complete
                  </Badge>
                )}
              </div>
            </div>
            {enrichmentStats && enrichmentStats.total > 0 && (
              <>
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${Math.round((enrichmentStats.complete / enrichmentStats.total) * 100)}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div>
                    <p className="text-lg font-bold text-amber-500">{enrichmentStats.pending}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Pending</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-blue-500">{enrichmentStats.enriching}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Enriching</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-green-500">{enrichmentStats.complete}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Complete</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-red-500">{enrichmentStats.error}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Errors</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>



        <Tabs defaultValue="contacts" className="space-y-4">
          <TabsList>
            <TabsTrigger value="contacts" className="gap-1.5">
              <Database className="w-3.5 h-3.5" /> Contacts Database
            </TabsTrigger>
            <TabsTrigger value="activity" className="gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Recent Activity
            </TabsTrigger>
            <TabsTrigger value="breakdown" className="gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> Category Breakdown
            </TabsTrigger>
            <TabsTrigger value="logins" className="gap-1.5">
              <LogIn className="w-3.5 h-3.5" /> Login Activity
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5">
              <Eye className="w-3.5 h-3.5" /> User Insights
            </TabsTrigger>
            <TabsTrigger value="founders50" className="gap-1.5">
              <Shield className="w-3.5 h-3.5" /> Founders 50
            </TabsTrigger>
          </TabsList>

          {/* ─── Contacts Database Tab ─── */}
          <TabsContent value="contacts" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                  <div>
                    <CardTitle className="text-base">Hub Contacts Registry</CardTitle>
                    <CardDescription>{(contactsData?.total || 0).toLocaleString()} total records</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
                      <Input
                        placeholder="Search name, email, company..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                        className="pl-8 w-[240px] h-9 text-sm"
                      />
                    </div>
                    <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(0); }}>
                      <SelectTrigger className="w-[180px] h-9 text-sm">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {(categoryBreakdown || []).map(c => (
                          <SelectItem key={c.category} value={c.category}>
                            {formatCategory(c.category)} ({c.count})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Name</TableHead>
                        <TableHead className="text-xs">Email</TableHead>
                        <TableHead className="text-xs">Company / Firm</TableHead>
                        <TableHead className="text-xs">Title</TableHead>
                        <TableHead className="text-xs">Category</TableHead>
                        <TableHead className="text-xs">Source</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contactsLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <Loader2 className="w-5 h-5 animate-spin mx-auto text-muted-foreground" />
                          </TableCell>
                        </TableRow>
                      ) : (contactsData?.contacts || []).map(contact => (
                        <TableRow key={contact.id} className="text-sm">
                          <TableCell className="font-medium">{contact.name || '—'}</TableCell>
                          <TableCell className="text-muted-foreground text-xs">{contact.email || '—'}</TableCell>
                          <TableCell className="text-xs">{contact.firm_name || contact.company || '—'}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{contact.title || '—'}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-[10px] ${categoryColors[contact.contact_category || ''] || 'bg-muted text-muted-foreground'}`}>
                              {formatCategory(contact.contact_category)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{contact.source || '—'}</TableCell>
                        </TableRow>
                      ))}
                      {!contactsLoading && (contactsData?.contacts || []).length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No contacts found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 py-3 border-t">
                    <p className="text-xs text-muted-foreground">
                      Page {page + 1} of {totalPages}
                    </p>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Recent Activity Tab ─── */}
          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Signups</CardTitle>
                <CardDescription>Last 10 users who created accounts</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Name</TableHead>
                      <TableHead className="text-xs">Email</TableHead>
                      <TableHead className="text-xs">Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(recentUsers || []).map(u => (
                      <TableRow key={u.id} className="text-sm">
                        <TableCell className="font-medium">{u.full_name || '—'}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">{u.email}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(u.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Category Breakdown Tab ─── */}
          <TabsContent value="breakdown" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contact Categories</CardTitle>
                <CardDescription>Distribution across the hub registry</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(categoryBreakdown || []).map(c => {
                    const pct = kpis?.hubContacts ? Math.round((c.count / kpis.hubContacts) * 100) : 0;
                    return (
                      <div key={c.category} className="flex items-center gap-3">
                        <div className="w-40 text-sm font-medium truncate">{formatCategory(c.category)}</div>
                        <div className="flex-1 h-7 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary/20 rounded-full flex items-center px-3"
                            style={{ width: `${Math.max(pct, 8)}%` }}
                          >
                            <span className="text-[10px] font-semibold text-foreground">{c.count}</span>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground w-10 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Login Activity Tab ─── */}
          <TabsContent value="logins" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Login Activity</CardTitle>
                <CardDescription>Real-time log of all user sign-ins (last 50)</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Name</TableHead>
                        <TableHead className="text-xs">Email</TableHead>
                        <TableHead className="text-xs">Provider</TableHead>
                        <TableHead className="text-xs">When</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(loginActivity || []).length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                            No logins recorded yet — activity will appear here in real-time
                          </TableCell>
                        </TableRow>
                      ) : (loginActivity || []).map(log => (
                        <TableRow key={log.id} className="text-sm">
                          <TableCell className="font-medium">{log.full_name || '—'}</TableCell>
                          <TableCell className="text-muted-foreground text-xs">{log.email || '—'}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {log.auth_provider || 'email'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(log.created_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── User Insights Tab ─── */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">All Registered Users — Full Activity View</CardTitle>
                <CardDescription>{(userInsights || []).length} users • Sorted by most recent activity</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Name</TableHead>
                        <TableHead className="text-xs">Email</TableHead>
                        <TableHead className="text-xs">Belt</TableHead>
                        <TableHead className="text-xs">BANXX</TableHead>
                        <TableHead className="text-xs">Assessment</TableHead>
                        <TableHead className="text-xs">Onboarding</TableHead>
                        <TableHead className="text-xs">Joined</TableHead>
                        <TableHead className="text-xs">Last Active</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(userInsights || []).filter(u => !u.email?.includes('@backfill.')).map(u => {
                        const beltEmoji: Record<string, string> = { white: '⚪', yellow: '🟡', orange: '🟠', green: '🟢', blue: '🔵', purple: '🟣', black: '⚫' };
                        return (
                          <TableRow key={u.id} className="text-sm">
                            <TableCell className="font-medium">{u.full_name || u.network?.display_name || '—'}</TableCell>
                            <TableCell className="text-muted-foreground text-xs">{u.email}</TableCell>
                            <TableCell className="text-xs">
                              {u.network ? (
                                <span>{beltEmoji[u.network.belt_color || ''] || '⚪'} {u.network.badge_level || '—'}</span>
                              ) : '—'}
                            </TableCell>
                            <TableCell className="text-xs font-mono">{u.wallet?.credits ?? 0}</TableCell>
                            <TableCell className="text-xs">
                              {u.assessment ? (
                                <Badge variant="outline" className="text-[10px] bg-green-500/10 text-green-600 border-green-200">
                                  {u.assessment.source || 'done'}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground">none</span>
                              )}
                            </TableCell>
                            <TableCell className="text-xs">
                              <Badge variant="outline" className="text-[10px]">
                                {u.network?.onboarding_step || 'n/a'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(u.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {u.network?.updated_at
                                ? new Date(u.network.updated_at).toLocaleDateString()
                                : '—'}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Founders 50 Tab ─── */}
          <TabsContent value="founders50" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Founders 50 — Operational Roster</CardTitle>
                <CardDescription>Live reconciliation view: assessments, wallets, and data integrity</CardDescription>
              </CardHeader>
              <CardContent>
                <Founders50AdminTab />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
