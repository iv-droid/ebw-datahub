import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ArrowLeft, 
  Users, 
  Shield,
  Lock,
  Search,
  Edit,
  RefreshCw,
  DollarSign,
  Award,
  UserCheck,
  Wallet,
  FileText,
  Save,
  Trash2,
  Plus,
  ShieldCheck,
  Globe
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import { type EntrepreneurType, type RevenueLevel } from "@/lib/badgeUtils";
import { InvestorDiscoveryPipeline } from "@/components/admin/InvestorDiscoveryPipeline";

interface NetworkProfile {
  id: string;
  user_id: string;
  user_type: string;
  display_name: string | null;
  badge_level: string | null;
  belt_color: string | null;
  prior_experience_level: string | null;
  assessment_score: number | null;
  business_name: string | null;
  location: string | null;
  industry: string[] | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  profile_email?: string;
  profile_name?: string;
}

interface Expert {
  id: string;
  user_id: string | null;
  name: string;
  email: string | null;
  title: string | null;
  industry: string | null;
  badge_level: string | null;
  belt_color: string | null;
  is_ambassador: boolean;
  is_available: boolean;
  hourly_rate: number | null;
  sessions_completed: number;
  rating: number | null;
  created_at: string;
}

interface WalletBalance {
  id: string;
  user_id: string;
  credits: number;
  lifetime_credits: number;
  cash_balance: number;
  lifetime_earnings: number;
  profile_email?: string;
  profile_name?: string;
}

interface Referral {
  id: string;
  referrer_id: string;
  referred_email: string | null;
  referred_user_id: string | null;
  status: string;
  commission_rate: number;
  total_commission: number;
  created_at: string;
  referrer_name?: string;
}

interface AssessmentData {
  id: string;
  user_id: string;
  overall_score: number | null;
  vision_score: number | null;
  deal_maker_score: number | null;
  business_name: string | null;
  source: string;
  status: string | null;
  created_at: string;
  profile_email?: string;
  profile_name?: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: string;
  profile_email?: string;
  profile_name?: string;
}

interface UserForRoleAssignment {
  id: string;
  email: string;
  full_name: string | null;
}

