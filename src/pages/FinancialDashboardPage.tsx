/**
 * Financial Dashboard Page
 * Standalone page for the Phase 4 Financial Dashboard
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { FinancialDashboard, BusinessBuilderChat } from '@/components/financial-dashboard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, Building2, Zap, Wand2 } from 'lucide-react';
import { ModelModeToggle, type ModelMode } from '@/components/financial-dashboard/ModelModeToggle';
import { ModelBuilderChat } from '@/components/financial-dashboard/ModelBuilderChat';
import { WorkspaceGatePrompt } from '@/components/workspace/WorkspaceGatePrompt';
import { WorkspaceProvider } from '@/contexts/WorkspaceContext';

interface BusinessConfig {
  id: string;
  business_name: string;
  business_type: string;
}

export default function FinancialDashboardPage() {
  const { user, loading: authLoading, isHubAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [configs, setConfigs] = useState<BusinessConfig[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<BusinessConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const [creatingDemo, setCreatingDemo] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchConfigs = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('business_config')
      .select('id, business_name, business_type')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setConfigs(data);
      if (data.length > 0) {
        setSelectedConfig(data[0]);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConfigs();
  }, [user]);

  const handleBuilderComplete = async (businessConfigId: string) => {
    // Refresh configs and select the new one
    if (!user) return;
    
    const { data, error } = await supabase
      .from('business_config')
      .select('id, business_name, business_type')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setConfigs(data);
      const newConfig = data.find(c => c.id === businessConfigId);
      if (newConfig) {
        setSelectedConfig(newConfig);
      } else if (data.length > 0) {
        setSelectedConfig(data[0]);
      }
    }
    setShowBuilder(false);
  };

  // Admin-only: Create demo config instantly
  const handleCreateDemoConfig = async () => {
    if (!user) return;
    setCreatingDemo(true);
    
    try {
      const { data, error } = await supabase
        .from('business_config')
        .insert({
          user_id: user.id,
          business_name: 'EBW.ONE Platform',
          business_type: 'membership',
          revenue_model: 'subscription',
          business_stage: 'growth',
          current_customers: 2500,
          current_revenue: 125000,
          target_revenue: 10000000,
          target_timeline: '24 months',
          cash_on_hand: 500000,
          default_assumptions: {
            growth_rate_monthly: 0.12,
            churn_rate_monthly: 0.04,
            arpu: 50,
            fixed_costs_monthly: 175000,
            variable_cost_per_user: 3,
            starting_users: 2500,
            projection_months: 36,
          },
          growth_goals: {
            primary_goal: 'growth',
            target_arr: 10000000,
            timeline_months: 24,
            founder_summary: 'EBW.ONE is a growth-stage membership platform with 2,500 users generating $125K/month. The founder\'s primary goal is growth, targeting $10M ARR within 24 months. Revenue model: subscription.',
          },
          is_active: true,
          is_primary: true,
        })
        .select('id, business_name, business_type')
        .single();

      if (error) throw error;

      setConfigs(prev => [data, ...prev]);
      setSelectedConfig(data);
      
      toast({
        title: 'Demo config created!',
        description: 'EBW.ONE Platform is ready for testing.',
      });
    } catch (error) {
      console.error('Error creating demo config:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create demo config',
        variant: 'destructive',
      });
    } finally {
      setCreatingDemo(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <WorkspaceProvider>
      <div className="min-h-screen bg-background">
        <UniversalNavbar />
        
        {/* EBW AI Gateway Prompt - shows on first entry if not enabled */}
        <div className="pt-16">
          <WorkspaceGatePrompt variant="banner" />
        </div>
        
        <main className="container mx-auto px-4 pt-8 pb-12">
          {configs.length > 0 ? (
          <>
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">Business:</span>
                <Select 
                  value={selectedConfig?.id} 
                  onValueChange={(id) => setSelectedConfig(configs.find(c => c.id === id) || null)}
                >
                  <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Select business" />
                  </SelectTrigger>
                  <SelectContent>
                    {configs.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Add new business button */}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowBuilder(true)}
                className="gap-1"
              >
                <Building2 className="h-4 w-4" />
                Add Business
              </Button>
            </div>

            <FinancialDashboard 
              businessConfigId={selectedConfig?.id}
              businessName={selectedConfig?.business_name}
            />
          </>
        ) : showBuilder ? (
          <BusinessBuilderChat onComplete={handleBuilderComplete} />
        ) : (
          <Card className="max-w-lg mx-auto mt-12">
            <CardHeader className="text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>No Business Configured</CardTitle>
              <CardDescription>
                Let's set up your financial model with our AI Business Builder. It only takes a few minutes.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <Button 
                size="lg" 
                className="gap-2"
                onClick={() => setShowBuilder(true)}
              >
                <Sparkles className="h-4 w-4" />
                Build My Business with AI
              </Button>
              
              {/* Admin-only instant demo */}
              {isHubAdmin && (
                <Button 
                  variant="outline" 
                  size="sm"
                  className="gap-2"
                  onClick={handleCreateDemoConfig}
                  disabled={creatingDemo}
                >
                  {creatingDemo ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Zap className="h-3 w-3" />
                  )}
                  Create EBW.ONE Demo Config
                </Button>
              )}
              
              <p className="text-xs text-muted-foreground text-center">
                Our AI will guide you through a quick conversation to create your personalized financial dashboard.
              </p>
            </CardContent>
          </Card>
          )}
        </main>
      </div>
    </WorkspaceProvider>
  );
}
