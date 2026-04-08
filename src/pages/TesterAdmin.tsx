import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Send, Loader2, LogOut, Mail, Eye, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Tester {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
}

interface EmailStatus {
  tester_id: string;
  status: 'pending' | 'sent' | 'delivered' | 'opened' | 'failed';
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
}

const TesterAdmin = () => {
  const [testers, setTesters] = useState<Tester[]>([]);
  const [emailStatuses, setEmailStatuses] = useState<Map<string, EmailStatus>>(new Map());
  const [loading, setLoading] = useState(true);
  const [sendingInvites, setSendingInvites] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const adminAuth = sessionStorage.getItem("tester_admin_authenticated");
    if (adminAuth === "true") {
      setIsAuthenticated(true);
      fetchData();
    } else {
      setLoading(false);
    }
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsValidating(true);

    try {
      const { data, error } = await supabase.functions.invoke('password-gate', {
        body: { gate: 'admin', password }
      });

      if (error) {
        console.error('[TesterAdmin] Function error:', error);
        setAuthError('Unable to verify password. Please try again.');
        return;
      }

      if (data?.ok) {
        sessionStorage.setItem("tester_admin_authenticated", "true");
        setIsAuthenticated(true);
        setAuthError("");
        fetchData();
      } else {
        setAuthError("Invalid admin password");
      }
    } catch (err) {
      console.error('[TesterAdmin] Error:', err);
      setAuthError('Unable to verify password. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch testers
      const { data: testersData, error: testersError } = await supabase
        .from("testers")
        .select("id, name, email, avatar_url")
        .eq("is_active", true)
        .order("name");

      if (testersError) throw testersError;
      setTesters(testersData || []);

      // Fetch email statuses (use type assertion since table is new)
      const { data: statusData, error: statusError } = await supabase
        .from("tester_email_tracking" as any)
        .select("*");

      if (!statusError && statusData) {
        const statusMap = new Map<string, EmailStatus>();
        (statusData as any[]).forEach((s: any) => {
          statusMap.set(s.tester_id, {
            tester_id: s.tester_id,
            status: s.status,
            sent_at: s.sent_at,
            delivered_at: s.delivered_at,
            opened_at: s.opened_at,
          });
        });
        setEmailStatuses(statusMap);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("tester_admin_authenticated");
    setIsAuthenticated(false);
    setPassword("");
  };

  const handleSendInvitations = async () => {
    if (sendingInvites) return;
    
    const confirmed = window.confirm(
      `This will generate unique access codes and send invitation emails to all ${testers.length} testers. Are you ready to send?`
    );
    
    if (!confirmed) return;
    
    setSendingInvites(true);
    toast.info("Sending invitations...", { duration: 5000 });
    
    try {
      const { data, error } = await supabase.functions.invoke("send-tester-invitations");
      
      if (error) throw error;
      
      console.log("Invitation results:", data);
      toast.success(`✅ ${data.summary.success} invitations sent successfully!`);
      
      if (data.summary.failed > 0) {
        toast.warning(`${data.summary.failed} failed to send. Check console for details.`);
      }

      // Refresh email statuses
      fetchData();
    } catch (error: any) {
      console.error("Error sending invitations:", error);
      toast.error(`Failed to send invitations: ${error.message}`);
    } finally {
      setSendingInvites(false);
    }
  };

  const getStatusIcon = (status: EmailStatus | undefined) => {
    if (!status) return <Clock className="w-4 h-4 text-muted-foreground" />;
    
    switch (status.status) {
      case 'opened':
        return <Eye className="w-4 h-4 text-green-500" />;
      case 'delivered':
        return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
      case 'sent':
        return <Mail className="w-4 h-4 text-amber-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusLabel = (status: EmailStatus | undefined) => {
    if (!status) return "Not sent";
    
    switch (status.status) {
      case 'opened':
        return `Opened ${formatDateTime(status.opened_at)}`;
      case 'delivered':
        return `Delivered ${formatDateTime(status.delivered_at)}`;
      case 'sent':
        return `Sent ${formatDateTime(status.sent_at)}`;
      case 'failed':
        return "Failed";
      default:
        return "Pending";
    }
  };

  // Login form
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-2xl p-8 shadow-xl">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center text-foreground mb-2">
              Admin Access
            </h1>
            <p className="text-muted-foreground text-center text-sm mb-6">
              Enter the admin password to access tester management
            </p>
            
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500/50"
                disabled={isValidating}
              />
              {authError && (
                <p className="text-red-500 text-sm text-center">{authError}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-red-500 hover:bg-red-600 text-white"
                disabled={isValidating}
              >
                {isValidating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Access Admin Panel'
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const sentCount = Array.from(emailStatuses.values()).filter(s => s.status !== 'pending').length;
  const openedCount = Array.from(emailStatuses.values()).filter(s => s.status === 'opened').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-500/5 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
              <p className="text-muted-foreground text-sm">Manage tester invitations & tracking</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => navigate("/tester-portal/dashboard")}
              className="gap-2"
            >
              View Dashboard
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="text-sm text-muted-foreground mb-1">Total Testers</div>
            <div className="text-3xl font-bold text-foreground">{testers.length}</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="text-sm text-muted-foreground mb-1">Emails Sent</div>
            <div className="text-3xl font-bold text-amber-500">{sentCount}</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="text-sm text-muted-foreground mb-1">Emails Opened</div>
            <div className="text-3xl font-bold text-green-500">{openedCount}</div>
          </div>
        </div>

        {/* Send Invitations */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-4">Send Invitations</h2>
          <p className="text-muted-foreground text-sm mb-4">
            This will generate unique access codes and send invitation emails to all active testers.
            You will receive a BCC copy of each email at iv@ebwworldwide.com.
          </p>
          <Button 
            onClick={handleSendInvitations}
            disabled={sendingInvites}
            className="gap-2 bg-green-600 hover:bg-green-700"
          >
            {sendingInvites ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {sendingInvites ? "Sending..." : "Send All Invitations"}
          </Button>
        </div>

        {/* Email Tracking Table */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-4">Email Tracking</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Tester</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Email</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {testers.map((tester) => {
                  const status = emailStatuses.get(tester.id);
                  return (
                    <tr key={tester.id} className="border-b border-border/50">
                      <td className="py-3 px-2">
                        <span className="font-medium text-foreground">{tester.name}</span>
                      </td>
                      <td className="py-3 px-2">
                        <span className="text-sm text-muted-foreground">{tester.email}</span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(status)}
                          <span className="text-sm">{getStatusLabel(status)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TesterAdmin;
