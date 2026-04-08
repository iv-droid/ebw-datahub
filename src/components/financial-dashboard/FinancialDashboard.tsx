/**
 * Financial Dashboard - Phase 6 Complete
 * Interactive financial modeling with What-If scenarios, Drivers Mode, and The Vanderveldt Lens™
 */

import { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Save, RotateCcw, Download, Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAgentGateway } from '@/hooks/useAgentGateway';

import { CoreMetricsPanel } from './CoreMetricsPanel';
import { WhatIfSliders } from './WhatIfSliders';
import { VanderveldtLensPanel } from './VanderveldtLensPanel';
import { MilestoneExplorer } from './MilestoneExplorer';
import { ProjectionChart } from './ProjectionChart';
import { ModelModeToggle, type ModelMode } from './ModelModeToggle';
import { ModelBuilderChat } from './ModelBuilderChat';
import { useProjections } from './hooks/useProjections';
import { useDriversProjections, type DriversConfig } from './hooks/useDriversProjections';
import { useVanderveldtLens } from './hooks/useVanderveldtLens';
import type { DashboardAssumptions } from './types';
import type { CostDrivers, RevenueStreams, BanxxRules, ViralityModel } from '@/financial-engine/types/drivers';

interface FinancialDashboardProps {
  businessConfigId?: string;
  initialAssumptions?: Partial<DashboardAssumptions>;
  businessName?: string;
}

const DEFAULT_ASSUMPTIONS: DashboardAssumptions = {
  growth_rate_monthly: 10,
  churn_rate_monthly: 5,
  arpu: 49,
  fixed_costs_monthly: 175000, // $175K/month per spec
  variable_cost_per_user: 2.5,
  starting_users: 100,
  starting_cash: 500000,
  projection_months: 36,
};

