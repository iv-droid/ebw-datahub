import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  Play, 
  BarChart3, 
  FileText, 
  Settings, 
  List,
  Loader2,
  CheckCircle,
  XCircle
} from "lucide-react";

interface BusinessConfig {
  id: string;
  business_name: string;
  business_type: string;
  cash_on_hand: number;
}

interface AgentResponse {
  success: boolean;
  data?: unknown;
  error?: string;
  field?: string;
}

const AdminFinancialAgentQA = () => {
  const { user, loading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  
  const [businessConfigs, setBusinessConfigs] = useState<BusinessConfig[]>([]);
  const [selectedConfigId, setSelectedConfigId] = useState<string>("");
  const [saveToDb, setSaveToDb] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<AgentResponse | null>(null);
  const [lastCapability, setLastCapability] = useState<string>("");
  
  // Edit assumptions state
  const [editAssumptions, setEditAssumptions] = useState({
    growth_rate_monthly: "0.08",
    churn_rate_monthly: "0.03",
    arpu: "50",
    fixed_costs_monthly: "10000",
    variable_cost_per_user: "5",
    projection_months: "12"
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchBusinessConfigs();
    }
  }, [isAuthenticated, user]);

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
        toast.success("Access granted");
      } else {
        toast.error("Invalid password");
      }
    } catch (error) {
      console.error('Password validation error:', error);
      toast.error("Failed to validate password");
    } finally {
      setIsValidating(false);
    }
  };

  const fetchBusinessConfigs = async () => {
    const { data, error } = await supabase
      .from('business_config')
      .select('id, business_name, business_type, cash_on_hand')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error("Failed to fetch business configs");
      return;
    }

    setBusinessConfigs(data || []);
    if (data && data.length > 0) {
      setSelectedConfigId(data[0].id);
    }
  };

  const callFinancialAgent = async (payload: Record<string, unknown>) => {
    setIsLoading(true);
    setResponse(null);
    setLastCapability(payload.capability as string);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("No active session");
      }

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/financial-agent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();
      setResponse(json);

      if (json.success) {
        toast.success(`${payload.capability} completed successfully`);
      } else {
        toast.error(json.error || "Request failed");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setResponse({ success: false, error: errorMessage });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuildScenario = (scenarioType: 'base' | 'conservative' | 'aggressive') => {
    if (!selectedConfigId) {
      toast.error("Select a business config first");
      return;
    }
    callFinancialAgent({
      capability: "build_scenario",
      business_config_id: selectedConfigId,
      scenario_type: scenarioType,
      save_to_db: saveToDb,
    });
  };

  const handleGenerateDashboard = () => {
    if (!selectedConfigId) {
      toast.error("Select a business config first");
      return;
    }
    callFinancialAgent({
      capability: "generate_dashboard",
      business_config_id: selectedConfigId,
    });
  };

  const handleGenerateReport = (reportType: 'investor_update' | 'board_report') => {
    if (!selectedConfigId) {
      toast.error("Select a business config first");
      return;
    }
    callFinancialAgent({
      capability: "generate_report",
      business_config_id: selectedConfigId,
      report_type: reportType,
      save_to_db: saveToDb,
    });
  };

  const handleEditAssumptions = () => {
    if (!selectedConfigId) {
      toast.error("Select a business config first");
      return;
    }
    callFinancialAgent({
      capability: "edit_assumptions",
      business_config_id: selectedConfigId,
      assumptions: {
        growth_rate_monthly: parseFloat(editAssumptions.growth_rate_monthly),
        churn_rate_monthly: parseFloat(editAssumptions.churn_rate_monthly),
        arpu: parseFloat(editAssumptions.arpu),
        fixed_costs_monthly: parseFloat(editAssumptions.fixed_costs_monthly),
        variable_cost_per_user: parseFloat(editAssumptions.variable_cost_per_user),
        projection_months: parseInt(editAssumptions.projection_months),
      },
    });
  };

  const handleListArtifacts = () => {
    if (!selectedConfigId) {
      toast.error("Select a business config first");
      return;
    }
    callFinancialAgent({
      capability: "list_artifacts",
      business_config_id: selectedConfigId,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isHubAdmin) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
            <CardDescription>
              This page is restricted to hub administrators only.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Financial Agent QA Panel</CardTitle>
            <CardDescription>
              Enter the admin password to access testing tools.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Access QA Panel
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-6xl">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Financial Agent QA Panel</h1>
          <p className="text-muted-foreground text-sm">
            Test and validate the financial-agent edge function
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Controls */}
        <div className="lg:col-span-1 space-y-4">
          {/* Business Config Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Business Config</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedConfigId} onValueChange={setSelectedConfigId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a business..." />
                </SelectTrigger>
                <SelectContent>
                  {businessConfigs.map((config) => (
                    <SelectItem key={config.id} value={config.id}>
                      {config.business_name} ({config.business_type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex items-center space-x-2">
                <Switch
                  id="save-to-db"
                  checked={saveToDb}
                  onCheckedChange={setSaveToDb}
                />
                <Label htmlFor="save-to-db">Save to Database</Label>
              </div>

              {selectedConfigId && (
                <div className="text-xs text-muted-foreground p-2 bg-muted rounded">
                  ID: {selectedConfigId}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Play className="h-4 w-4" />
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="scenarios" className="w-full">
                <TabsList className="grid w-full grid-cols-4 h-auto">
                  <TabsTrigger value="scenarios" className="text-xs px-2">
                    <BarChart3 className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="reports" className="text-xs px-2">
                    <FileText className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="edit" className="text-xs px-2">
                    <Settings className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="list" className="text-xs px-2">
                    <List className="h-3 w-3" />
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="scenarios" className="space-y-2 mt-4">
                  <p className="text-xs text-muted-foreground mb-2">Build Scenario</p>
                  <div className="grid grid-cols-1 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBuildScenario('base')}
                      disabled={isLoading}
                    >
                      Base Case
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBuildScenario('conservative')}
                      disabled={isLoading}
                    >
                      Conservative
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBuildScenario('aggressive')}
                      disabled={isLoading}
                    >
                      Aggressive
                    </Button>
                  </div>
                  <Button
                    className="w-full mt-3"
                    onClick={handleGenerateDashboard}
                    disabled={isLoading}
                  >
                    Generate Dashboard
                  </Button>
                </TabsContent>

                <TabsContent value="reports" className="space-y-2 mt-4">
                  <p className="text-xs text-muted-foreground mb-2">Generate Report</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleGenerateReport('investor_update')}
                    disabled={isLoading}
                  >
                    Investor Update
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleGenerateReport('board_report')}
                    disabled={isLoading}
                  >
                    Board Report
                  </Button>
                </TabsContent>

                <TabsContent value="edit" className="space-y-3 mt-4">
                  <p className="text-xs text-muted-foreground mb-2">Edit Assumptions</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Growth Rate</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={editAssumptions.growth_rate_monthly}
                        onChange={(e) => setEditAssumptions(prev => ({
                          ...prev, growth_rate_monthly: e.target.value
                        }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Churn Rate</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={editAssumptions.churn_rate_monthly}
                        onChange={(e) => setEditAssumptions(prev => ({
                          ...prev, churn_rate_monthly: e.target.value
                        }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">ARPU</Label>
                      <Input
                        type="number"
                        value={editAssumptions.arpu}
                        onChange={(e) => setEditAssumptions(prev => ({
                          ...prev, arpu: e.target.value
                        }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Fixed Costs</Label>
                      <Input
                        type="number"
                        value={editAssumptions.fixed_costs_monthly}
                        onChange={(e) => setEditAssumptions(prev => ({
                          ...prev, fixed_costs_monthly: e.target.value
                        }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Var Cost/User</Label>
                      <Input
                        type="number"
                        value={editAssumptions.variable_cost_per_user}
                        onChange={(e) => setEditAssumptions(prev => ({
                          ...prev, variable_cost_per_user: e.target.value
                        }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Months</Label>
                      <Input
                        type="number"
                        value={editAssumptions.projection_months}
                        onChange={(e) => setEditAssumptions(prev => ({
                          ...prev, projection_months: e.target.value
                        }))}
                      />
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleEditAssumptions}
                    disabled={isLoading}
                  >
                    Apply Assumptions
                  </Button>
                </TabsContent>

                <TabsContent value="list" className="mt-4">
                  <p className="text-xs text-muted-foreground mb-2">View Artifacts</p>
                  <Button
                    className="w-full"
                    onClick={handleListArtifacts}
                    disabled={isLoading}
                  >
                    List Artifacts
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Response Viewer */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : response?.success ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : response ? (
                    <XCircle className="h-4 w-4 text-red-500" />
                  ) : null}
                  Response
                  {lastCapability && (
                    <span className="text-xs font-normal text-muted-foreground ml-2">
                      ({lastCapability})
                    </span>
                  )}
                </CardTitle>
                {response && (
                  <span className={`text-xs px-2 py-1 rounded ${
                    response.success 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {response.success ? 'SUCCESS' : 'FAILED'}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] w-full">
                {isLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : response ? (
                  <pre className="text-xs font-mono bg-muted p-4 rounded overflow-auto whitespace-pre-wrap">
                    {JSON.stringify(response, null, 2)}
                  </pre>
                ) : (
                  <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                    <BarChart3 className="h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">Select an action to test the Financial Agent</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminFinancialAgentQA;