const Admin = () => {
  const { user, loading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [activeTab, setActiveTab] = useState("profiles");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Financial KPI states
  const [kpiData, setKpiData] = useState<{
    totalCredits: number;
    totalCashBalance: number;
    totalMembers: number;
    totalReferrals: number;
    pendingReferrals: number;
    totalRevenue: number;
  } | null>(null);
  const [kpiLoading, setKpiLoading] = useState(false);
  
  // Data states
  const [networkProfiles, setNetworkProfiles] = useState<NetworkProfile[]>([]);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [wallets, setWallets] = useState<WalletBalance[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [assessments, setAssessments] = useState<AssessmentData[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [allUsers, setAllUsers] = useState<UserForRoleAssignment[]>([]);
  
  // Edit states
  const [editingProfile, setEditingProfile] = useState<NetworkProfile | null>(null);
  const [editingExpert, setEditingExpert] = useState<Expert | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddRoleDialog, setShowAddRoleDialog] = useState(false);
  const [newRoleUserId, setNewRoleUserId] = useState("");
  const [newRoleType, setNewRoleType] = useState<string>("hub_admin");

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated && isHubAdmin) {
      loadData(activeTab);
      loadKPIs();
    }
  }, [isAuthenticated, isHubAdmin, activeTab]);

  const loadKPIs = async () => {
    setKpiLoading(true);
    try {
      // Fetch wallet totals
      const { data: walletData } = await supabase
        .from('wallet_balances')
        .select('credits, cash_balance');
      
      const totalCredits = walletData?.reduce((sum, w) => sum + (w.credits || 0), 0) || 0;
      const totalCashBalance = walletData?.reduce((sum, w) => sum + Number(w.cash_balance || 0), 0) || 0;
      
      // Fetch member count
      const { count: memberCount } = await supabase
        .from('network_profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);
      
      // Fetch referral stats
      const { data: referralData } = await supabase
        .from('referrals')
        .select('status, total_commission');
      
      const totalReferrals = referralData?.length || 0;
      const pendingReferrals = referralData?.filter(r => r.status === 'pending' || r.status === 'signed_up').length || 0;
      
      // Fetch revenue from revenue_events
      const { data: revenueData } = await supabase
        .from('revenue_events')
        .select('amount');
      
      const totalRevenue = revenueData?.reduce((sum, r) => sum + (r.amount || 0), 0) || 0;
      
      setKpiData({
        totalCredits,
        totalCashBalance,
        totalMembers: memberCount || 0,
        totalReferrals,
        pendingReferrals,
        totalRevenue: totalRevenue / 100 // Convert cents to dollars
      });
    } catch (error) {
      console.error('Error loading KPIs:', error);
    } finally {
      setKpiLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsValidating(true);
    try {
      const { data, error } = await supabase.functions.invoke('password-gate', {
        body: { gate: 'admin', password }
      });
      
      if (error) throw error;
      
      if (data?.ok) {
        setIsAuthenticated(true);
        toast({ title: "Access Granted", description: "Welcome to the Admin Panel" });
      } else {
        toast({ title: "Access Denied", description: "Incorrect password", variant: "destructive" });
      }
    } catch (error) {
      console.error('Password validation error:', error);
      toast({ title: "Error", description: "Failed to validate password", variant: "destructive" });
    } finally {
      setIsValidating(false);
    }
  };

  const loadData = async (tab: string) => {
    setIsLoading(true);
    try {
      switch (tab) {
        case "profiles":
          await loadNetworkProfiles();
          break;
        case "experts":
          await loadExperts();
          break;
        case "wallets":
          await loadWallets();
          break;
        case "referrals":
          await loadReferrals();
          break;
        case "assessments":
          await loadAssessments();
          break;
        case "roles":
          await loadUserRoles();
          break;
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast({ title: "Error", description: "Failed to load data", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const loadNetworkProfiles = async () => {
    const { data, error } = await supabase
      .from("network_profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    
    if (error) throw error;
    
    // Enrich with profile info
    const userIds = data?.map(np => np.user_id) || [];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    
    const enrichedProfiles = data?.map(np => ({
      ...np,
      profile_email: profileMap.get(np.user_id)?.email || null,
      profile_name: profileMap.get(np.user_id)?.full_name || null,
    })) || [];
    
    setNetworkProfiles(enrichedProfiles);
  };

  const loadExperts = async () => {
    const { data, error } = await supabase
      .from("experts")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(200);
    
    if (error) throw error;
    setExperts(data || []);
  };

  const loadWallets = async () => {
    const { data: walletsData, error: walletsError } = await supabase
      .from("wallet_balances")
      .select("*")
      .order("lifetime_credits", { ascending: false })
      .limit(200);
    
    if (walletsError) throw walletsError;
    
    // Get profile info for each wallet
    const userIds = walletsData?.map(w => w.user_id) || [];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    
    const enrichedWallets = walletsData?.map(w => ({
      ...w,
      profile_email: profileMap.get(w.user_id)?.email || null,
      profile_name: profileMap.get(w.user_id)?.full_name || null,
    })) || [];
    
    setWallets(enrichedWallets);
  };

  const loadReferrals = async () => {
    const { data: referralsData, error: referralsError } = await supabase
      .from("referrals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    
    if (referralsError) throw referralsError;
    
    // Get referrer names
    const referrerIds = [...new Set(referralsData?.map(r => r.referrer_id) || [])];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", referrerIds);
    
    const profileMap = new Map(profiles?.map(p => [p.id, p.full_name]) || []);
    
    const enrichedReferrals = referralsData?.map(r => ({
      ...r,
      referrer_name: profileMap.get(r.referrer_id) || null,
    })) || [];
    
    setReferrals(enrichedReferrals);
  };

  const loadAssessments = async () => {
    const { data: assessmentData, error: assessmentError } = await supabase
      .from("assessment_data")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    
    if (assessmentError) throw assessmentError;
    
    // Get profile info
    const userIds = assessmentData?.map(a => a.user_id) || [];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    
    const enrichedAssessments = assessmentData?.map(a => ({
      ...a,
      profile_email: profileMap.get(a.user_id)?.email || null,
      profile_name: profileMap.get(a.user_id)?.full_name || null,
    })) || [];
    
    setAssessments(enrichedAssessments);
  };

  const loadUserRoles = async () => {
    const { data: rolesData, error: rolesError } = await supabase
      .from("user_roles")
      .select("*")
      .order("role");
    
    if (rolesError) throw rolesError;
    
    const userIds = rolesData?.map(r => r.user_id) || [];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    
    const enrichedRoles = rolesData?.map(r => ({
      ...r,
      profile_email: profileMap.get(r.user_id)?.email || null,
      profile_name: profileMap.get(r.user_id)?.full_name || null,
    })) || [];
    
    setUserRoles(enrichedRoles);
    
    const { data: allProfiles } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .order("email")
      .limit(500);
    
    setAllUsers(allProfiles?.map(p => ({
      id: p.id,
      email: p.email || '',
      full_name: p.full_name,
    })) || []);
  };

  const addUserRole = async () => {
    if (!newRoleUserId || !newRoleType) return;
    setIsSaving(true);
    
    try {
      const { error } = await supabase
        .from("user_roles")
        .insert({
          user_id: newRoleUserId,
          role: newRoleType as "hub_admin" | "org_admin",
        });
      
      if (error) throw error;
      
      toast({ title: "Role Added", description: "User role has been assigned" });
      setShowAddRoleDialog(false);
      setNewRoleUserId("");
      await loadUserRoles();
    } catch (error: unknown) {
      console.error("Error adding role:", error);
      const message = error instanceof Error ? error.message : "Failed to add role";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const removeUserRole = async (roleId: string) => {
    // Confirmation is now handled by AlertDialog in the UI
    setIsSaving(true);
    
    try {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("id", roleId);
      
      if (error) throw error;
      
      toast({ title: "Role Removed", description: "User role has been removed" });
      await loadUserRoles();
    } catch (error) {
      console.error("Error removing role:", error);
      toast({ title: "Error", description: "Failed to remove role", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const saveProfileChanges = async () => {
    if (!editingProfile) return;
    setIsSaving(true);
    
    try {
      const { error } = await supabase
        .from("network_profiles")
        .update({
          user_type: editingProfile.user_type as "entrepreneur_first_time" | "entrepreneur_serial" | "entrepreneur_proven" | "entrepreneur_executive" | "investor" | "government" | "corporate_leader" | "mentor_advisor" | "service_provider",
          badge_level: editingProfile.badge_level as "emerging" | "rising" | "growing" | "owning" | "deal_maker" | "scaling" | "proven" | null,
          belt_color: editingProfile.belt_color as "white" | "orange" | "yellow" | "green" | "blue" | "purple" | "black" | null,
          prior_experience_level: editingProfile.prior_experience_level as "white" | "orange" | "yellow" | "green" | "blue" | "purple" | "black" | null,
          display_name: editingProfile.display_name,
          business_name: editingProfile.business_name,
          location: editingProfile.location,
          is_verified: editingProfile.is_verified,
          is_active: editingProfile.is_active,
        })
        .eq("id", editingProfile.id);
      
      if (error) throw error;
      
      toast({ title: "Saved", description: "Profile updated successfully" });
      setEditingProfile(null);
      await loadNetworkProfiles();
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({ title: "Error", description: "Failed to save changes", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const saveExpertChanges = async () => {
    if (!editingExpert) return;
    setIsSaving(true);
    
    try {
      const { error } = await supabase
        .from("experts")
        .update({
          name: editingExpert.name,
          title: editingExpert.title,
          industry: editingExpert.industry,
          badge_level: editingExpert.badge_level,
          belt_color: editingExpert.belt_color,
          is_ambassador: editingExpert.is_ambassador,
          is_available: editingExpert.is_available,
          hourly_rate: editingExpert.hourly_rate,
        })
        .eq("id", editingExpert.id);
      
      if (error) throw error;
      
      toast({ title: "Saved", description: "Expert updated successfully" });
      setEditingExpert(null);
      await loadExperts();
    } catch (error) {
      console.error("Error saving expert:", error);
      toast({ title: "Error", description: "Failed to save changes", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const getEntrepreneurType = (userType: string | null): EntrepreneurType => {
    switch (userType) {
      case "entrepreneur_serial": return "Serial";
      case "entrepreneur_proven": return "Proven";
      case "entrepreneur_executive": return "Executive Turned";
      default: return "First Time";
    }
  };

  const filterProfiles = (data: NetworkProfile[], term: string): NetworkProfile[] => {
    if (!term) return data;
    const lower = term.toLowerCase();
    return data.filter(item => 
      (item.display_name?.toLowerCase().includes(lower)) ||
      (item.business_name?.toLowerCase().includes(lower)) ||
      (item.user_type?.toLowerCase().includes(lower)) ||
      (item.belt_color?.toLowerCase().includes(lower)) ||
      (item.profile_name?.toLowerCase().includes(lower)) ||
      (item.profile_email?.toLowerCase().includes(lower)) ||
      (item.user_id?.toLowerCase().includes(lower))
    );
  };

  const filterExperts = (data: Expert[], term: string): Expert[] => {
    if (!term) return data;
    const lower = term.toLowerCase();
    return data.filter(item => 
      item.name.toLowerCase().includes(lower) ||
      (item.email?.toLowerCase().includes(lower)) ||
      (item.industry?.toLowerCase().includes(lower)) ||
      (item.title?.toLowerCase().includes(lower))
    );
  };

  const filterWallets = (data: WalletBalance[], term: string): WalletBalance[] => {
    if (!term) return data;
    const lower = term.toLowerCase();
    return data.filter(item => 
      (item.profile_name?.toLowerCase().includes(lower)) ||
      (item.profile_email?.toLowerCase().includes(lower))
    );
  };

  const filterReferrals = (data: Referral[], term: string): Referral[] => {
    if (!term) return data;
    const lower = term.toLowerCase();
    return data.filter(item => 
      (item.referrer_name?.toLowerCase().includes(lower)) ||
      (item.referred_email?.toLowerCase().includes(lower)) ||
      item.status.toLowerCase().includes(lower)
    );
  };

  const filterAssessments = (data: AssessmentData[], term: string): AssessmentData[] => {
    if (!term) return data;
    const lower = term.toLowerCase();
    return data.filter(item => 
      (item.profile_name?.toLowerCase().includes(lower)) ||
      (item.profile_email?.toLowerCase().includes(lower)) ||
      (item.business_name?.toLowerCase().includes(lower)) ||
      item.source.toLowerCase().includes(lower)
    );
  };

  const filterUserRoles = (data: UserRole[], term: string): UserRole[] => {
    if (!term) return data;
    const lower = term.toLowerCase();
    return data.filter(item => 
      (item.profile_name?.toLowerCase().includes(lower)) ||
      (item.profile_email?.toLowerCase().includes(lower)) ||
      item.role.toLowerCase().includes(lower)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  // Show password prompt if not hub_admin OR not yet authenticated
  // Password authentication serves as fallback for users without the role
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 text-primary mx-auto mb-2" />
            <CardTitle>Admin Panel Access</CardTitle>
            <CardDescription>
              {isHubAdmin 
                ? "Enter the admin password to continue" 
                : "Administrator access required. Enter password to continue."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />
              </div>
              <Button type="submit" className="w-full">
                <Lock className="h-4 w-4 mr-2" />
                Unlock Admin Panel
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full" 
                onClick={() => navigate("/dashboard")}
              >
                Return to Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                Admin Panel
              </h1>
              <p className="text-sm text-muted-foreground">Manage all ecosystem data</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/admin/financials")}>
              <DollarSign className="h-4 w-4 mr-2" />
              CFO Dashboard
            </Button>
          </div>
        </div>

        {/* Financial KPI Summary */}
        <div className="mb-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-primary mb-1">
                <Users className="h-4 w-4" />
                <span className="text-xs font-medium">Members</span>
              </div>
              <p className="text-2xl font-bold">
                {kpiLoading ? '...' : kpiData?.totalMembers.toLocaleString() || 0}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-amber-600 mb-1">
                <Award className="h-4 w-4" />
                <span className="text-xs font-medium">Total Credits</span>
              </div>
              <p className="text-2xl font-bold">
                {kpiLoading ? '...' : kpiData?.totalCredits.toLocaleString() || 0}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <Wallet className="h-4 w-4" />
                <span className="text-xs font-medium">Cash Balances</span>
              </div>
              <p className="text-2xl font-bold">
                ${kpiLoading ? '...' : (kpiData?.totalCashBalance || 0).toFixed(2)}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <UserCheck className="h-4 w-4" />
                <span className="text-xs font-medium">Referrals</span>
              </div>
              <p className="text-2xl font-bold">
                {kpiLoading ? '...' : kpiData?.totalReferrals || 0}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  ({kpiData?.pendingReferrals || 0} pending)
                </span>
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-emerald-600 mb-1">
                <DollarSign className="h-4 w-4" />
                <span className="text-xs font-medium">Total Revenue</span>
              </div>
              <p className="text-2xl font-bold">
                ${kpiLoading ? '...' : (kpiData?.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20 cursor-pointer hover:border-purple-500/40 transition-colors" onClick={() => navigate('/admin/financials')}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-purple-600 mb-1">
                <FileText className="h-4 w-4" />
                <span className="text-xs font-medium">CFO Dashboard</span>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                View detailed metrics →
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search across all data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="profiles" className="gap-2">
              <Users className="h-4 w-4" />
              Network Profiles
            </TabsTrigger>
            <TabsTrigger value="experts" className="gap-2">
              <UserCheck className="h-4 w-4" />
              Experts
            </TabsTrigger>
            <TabsTrigger value="wallets" className="gap-2">
              <Wallet className="h-4 w-4" />
              Wallets
            </TabsTrigger>
            <TabsTrigger value="referrals" className="gap-2">
              <Award className="h-4 w-4" />
              Referrals
            </TabsTrigger>
            <TabsTrigger value="assessments" className="gap-2">
              <FileText className="h-4 w-4" />
              Assessments
            </TabsTrigger>
            <TabsTrigger value="roles" className="gap-2">
              <ShieldCheck className="h-4 w-4" />
              User Roles
            </TabsTrigger>
            <TabsTrigger value="investors" className="gap-2">
              <Globe className="h-4 w-4" />
              Investor Discovery
            </TabsTrigger>
          </TabsList>

          {/* Network Profiles Tab */}
          <TabsContent value="profiles">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Network Profiles</CardTitle>
                  <CardDescription>{networkProfiles.length} total profiles</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => loadData("profiles")} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Badge</TableHead>
                        <TableHead>Display Name</TableHead>
                        <TableHead>User Type</TableHead>
                        <TableHead>Badge/Belt</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterProfiles(networkProfiles, searchTerm).map((profile) => (
                        <TableRow key={profile.id}>
                          <TableCell>
                            <BadgeDisplay
                              entrepreneurType={getEntrepreneurType(profile.user_type)}
                              currentLevel={(profile.belt_color || 'white') as RevenueLevel}
                              pastHighestLevel={(profile.prior_experience_level || null) as RevenueLevel | null}
                              size="sm"
                              showTooltip={false}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            <div>{profile.profile_name || profile.display_name || profile.business_name || 'N/A'}</div>
                            <div className="text-xs text-muted-foreground">{profile.profile_email || ''}</div>
                            <div className="text-xs text-muted-foreground/60 font-mono">
                              ID: {profile.user_id?.substring(0, 8).toUpperCase() || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {profile.user_type?.replace('entrepreneur_', '').replace('_', ' ') || 'unknown'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {profile.belt_color || 'white'} / {profile.prior_experience_level || 'none'}
                          </TableCell>
                          <TableCell>{profile.assessment_score || '-'}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {profile.is_verified && <Badge className="bg-green-500">Verified</Badge>}
                              {profile.is_active ? (
                                <Badge variant="outline">Active</Badge>
                              ) : (
                                <Badge variant="destructive">Inactive</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setEditingProfile({...profile})}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-lg">
                                <DialogHeader>
                                  <DialogTitle>Edit Network Profile</DialogTitle>
                                  <DialogDescription>
                                    Update user badge, belt, and status
                                  </DialogDescription>
                                </DialogHeader>
                                {editingProfile && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <Label>User Type</Label>
                                        <Select 
                                          value={editingProfile.user_type} 
                                          onValueChange={(v) => setEditingProfile({...editingProfile, user_type: v})}
                                        >
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="entrepreneur_first_time">First Time</SelectItem>
                                            <SelectItem value="entrepreneur_serial">Serial</SelectItem>
                                            <SelectItem value="entrepreneur_proven">Proven</SelectItem>
                                            <SelectItem value="entrepreneur_executive">Executive</SelectItem>
                                            <SelectItem value="investor">Investor</SelectItem>
                                            <SelectItem value="mentor_advisor">Mentor/Advisor</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div>
                                        <Label>Badge Level</Label>
                                        <Select 
                                          value={editingProfile.badge_level || ''} 
                                          onValueChange={(v) => setEditingProfile({...editingProfile, badge_level: v})}
                                        >
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="emerging">Emerging</SelectItem>
                                            <SelectItem value="rising">Rising</SelectItem>
                                            <SelectItem value="growing">Growing</SelectItem>
                                            <SelectItem value="owning">Owning</SelectItem>
                                            <SelectItem value="deal_maker">DealMaker</SelectItem>
                                            <SelectItem value="scaling">Scaling</SelectItem>
                                            <SelectItem value="proven">Proven</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <Label>Belt Color (Current)</Label>
                                        <Select 
                                          value={editingProfile.belt_color || 'white'} 
                                          onValueChange={(v) => setEditingProfile({...editingProfile, belt_color: v})}
                                        >
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="white">White</SelectItem>
                                            <SelectItem value="orange">Orange</SelectItem>
                                            <SelectItem value="yellow">Yellow</SelectItem>
                                            <SelectItem value="green">Green</SelectItem>
                                            <SelectItem value="blue">Blue (Teal)</SelectItem>
                                            <SelectItem value="purple">Purple (Indigo)</SelectItem>
                                            <SelectItem value="black">Black</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div>
                                        <Label>Prior Experience Level</Label>
                                        <Select 
                                          value={editingProfile.prior_experience_level || ''} 
                                          onValueChange={(v) => setEditingProfile({...editingProfile, prior_experience_level: v || null})}
                                        >
                                          <SelectTrigger>
                                            <SelectValue placeholder="None" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="">None</SelectItem>
                                            <SelectItem value="white">White</SelectItem>
                                            <SelectItem value="orange">Orange</SelectItem>
                                            <SelectItem value="yellow">Yellow</SelectItem>
                                            <SelectItem value="green">Green</SelectItem>
                                            <SelectItem value="blue">Blue (Teal)</SelectItem>
                                            <SelectItem value="purple">Purple (Indigo)</SelectItem>
                                            <SelectItem value="black">Black</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                      <div className="flex items-center gap-2">
                                        <input 
                                          type="checkbox" 
                                          id="verified"
                                          checked={editingProfile.is_verified}
                                          onChange={(e) => setEditingProfile({...editingProfile, is_verified: e.target.checked})}
                                        />
                                        <Label htmlFor="verified">Verified</Label>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <input 
                                          type="checkbox" 
                                          id="active"
                                          checked={editingProfile.is_active}
                                          onChange={(e) => setEditingProfile({...editingProfile, is_active: e.target.checked})}
                                        />
                                        <Label htmlFor="active">Active</Label>
                                      </div>
                                    </div>
                                    <div className="flex justify-center pt-4">
                                      <BadgeDisplay
                                        entrepreneurType={getEntrepreneurType(editingProfile.user_type)}
                                        currentLevel={(editingProfile.belt_color || 'white') as RevenueLevel}
                                        pastHighestLevel={(editingProfile.prior_experience_level || null) as RevenueLevel | null}
                                        size="lg"
                                        showTooltip={true}
                                      />
                                    </div>
                                  </div>
                                )}
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setEditingProfile(null)}>
                                    Cancel
                                  </Button>
                                  <Button onClick={saveProfileChanges} disabled={isSaving}>
                                    {isSaving ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                                    Save Changes
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Experts Tab */}
          <TabsContent value="experts">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Experts & Marketplace</CardTitle>
                  <CardDescription>{experts.length} total experts</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => loadData("experts")} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Industry</TableHead>
                        <TableHead>Rate</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Sessions</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterExperts(experts, searchTerm).map((expert) => (
                        <TableRow key={expert.id}>
                          <TableCell className="font-medium">{expert.name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{expert.email || '-'}</TableCell>
                          <TableCell>{expert.industry || '-'}</TableCell>
                          <TableCell>${expert.hourly_rate || 0}/hr</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {expert.is_ambassador && <Badge className="bg-purple-500">Ambassador</Badge>}
                              {expert.is_available ? (
                                <Badge variant="outline" className="border-green-500 text-green-600">Available</Badge>
                              ) : (
                                <Badge variant="secondary">Unavailable</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{expert.sessions_completed}</TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setEditingExpert({...expert})}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Edit Expert</DialogTitle>
                                  <DialogDescription>
                                    Update expert profile and marketplace settings
                                  </DialogDescription>
                                </DialogHeader>
                                {editingExpert && (
                                  <div className="space-y-4">
                                    <div>
                                      <Label>Name</Label>
                                      <Input 
                                        value={editingExpert.name} 
                                        onChange={(e) => setEditingExpert({...editingExpert, name: e.target.value})}
                                      />
                                    </div>
                                    <div>
                                      <Label>Title/Tagline</Label>
                                      <Input 
                                        value={editingExpert.title || ''} 
                                        onChange={(e) => setEditingExpert({...editingExpert, title: e.target.value})}
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <Label>Industry</Label>
                                        <Input 
                                          value={editingExpert.industry || ''} 
                                          onChange={(e) => setEditingExpert({...editingExpert, industry: e.target.value})}
                                        />
                                      </div>
                                      <div>
                                        <Label>Hourly Rate ($)</Label>
                                        <Input 
                                          type="number"
                                          value={editingExpert.hourly_rate || 0} 
                                          onChange={(e) => setEditingExpert({...editingExpert, hourly_rate: Number(e.target.value)})}
                                        />
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                      <div className="flex items-center gap-2">
                                        <input 
                                          type="checkbox" 
                                          id="ambassador"
                                          checked={editingExpert.is_ambassador}
                                          onChange={(e) => setEditingExpert({...editingExpert, is_ambassador: e.target.checked})}
                                        />
                                        <Label htmlFor="ambassador">Ambassador</Label>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <input 
                                          type="checkbox" 
                                          id="available"
                                          checked={editingExpert.is_available}
                                          onChange={(e) => setEditingExpert({...editingExpert, is_available: e.target.checked})}
                                        />
                                        <Label htmlFor="available">Available</Label>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setEditingExpert(null)}>
                                    Cancel
                                  </Button>
                                  <Button onClick={saveExpertChanges} disabled={isSaving}>
                                    {isSaving ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                                    Save Changes
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wallets Tab */}
          <TabsContent value="wallets">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Wallet Balances</CardTitle>
                  <CardDescription>{wallets.length} active wallets</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => loadData("wallets")} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead className="text-right">Credits</TableHead>
                        <TableHead className="text-right">Lifetime Credits</TableHead>
                        <TableHead className="text-right">Cash Balance</TableHead>
                        <TableHead className="text-right">Lifetime Earnings</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterWallets(wallets, searchTerm).map((wallet) => (
                        <TableRow key={wallet.id}>
                          <TableCell className="font-medium">
                            <div>{wallet.profile_name || 'N/A'}</div>
                            <div className="text-xs text-muted-foreground">{wallet.profile_email || '-'}</div>
                            <div className="text-xs text-muted-foreground/60 font-mono">
                              ID: {wallet.user_id?.substring(0, 8).toUpperCase() || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono">{wallet.credits.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono">{wallet.lifetime_credits.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono">${Number(wallet.cash_balance).toFixed(2)}</TableCell>
                          <TableCell className="text-right font-mono">${Number(wallet.lifetime_earnings).toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Referrals</CardTitle>
                  <CardDescription>{referrals.length} total referrals</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => loadData("referrals")} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Referrer</TableHead>
                        <TableHead>Referred Email</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Commission Rate</TableHead>
                        <TableHead className="text-right">Total Commission</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterReferrals(referrals, searchTerm).map((referral) => (
                        <TableRow key={referral.id}>
                          <TableCell className="font-medium">
                            <div>{referral.referrer_name || 'Unknown'}</div>
                            <div className="text-xs text-muted-foreground/60 font-mono">
                              ID: {referral.referrer_id?.substring(0, 8).toUpperCase() || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{referral.referred_email || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={
                              referral.status === 'converted' ? 'default' :
                              referral.status === 'signed_up' ? 'secondary' : 'outline'
                            }>
                              {referral.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{referral.commission_rate}%</TableCell>
                          <TableCell className="text-right font-mono">
                            ${Number(referral.total_commission).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(referral.created_at).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assessments Tab */}
          <TabsContent value="assessments">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Assessment Data</CardTitle>
                  <CardDescription>{assessments.length} assessments</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => loadData("assessments")} disabled={isLoading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Overall</TableHead>
                        <TableHead className="text-right">Vision</TableHead>
                        <TableHead className="text-right">Deal Maker</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterAssessments(assessments, searchTerm).map((assessment) => (
                        <TableRow key={assessment.id}>
                          <TableCell className="font-medium">{assessment.profile_name || 'N/A'}</TableCell>
                          <TableCell>{assessment.business_name || '-'}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{assessment.source}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={assessment.status === 'completed' ? 'default' : 'secondary'}>
                              {assessment.status || 'imported'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono">{assessment.overall_score || '-'}</TableCell>
                          <TableCell className="text-right font-mono">{assessment.vision_score || '-'}</TableCell>
                          <TableCell className="text-right font-mono">{assessment.deal_maker_score || '-'}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(assessment.created_at).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Roles Tab */}
          <TabsContent value="roles">
            {/* Role Descriptions Card */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  Role Permissions Guide
                </CardTitle>
                <CardDescription>Understanding what each role can do</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg bg-primary/5">
                    <h4 className="font-semibold flex items-center gap-2 mb-2">
                      <Badge className="bg-primary">Hub Admin</Badge>
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Full ecosystem access.</strong> Best for executives and core team.
                    </p>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>• View & edit all network profiles, experts, and wallets</li>
                      <li>• Access CFO Dashboard and financial metrics</li>
                      <li>• Manage user roles and permissions</li>
                      <li>• View all assessment data and referrals</li>
                      <li>• Access all admin pages without password</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg bg-secondary/30">
                    <h4 className="font-semibold flex items-center gap-2 mb-2">
                      <Badge variant="secondary">Org Admin</Badge>
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Organization-level access.</strong> Best for chapter leaders and partners.
                    </p>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>• View members within their organization only</li>
                      <li>• Access organization-specific assessment responses</li>
                      <li>• Cannot access Hub-wide admin panel</li>
                      <li>• Cannot view financial data or CFO dashboard</li>
                      <li>• Cannot manage other users' roles</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>User Roles</CardTitle>
                  <CardDescription>{userRoles.length} assigned roles</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Dialog open={showAddRoleDialog} onOpenChange={setShowAddRoleDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Role
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Assign User Role</DialogTitle>
                        <DialogDescription>
                          Add admin privileges to a team member
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Select User</Label>
                          <Select value={newRoleUserId} onValueChange={setNewRoleUserId}>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a user..." />
                            </SelectTrigger>
                            <SelectContent>
                              <ScrollArea className="h-[300px]">
                                {allUsers
                                  .filter(u => !userRoles.some(r => r.user_id === u.id))
                                  .map((user) => (
                                    <SelectItem key={user.id} value={user.id}>
                                      {user.full_name || user.email} ({user.email})
                                    </SelectItem>
                                  ))}
                              </ScrollArea>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Role</Label>
                          <Select value={newRoleType} onValueChange={setNewRoleType}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="hub_admin">Hub Admin</SelectItem>
                              <SelectItem value="org_admin">Org Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddRoleDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={addUserRole} disabled={isSaving || !newRoleUserId}>
                          {isSaving ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                          Add Role
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" size="sm" onClick={() => loadData("roles")} disabled={isLoading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterUserRoles(userRoles, searchTerm).map((role) => (
                        <TableRow key={role.id}>
                          <TableCell className="font-medium">
                            <div>{role.profile_name || 'N/A'}</div>
                            <div className="text-xs text-muted-foreground">{role.profile_email || '-'}</div>
                            <div className="text-xs text-muted-foreground/60 font-mono">
                              ID: {role.user_id?.substring(0, 8).toUpperCase() || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={role.role === 'hub_admin' ? 'bg-primary' : 'bg-secondary'}>
                              {role.role === 'hub_admin' ? 'Hub Admin' : role.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                  disabled={isSaving}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remove User Role?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to remove the <strong>{role.role === 'hub_admin' ? 'Hub Admin' : 'Org Admin'}</strong> role from <strong>{role.profile_name || role.profile_email || 'this user'}</strong>?
                                    <br /><br />
                                    This action will immediately revoke their admin access.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={() => removeUserRole(role.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Remove Role
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      ))}
                      {userRoles.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            No roles assigned yet. Click "Add Role" to get started.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Investor Discovery Tab */}
          <TabsContent value="investors">
            <InvestorDiscoveryPipeline />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