export function FinancialDashboard({ 
  businessConfigId, 
  initialAssumptions,
  businessName = 'Your Business'
}: FinancialDashboardProps) {
  const { toast } = useToast();
  const [assumptions, setAssumptions] = useState<DashboardAssumptions>({
    ...DEFAULT_ASSUMPTIONS,
    ...initialAssumptions,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [savedAssumptions, setSavedAssumptions] = useState<DashboardAssumptions>(assumptions);
  
  // Mode + Drivers state
  const [mode, setMode] = useState<ModelMode>('simple');
  const [driversConfig, setDriversConfig] = useState<DriversConfig | null>(null);
  const [showModelBuilder, setShowModelBuilder] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(false);

  // Fetch business config drivers if available
  useEffect(() => {
    const fetchDrivers = async () => {
      if (!businessConfigId) return;
      
      setLoadingConfig(true);
      try {
        const { data, error } = await supabase
          .from('business_config')
          .select('cost_drivers, revenue_streams, banxx_rules, virality_model, model_mode, default_assumptions')
          .eq('id', businessConfigId)
          .single();

        if (error) throw error;

        if (data) {
          // Check if drivers exist
          const hasDrivers = data.cost_drivers || data.revenue_streams || data.banxx_rules || data.virality_model;
          
          if (hasDrivers) {
            setDriversConfig({
              cost_drivers: (data.cost_drivers || {}) as unknown as CostDrivers,
              revenue_streams: (data.revenue_streams || {}) as unknown as RevenueStreams,
              banxx_rules: (data.banxx_rules || {}) as unknown as BanxxRules,
              virality_model: (data.virality_model || {}) as unknown as ViralityModel,
            });
            
            // Default to drivers mode if available
            if (data.model_mode === 'drivers') {
              setMode('drivers');
            }
          }

          // Load default assumptions if present
          if (data.default_assumptions) {
            const defaults = data.default_assumptions as any;
            setAssumptions(prev => ({
              ...prev,
              growth_rate_monthly: defaults.growth_rate_monthly ? defaults.growth_rate_monthly * 100 : prev.growth_rate_monthly,
              churn_rate_monthly: defaults.churn_rate_monthly ? defaults.churn_rate_monthly * 100 : prev.churn_rate_monthly,
              arpu: defaults.arpu || prev.arpu,
              fixed_costs_monthly: defaults.fixed_costs_monthly || prev.fixed_costs_monthly,
              variable_cost_per_user: defaults.variable_cost_per_user || prev.variable_cost_per_user,
              starting_users: defaults.starting_users || prev.starting_users,
              projection_months: defaults.projection_months || prev.projection_months,
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching drivers:', error);
      } finally {
        setLoadingConfig(false);
      }
    };

    fetchDrivers();
  }, [businessConfigId]);

  // Use appropriate projections based on mode
  const simpleProjections = useProjections(assumptions);
  const driversProjections = useDriversProjections(assumptions, driversConfig || undefined);
  
  const { projections, milestoneAnalysis, summary } = mode === 'drivers' && driversConfig 
    ? { ...driversProjections, milestoneAnalysis: simpleProjections.milestoneAnalysis }
    : simpleProjections;
  
  const lensOutput = useVanderveldtLens(
    assumptions,
    projections,
    milestoneAnalysis,
    summary
  );

  const handleAssumptionChange = useCallback((updates: Partial<DashboardAssumptions>) => {
    setAssumptions(prev => ({ ...prev, ...updates }));
  }, []);

  const handleReset = useCallback(() => {
    setAssumptions(savedAssumptions);
    toast({
      title: 'Reset to saved',
      description: 'Assumptions restored to last saved state.',
    });
  }, [savedAssumptions, toast]);

  // Use the unified agent gateway
  const { financeAgent } = useAgentGateway();

  const handleSave = async () => {
    if (!businessConfigId) {
      toast({
        title: 'Cannot save',
        description: 'No business config selected.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await financeAgent('build_scenario', businessConfigId, {
        scenario_type: 'base',
        custom_assumptions: {
          arpu: assumptions.arpu,
          growth_rate_monthly: assumptions.growth_rate_monthly / 100,
          churn_rate_monthly: assumptions.churn_rate_monthly / 100,
          fixed_costs_monthly: assumptions.fixed_costs_monthly,
          variable_cost_per_user: assumptions.variable_cost_per_user,
          starting_users: assumptions.starting_users,
          projection_months: assumptions.projection_months,
        },
        save_to_db: true,
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to save scenario');
      }

      setSavedAssumptions(assumptions);
      toast({
        title: 'Scenario saved',
        description: 'Your financial model has been saved.',
      });
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: 'Save failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const refetchDrivers = useCallback(async () => {
    if (!businessConfigId) return;
    
    try {
      const { data, error } = await supabase
        .from('business_config')
        .select('cost_drivers, revenue_streams, banxx_rules, virality_model, model_mode, default_assumptions')
        .eq('id', businessConfigId)
        .single();

      if (error) throw error;

      if (data) {
        const hasDrivers = data.cost_drivers || data.revenue_streams || data.banxx_rules || data.virality_model;
        
        if (hasDrivers) {
          setDriversConfig({
            cost_drivers: (data.cost_drivers || {}) as unknown as CostDrivers,
            revenue_streams: (data.revenue_streams || {}) as unknown as RevenueStreams,
            banxx_rules: (data.banxx_rules || {}) as unknown as BanxxRules,
            virality_model: (data.virality_model || {}) as unknown as ViralityModel,
          });
        }

        if (data.default_assumptions) {
          const defaults = data.default_assumptions as any;
          setAssumptions(prev => ({
            ...prev,
            growth_rate_monthly: defaults.growth_rate_monthly ? defaults.growth_rate_monthly * 100 : prev.growth_rate_monthly,
            churn_rate_monthly: defaults.churn_rate_monthly ? defaults.churn_rate_monthly * 100 : prev.churn_rate_monthly,
            arpu: defaults.arpu || prev.arpu,
            fixed_costs_monthly: defaults.fixed_costs_monthly || prev.fixed_costs_monthly,
            variable_cost_per_user: defaults.variable_cost_per_user || prev.variable_cost_per_user,
            starting_users: defaults.starting_users || prev.starting_users,
            projection_months: defaults.projection_months || prev.projection_months,
          }));
        }
      }
    } catch (error) {
      console.error('Error refetching drivers:', error);
    }
  }, [businessConfigId]);

  const handleModelBuilderComplete = async (blueprintId: string) => {
    await refetchDrivers();
    setMode('drivers');
    setShowModelBuilder(false);
    toast({
      title: 'Model activated',
      description: 'Your financial model is now using advanced drivers mode.',
    });
  };

  const handleModeChange = async (newMode: ModelMode) => {
    setMode(newMode);
    
    // Update model_mode in database
    if (businessConfigId) {
      await supabase
        .from('business_config')
        .update({ model_mode: newMode })
        .eq('id', businessConfigId);
    }
  };

  const hasUnsavedChanges = JSON.stringify(assumptions) !== JSON.stringify(savedAssumptions);
  const currentARR = assumptions.starting_users * assumptions.arpu * 12;
  const hasDrivers = !!driversConfig;

  if (showModelBuilder && businessConfigId) {
    return (
      <ModelBuilderChat 
        businessConfigId={businessConfigId}
        onComplete={handleModelBuilderComplete}
        onCancel={() => setShowModelBuilder(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span>📊</span>
            Financial Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            {businessName} • Interactive financial modeling
          </p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Toggle */}
          <ModelModeToggle 
            mode={mode} 
            onModeChange={handleModeChange}
            hasDrivers={hasDrivers}
          />
          
          <Separator orientation="vertical" className="h-6 hidden md:block" />
          
          {/* AI Model Builder Button */}
          {businessConfigId && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowModelBuilder(true)}
              className="gap-1"
            >
              <Wand2 className="h-4 w-4" />
              {hasDrivers ? 'Rebuild Model' : 'Build with AI'}
            </Button>
          )}
          
          {hasUnsavedChanges && (
            <Badge variant="outline" className="text-amber-600 border-amber-500/30">
              Unsaved changes
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={handleReset} disabled={!hasUnsavedChanges}>
            <RotateCcw className="h-4 w-4 mr-1" />
            Reset
          </Button>
          <Button 
            size="sm" 
            onClick={handleSave} 
            disabled={isSaving || !businessConfigId}
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-1" />
            )}
            Save Scenario
          </Button>
        </div>
      </div>

      {/* Mode Indicator */}
      {mode === 'drivers' && hasDrivers && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
          <Badge variant="secondary" className="gap-1">
            Advanced Mode
          </Badge>
          <span>Using cost drivers, revenue streams, BANXX rules & virality model</span>
        </div>
      )}

      {/* Core Metrics */}
      <CoreMetricsPanel projections={projections} summary={summary} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* What-If Sliders */}
        <div className="lg:col-span-1">
          <WhatIfSliders 
            assumptions={assumptions} 
            onChange={handleAssumptionChange} 
          />
        </div>

        {/* Chart + Lens */}
        <div className="lg:col-span-2 space-y-6">
          <ProjectionChart 
            projections={projections} 
            breakevenMonth={summary.breakevenMonth}
          />
          
          <VanderveldtLensPanel 
            headline={lensOutput.headline}
            insights={lensOutput.insights}
            investorThinking={lensOutput.investorThinking}
            recommendations={lensOutput.recommendations}
          />
        </div>
      </div>

      {/* Milestone Explorer */}
      <MilestoneExplorer 
        milestoneAnalysis={milestoneAnalysis}
        currentARR={currentARR}
      />
    </div>
  );
}
