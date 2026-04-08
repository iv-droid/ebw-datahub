import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Save,
  AlertTriangle,
  Settings,
  Award,
  Flame,
  Percent,
  DollarSign,
  History,
  RefreshCw,
  CreditCard,
  Check
} from "lucide-react";

interface EcosystemConfig {
  id: string;
  config_key: string;
  config_value: any;
  category: string;
  description: string | null;
  updated_at: string;
}

interface EcosystemConfigPanelProps {
  config: EcosystemConfig[];
  onRefresh: () => void;
}

export const EcosystemConfigPanel = ({ config, onRefresh }: EcosystemConfigPanelProps) => {
  const { toast } = useToast();
  const [pendingChanges, setPendingChanges] = useState<Record<string, any>>({});
  const [showFirstConfirm, setShowFirstConfirm] = useState(false);
  const [showSecondConfirm, setShowSecondConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [changeReason, setChangeReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [stripeSyncing, setStripeSyncing] = useState(false);
  const [stripeVerified, setStripeVerified] = useState(false);
  
  const syncPricesToStripe = async () => {
    setStripeSyncing(true);
    try {
      // Get pricing changes
      const pricingChanges = ['pricing_tier_gold', 'pricing_tier_rose', 'pricing_tier_black']
        .filter(key => pendingChanges[key])
        .map(key => {
          const tier = key.replace('pricing_tier_', '') as 'gold' | 'rose' | 'black';
          const currentConfig = config.find(c => c.config_key === key);
          return {
            tier,
            newAmountCents: pendingChanges[key]?.amount_cents || currentConfig?.config_value?.amount_cents,
            currentPriceId: currentConfig?.config_value?.stripe_price_id
          };
        });

      if (pricingChanges.length === 0) {
        toast({ 
          title: "No pricing changes", 
          description: "No membership pricing updates to sync to Stripe" 
        });
        return;
      }

      // Determine action - create if no stripe_price_id exists, otherwise sync
      const needsCreate = pricingChanges.some(p => !p.currentPriceId);
      
      const { data, error } = await supabase.functions.invoke('update-stripe-prices', {
        body: { 
          updates: pricingChanges,
          action: needsCreate ? 'create' : 'sync'
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Stripe prices updated",
          description: data.message || "Pricing synced to Stripe successfully"
        });
        setStripeVerified(true);
        onRefresh();
      } else {
        throw new Error(data?.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Stripe sync error:', error);
      toast({
        title: "Stripe sync failed",
        description: error instanceof Error ? error.message : "Failed to sync prices to Stripe",
        variant: "destructive"
      });
    } finally {
      setStripeSyncing(false);
    }
  };

  const verifyStripeConnection = async () => {
    setStripeSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke('update-stripe-prices', {
        body: { action: 'verify' }
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Stripe connected",
          description: `Found ${data.products?.length || 0} products and ${data.prices?.length || 0} active prices`
        });
        setStripeVerified(true);
      } else {
        throw new Error(data?.error || 'Verification failed');
      }
    } catch (error) {
      toast({
        title: "Stripe verification failed",
        description: error instanceof Error ? error.message : "Could not verify Stripe connection",
        variant: "destructive"
      });
    } finally {
      setStripeSyncing(false);
    }
  };
  
  const getConfigValue = (key: string, field: string = 'amount'): number | null => {
    const item = config.find(c => c.config_key === key);
    if (!item) return null;
    
    // Check pending changes first
    if (pendingChanges[key]?.[field] !== undefined) {
      return pendingChanges[key][field];
    }
    
    return item.config_value?.[field] ?? null;
  };
  
  const updatePending = (key: string, field: string, value: number) => {
    setPendingChanges(prev => ({
      ...prev,
      [key]: {
        ...(prev[key] || config.find(c => c.config_key === key)?.config_value || {}),
        [field]: value
      }
    }));
  };
  
  const hasChanges = Object.keys(pendingChanges).length > 0;
  
  const handleSaveClick = () => {
    if (!hasChanges) {
      toast({ title: "No changes", description: "No configuration changes to save" });
      return;
    }
    setShowFirstConfirm(true);
  };
  
  const handleFirstConfirm = () => {
    setShowFirstConfirm(false);
    setShowSecondConfirm(true);
    setConfirmText("");
  };
  
  const handleSecondConfirm = async () => {
    if (confirmText !== "CONFIRM") {
      toast({ 
        title: "Confirmation failed", 
        description: "Please type 'CONFIRM' exactly",
        variant: "destructive"
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      // Process each change
      for (const [configKey, newValue] of Object.entries(pendingChanges)) {
        const oldItem = config.find(c => c.config_key === configKey);
        
        // Update the config
        const { error: updateError } = await supabase
          .from('ecosystem_config')
          .update({ 
            config_value: newValue,
            last_updated_by: user.id
          })
          .eq('config_key', configKey);
        
        if (updateError) throw updateError;
        
        // Log the change
        const { error: auditError } = await supabase
          .from('config_audit_log')
          .insert({
            config_key: configKey,
            old_value: oldItem?.config_value || null,
            new_value: newValue,
            changed_by: user.id,
            change_reason: changeReason || null
          });
        
        if (auditError) console.error('Audit log error:', auditError);
      }
      
      toast({
        title: "Configuration updated",
        description: `${Object.keys(pendingChanges).length} settings updated across the ecosystem`
      });
      
      setPendingChanges({});
      setShowSecondConfirm(false);
      setConfirmText("");
      setChangeReason("");
      onRefresh();
      
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error saving configuration",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const ConfigInput = ({ 
    configKey, 
    field = 'amount', 
    label, 
    prefix,
    suffix 
  }: { 
    configKey: string; 
    field?: string;
    label: string;
    prefix?: string;
    suffix?: string;
  }) => {
    const currentValue = getConfigValue(configKey, field);
    const originalValue = config.find(c => c.config_key === configKey)?.config_value?.[field];
    const hasChange = pendingChanges[configKey]?.[field] !== undefined && 
                      pendingChanges[configKey]?.[field] !== originalValue;
    
    return (
      <div className="flex justify-between items-center">
        <Label className={hasChange ? 'text-amber-600 font-medium' : ''}>{label}</Label>
        <div className="flex items-center gap-1">
          {prefix && <span className="text-muted-foreground text-sm">{prefix}</span>}
          <Input
            type="number"
            step={field === 'amount_cents' || field === 'rate' ? '1' : '1'}
            value={currentValue ?? ''}
            onChange={(e) => updatePending(configKey, field, Number(e.target.value))}
            className={`w-24 font-mono text-right ${hasChange ? 'border-amber-500 bg-amber-50' : ''}`}
          />
          {suffix && <span className="text-muted-foreground text-sm">{suffix}</span>}
        </div>
      </div>
    );
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Ecosystem Configuration
              </CardTitle>
              <CardDescription>
                Centrally manage credits, pricing, and commissions across all satellites
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {hasChanges && (
                <span className="text-sm text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {Object.keys(pendingChanges).length} unsaved changes
                </span>
              )}
              <Button onClick={handleSaveClick} disabled={!hasChanges || isSaving}>
                <Save className="h-4 w-4 mr-2" />
                Apply Changes
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <Tabs defaultValue="credits">
        <TabsList className="grid grid-cols-4 w-full max-w-lg">
          <TabsTrigger value="credits" className="gap-1">
            <Award className="h-4 w-4" />
            Credits
          </TabsTrigger>
          <TabsTrigger value="burns" className="gap-1">
            <Flame className="h-4 w-4" />
            Burns
          </TabsTrigger>
          <TabsTrigger value="commissions" className="gap-1">
            <Percent className="h-4 w-4" />
            Commissions
          </TabsTrigger>
          <TabsTrigger value="pricing" className="gap-1">
            <DollarSign className="h-4 w-4" />
            Pricing
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="credits" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-green-600">Credit Award Rates</CardTitle>
              <CardDescription>Credits automatically awarded for user actions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ConfigInput configKey="credit_award_signup" label="Signup Bonus" />
              <ConfigInput configKey="credit_award_referral_signup" label="Referral Signup Bonus" />
              <ConfigInput configKey="credit_award_assessment_complete" label="Assessment Completion" />
              <ConfigInput configKey="credit_award_daily_login" label="Daily Login" />
              <ConfigInput configKey="credit_award_profile_complete" label="Profile Completion" />
              <ConfigInput configKey="credit_award_video_watch" label="Video Watch" />
              <ConfigInput configKey="credit_award_referral_click" label="Per Referral Click" />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="burns" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-red-600">Credit Burn Rates</CardTitle>
              <CardDescription>Credits consumed for premium features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ConfigInput configKey="credit_burn_mentor_chat" label="Mentor IV Chat" />
              <ConfigInput configKey="credit_burn_profile_boost" label="Profile Boost" />
              <ConfigInput configKey="credit_burn_intro_request" label="Introduction Request" />
              <ConfigInput configKey="credit_burn_premium_content" label="Premium Content Access" />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="commissions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-blue-600">Commission Rates</CardTitle>
              <CardDescription>Revenue share percentages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ConfigInput 
                configKey="commission_referral_first_year" 
                field="rate"
                label="Referral (First 12 Months)" 
                suffix="%" 
              />
              <ConfigInput 
                configKey="commission_referral_ongoing" 
                field="rate"
                label="Referral (Ongoing)" 
                suffix="%" 
              />
              <ConfigInput 
                configKey="commission_chapter_leader" 
                field="rate"
                label="Chapter Leader Base Fee Split" 
                suffix="%" 
              />
              <ConfigInput 
                configKey="commission_marketplace" 
                field="platform_rate"
                label="Marketplace Platform Fee" 
                suffix="%" 
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="pricing" className="mt-4">
          <div className="space-y-4">
            {/* Price Management Header */}
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                      Membership Price Management
                    </CardTitle>
                    <CardDescription>
                      Update prices here → Save to config → Sync to Stripe → Live on /pricing page
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={verifyStripeConnection}
                      disabled={stripeSyncing}
                    >
                      {stripeSyncing ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : stripeVerified ? (
                        <Check className="h-4 w-4 mr-2 text-green-500" />
                      ) : null}
                      {stripeVerified ? 'Stripe Connected' : 'Verify Stripe'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Pricing Tier Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* GOLD Tier */}
              <Card className="border-yellow-300 bg-gradient-to-br from-yellow-50 to-amber-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-yellow-700 flex items-center justify-between">
                    <span>GOLD Tier</span>
                    <span className="text-2xl font-bold">
                      ${Math.round((getConfigValue('pricing_tier_gold', 'amount_cents') || 5900) / 100)}/mo
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Price in cents</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={getConfigValue('pricing_tier_gold', 'amount_cents') ?? 5900}
                        onChange={(e) => updatePending('pricing_tier_gold', 'amount_cents', Number(e.target.value))}
                        className={`font-mono ${pendingChanges['pricing_tier_gold']?.amount_cents !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">5900 = $59.00/month</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Credits included</Label>
                    <Input
                      type="number"
                      value={getConfigValue('pricing_tier_gold', 'credits') ?? 200}
                      onChange={(e) => updatePending('pricing_tier_gold', 'credits', Number(e.target.value))}
                      className={`font-mono ${pendingChanges['pricing_tier_gold']?.credits !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                    />
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Stripe Price:</span>{' '}
                      <code className="bg-background px-1 rounded text-[10px]">
                        {config.find(c => c.config_key === 'pricing_tier_gold')?.config_value?.stripe_price_id || 'Not set'}
                      </code>
                    </p>
                  </div>
                </CardContent>
              </Card>
              
              {/* ROSE Tier */}
              <Card className="border-rose-300 bg-gradient-to-br from-rose-50 to-pink-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-rose-700 flex items-center justify-between">
                    <span>ROSE Tier</span>
                    <span className="text-2xl font-bold">
                      ${Math.round((getConfigValue('pricing_tier_rose', 'amount_cents') || 19700) / 100)}/mo
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Price in cents</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={getConfigValue('pricing_tier_rose', 'amount_cents') ?? 19700}
                        onChange={(e) => updatePending('pricing_tier_rose', 'amount_cents', Number(e.target.value))}
                        className={`font-mono ${pendingChanges['pricing_tier_rose']?.amount_cents !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">19700 = $197.00/month</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Credits included</Label>
                    <Input
                      type="number"
                      value={getConfigValue('pricing_tier_rose', 'credits') ?? 500}
                      onChange={(e) => updatePending('pricing_tier_rose', 'credits', Number(e.target.value))}
                      className={`font-mono ${pendingChanges['pricing_tier_rose']?.credits !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                    />
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Stripe Price:</span>{' '}
                      <code className="bg-background px-1 rounded text-[10px]">
                        {config.find(c => c.config_key === 'pricing_tier_rose')?.config_value?.stripe_price_id || 'Not set'}
                      </code>
                    </p>
                  </div>
                </CardContent>
              </Card>
              
              {/* BLACK Tier */}
              <Card className="border-gray-400 bg-gradient-to-br from-gray-100 to-slate-100">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-gray-800 flex items-center justify-between">
                    <span>BLACK Tier</span>
                    <span className="text-2xl font-bold">
                      ${Math.round((getConfigValue('pricing_tier_black', 'amount_cents') || 49700) / 100)}/mo
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Price in cents</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={getConfigValue('pricing_tier_black', 'amount_cents') ?? 49700}
                        onChange={(e) => updatePending('pricing_tier_black', 'amount_cents', Number(e.target.value))}
                        className={`font-mono ${pendingChanges['pricing_tier_black']?.amount_cents !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">49700 = $497.00/month</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Credits included</Label>
                    <Input
                      type="number"
                      value={getConfigValue('pricing_tier_black', 'credits') ?? 2500}
                      onChange={(e) => updatePending('pricing_tier_black', 'credits', Number(e.target.value))}
                      className={`font-mono ${pendingChanges['pricing_tier_black']?.credits !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                    />
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium">Stripe Price:</span>{' '}
                      <code className="bg-background px-1 rounded text-[10px]">
                        {config.find(c => c.config_key === 'pricing_tier_black')?.config_value?.stripe_price_id || 'Not set'}
                      </code>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Full Assessment - Standalone Product */}
            <Card className="border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-purple-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>Full Assessment</span>
                    <span className="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded">One-time</span>
                  </div>
                  <span className="text-2xl font-bold">
                    ${Math.round((getConfigValue('pricing_full_assessment', 'amount_cents') || 19700) / 100)}
                  </span>
                </CardTitle>
                <CardDescription className="text-purple-600/80">
                  Included free with GOLD, ROSE, BLACK memberships • Non-refundable
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Price in cents</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={getConfigValue('pricing_full_assessment', 'amount_cents') ?? 19700}
                        onChange={(e) => updatePending('pricing_full_assessment', 'amount_cents', Number(e.target.value))}
                        className={`font-mono ${pendingChanges['pricing_full_assessment']?.amount_cents !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">19700 = $197.00</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Credits included</Label>
                    <Input
                      type="number"
                      value={getConfigValue('pricing_full_assessment', 'credits') ?? 1000}
                      onChange={(e) => updatePending('pricing_full_assessment', 'credits', Number(e.target.value))}
                      className={`font-mono ${pendingChanges['pricing_full_assessment']?.credits !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                    />
                  </div>
                </div>
                
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium">Stripe Price:</span>{' '}
                    <code className="bg-background px-1 rounded text-[10px]">
                      {config.find(c => c.config_key === 'pricing_full_assessment')?.config_value?.stripe_price_id || 'Not set'}
                    </code>
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {/* Enterprise Tier */}
            <Card className="border-emerald-400 bg-gradient-to-br from-emerald-50 to-teal-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-emerald-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>ENTERPRISE</span>
                    <span className="text-xs bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded">White-Label</span>
                  </div>
                  <span className="text-2xl font-bold">
                    ${Math.round((getConfigValue('pricing_tier_enterprise', 'amount_cents') || 500000) / 100)}/yr
                  </span>
                </CardTitle>
                <CardDescription className="text-emerald-600/80">
                  Custom domains, SSO, unlimited members • Contact sales for custom pricing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Base price in cents (annual)</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        value={getConfigValue('pricing_tier_enterprise', 'amount_cents') ?? 500000}
                        onChange={(e) => updatePending('pricing_tier_enterprise', 'amount_cents', Number(e.target.value))}
                        className={`font-mono ${pendingChanges['pricing_tier_enterprise']?.amount_cents !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">500000 = $5,000/year base</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Credits included</Label>
                    <Input
                      type="number"
                      value={getConfigValue('pricing_tier_enterprise', 'credits') ?? 10000}
                      onChange={(e) => updatePending('pricing_tier_enterprise', 'credits', Number(e.target.value))}
                      className={`font-mono ${pendingChanges['pricing_tier_enterprise']?.credits !== undefined ? 'border-amber-500 bg-amber-50' : ''}`}
                    />
                  </div>
                </div>
                
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium">Stripe Price:</span>{' '}
                    <code className="bg-background px-1 rounded text-[10px]">
                      {config.find(c => c.config_key === 'pricing_tier_enterprise')?.config_value?.stripe_price_id || 'Not set (custom quotes)'}
                    </code>
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {/* Stripe Sync Action Card */}
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-blue-600" />
                  Sync Pricing to Stripe
                </CardTitle>
                <CardDescription>
                  After saving changes, sync to Stripe to create new subscription prices
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">Workflow:</p>
                    <ol className="text-xs text-muted-foreground list-decimal list-inside space-y-1">
                      <li>Update prices in the cards above</li>
                      <li>Click "Apply Changes" to save to ecosystem_config</li>
                      <li>Click "Sync to Stripe" to create new Stripe prices</li>
                      <li>Changes appear on /pricing page immediately</li>
                    </ol>
                  </div>
                  
                  <Button 
                    onClick={syncPricesToStripe}
                    disabled={stripeSyncing || !hasChanges}
                    className="bg-blue-600 hover:bg-blue-700 min-w-[160px]"
                  >
                    {stripeSyncing ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Sync to Stripe
                      </>
                    )}
                  </Button>
                </div>
                
                <div className="p-3 bg-amber-100/50 border border-amber-200 rounded-lg">
                  <p className="text-xs text-amber-800">
                    <strong>⚠️ Important:</strong> Stripe prices are immutable. When you sync, new prices are created 
                    and old ones are archived. Existing subscriptions continue at their original rate until renewal.
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {/* AI Cost Estimates */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">AI Cost Estimates</CardTitle>
                <CardDescription>For profitability projections</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ConfigInput 
                  configKey="cost_ai_per_chat" 
                  field="amount_cents"
                  label="Cost per Mentor IV Chat (cents)" 
                  prefix="$0."
                />
                <ConfigInput 
                  configKey="cost_ai_per_assessment" 
                  field="amount_cents"
                  label="Cost per Assessment (cents)" 
                  prefix="$0."
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* First Confirmation Dialog */}
      <AlertDialog open={showFirstConfirm} onOpenChange={setShowFirstConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Confirm Configuration Changes
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are about to update <strong>{Object.keys(pendingChanges).length} configuration settings</strong> across the entire ecosystem. 
              These changes will affect all satellites and user experiences.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-4 p-3 bg-muted rounded-lg text-sm max-h-48 overflow-y-auto">
            {Object.entries(pendingChanges).map(([key, value]) => (
              <div key={key} className="flex justify-between py-1 border-b border-border/50 last:border-0">
                <span className="text-muted-foreground">{key}</span>
                <span className="font-mono">{JSON.stringify(value)}</span>
              </div>
            ))}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleFirstConfirm} className="bg-amber-600 hover:bg-amber-700">
              Continue to Final Confirmation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Second (Final) Confirmation Dialog */}
      <Dialog open={showSecondConfirm} onOpenChange={setShowSecondConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              FINAL CONFIRMATION REQUIRED
            </DialogTitle>
            <DialogDescription>
              This action will immediately update the ecosystem configuration. 
              Type <strong>CONFIRM</strong> below to proceed.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label>Type "CONFIRM" to proceed</Label>
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="CONFIRM"
                className="font-mono uppercase"
              />
            </div>
            
            <div>
              <Label>Reason for change (optional)</Label>
              <Input
                value={changeReason}
                onChange={(e) => setChangeReason(e.target.value)}
                placeholder="e.g., Q1 pricing adjustment"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSecondConfirm(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSecondConfirm} 
              disabled={confirmText !== "CONFIRM" || isSaving}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSaving ? "Applying..." : "Apply Changes Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
