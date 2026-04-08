import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  Target, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Calculator,
  Rocket,
  Crown,
  Trophy,
  Gem,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Copy,
  GitCompare,
  Save,
  RotateCcw,
  Activity,
  Download,
  Lock,
  Unlock
} from "lucide-react";
import { LineChart, Line } from "recharts";
import jsPDF from "jspdf";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar, Legend } from "recharts";
import { motion, useSpring, useTransform } from "framer-motion";
import { useEcosystemConfig } from "@/hooks/useEcosystemConfig";
import { toast } from "sonner";

interface MilestoneScenario {
  milestone: string;
  amount: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

interface ScenarioInputs {
  name: string;
  color: string;
  conversionToGold: number;
  conversionToRose: number;
  conversionToBlack: number;
  avgReferralsPerUser: number;
  assessmentConversion: number;
  monthlyChurn: number;
  monthlyNewUsers: number;
}

interface SavedScenario extends ScenarioInputs {
  id: string;
  savedAt: Date;
}

const MILESTONES: MilestoneScenario[] = [
  { milestone: "$1M", amount: 1_000_000, icon: <Target className="h-5 w-5" />, color: "text-blue-600", bgColor: "bg-blue-50 border-blue-200" },
  { milestone: "$10M", amount: 10_000_000, icon: <Rocket className="h-5 w-5" />, color: "text-purple-600", bgColor: "bg-purple-50 border-purple-200" },
  { milestone: "$100M", amount: 100_000_000, icon: <Crown className="h-5 w-5" />, color: "text-amber-600", bgColor: "bg-amber-50 border-amber-200" },
  { milestone: "$500M", amount: 500_000_000, icon: <Gem className="h-5 w-5" />, color: "text-emerald-600", bgColor: "bg-emerald-50 border-emerald-200" },
];

const SCENARIO_COLORS = [
  { name: "Blue", value: "#3b82f6", bg: "bg-blue-500" },
  { name: "Purple", value: "#8b5cf6", bg: "bg-purple-500" },
  { name: "Green", value: "#22c55e", bg: "bg-green-500" },
  { name: "Orange", value: "#f97316", bg: "bg-orange-500" },
  { name: "Pink", value: "#ec4899", bg: "bg-pink-500" },
];

const DEFAULT_SCENARIO: ScenarioInputs = {
  name: "Current",
  color: "#3b82f6",
  conversionToGold: 15,
  conversionToRose: 8,
  conversionToBlack: 3,
  avgReferralsPerUser: 2,
  assessmentConversion: 40,
  monthlyChurn: 5,
  monthlyNewUsers: 500,
};

// Preset scenario templates
const PRESET_SCENARIOS: { name: string; description: string; icon: React.ReactNode; scenario: Omit<ScenarioInputs, 'name' | 'color'> }[] = [
  {
    name: "Conservative",
    description: "Low growth, high retention focus",
    icon: <Target className="h-4 w-4" />,
    scenario: {
      conversionToGold: 10,
      conversionToRose: 5,
      conversionToBlack: 2,
      avgReferralsPerUser: 1,
      assessmentConversion: 30,
      monthlyChurn: 3,
      monthlyNewUsers: 200,
    },
  },
  {
    name: "Moderate",
    description: "Balanced growth and retention",
    icon: <TrendingUp className="h-4 w-4" />,
    scenario: {
      conversionToGold: 15,
      conversionToRose: 8,
      conversionToBlack: 3,
      avgReferralsPerUser: 2,
      assessmentConversion: 40,
      monthlyChurn: 5,
      monthlyNewUsers: 500,
    },
  },
  {
    name: "Aggressive",
    description: "High acquisition, strong marketing",
    icon: <Rocket className="h-4 w-4" />,
    scenario: {
      conversionToGold: 20,
      conversionToRose: 12,
      conversionToBlack: 5,
      avgReferralsPerUser: 3,
      assessmentConversion: 50,
      monthlyChurn: 6,
      monthlyNewUsers: 1500,
    },
  },
  {
    name: "Viral Growth",
    description: "Explosive referral-driven growth",
    icon: <Crown className="h-4 w-4" />,
    scenario: {
      conversionToGold: 25,
      conversionToRose: 15,
      conversionToBlack: 8,
      avgReferralsPerUser: 5,
      assessmentConversion: 60,
      monthlyChurn: 7,
      monthlyNewUsers: 3000,
    },
  },
];

// Animated counter component
const AnimatedNumber = ({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) => {
  const spring = useSpring(0, { stiffness: 75, damping: 15 });
  const display = useTransform(spring, (current) => 
    `${prefix}${Math.round(current).toLocaleString()}${suffix}`
  );
  
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);
  
  return <motion.span>{display}</motion.span>;
};

export const RevenueMilestoneCalculator = () => {
  const ecosystemConfig = useEcosystemConfig();
  const [activeTab, setActiveTab] = useState("calculator");
  
  // Current scenario inputs
  const [currentScenario, setCurrentScenario] = useState<ScenarioInputs>(DEFAULT_SCENARIO);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [selectedMilestone, setSelectedMilestone] = useState(0);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<string[]>([]);
  const [lockedVariables, setLockedVariables] = useState<Set<string>>(new Set());
  
  // Pull from ecosystem config
  const goldPrice = ecosystemConfig.pricing.gold.amount_cents / 100 || 59;
  const rosePrice = ecosystemConfig.pricing.rose.amount_cents / 100 || 197;
  const blackPrice = ecosystemConfig.pricing.black.amount_cents / 100 || 497;
  const assessmentPrice = ecosystemConfig.pricing.assessment.amount_cents / 100 || 197;
  const membershipCommissionRate = ecosystemConfig.commissions.referral_first_year || 20;
  const isLoading = ecosystemConfig.isLoading;

  // Load saved scenarios from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('revenue-scenarios');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSavedScenarios(parsed.map((s: any) => ({ ...s, savedAt: new Date(s.savedAt) })));
      } catch (e) {
        console.error('Failed to load scenarios:', e);
      }
    }
  }, []);

  // Save scenarios to localStorage
  const persistScenarios = (scenarios: SavedScenario[]) => {
    localStorage.setItem('revenue-scenarios', JSON.stringify(scenarios));
  };

  const formatCurrency = (value: number) => {
    if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
    return `$${value.toFixed(0)}`;
  };

  const formatNumber = (value: number) => {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
    return value.toFixed(0);
  };

  // Calculate scenario results
  const calculateScenarioResults = (scenario: ScenarioInputs, targetAmount: number) => {
    const paidConversion = (scenario.conversionToGold + scenario.conversionToRose + scenario.conversionToBlack) / 100;
    const totalConversion = scenario.conversionToGold + scenario.conversionToRose + scenario.conversionToBlack;
    const goldShare = scenario.conversionToGold / totalConversion;
    const roseShare = scenario.conversionToRose / totalConversion;
    const blackShare = scenario.conversionToBlack / totalConversion;
    
    const blendedMembershipPrice = (goldShare * goldPrice) + (roseShare * rosePrice) + (blackShare * blackPrice);
    
    const assessmentRevPerUser = scenario.assessmentConversion / 100 * assessmentPrice;
    const membershipRevPerUser = paidConversion * blendedMembershipPrice * 12;
    const referralRevPerUser = scenario.avgReferralsPerUser * (scenario.assessmentConversion / 100) * assessmentPrice * (membershipCommissionRate / 100);
    
    const firstYearLTV = assessmentRevPerUser + membershipRevPerUser;
    const netLTV = firstYearLTV * (1 - (scenario.monthlyChurn * 12) / 100);
    const commissionCost = referralRevPerUser + (membershipRevPerUser * (membershipCommissionRate / 100));
    const netRevenuePerUser = netLTV - commissionCost;
    
    const totalUsersNeeded = Math.ceil(targetAmount / netRevenuePerUser);
    const monthlyUsersNeeded = Math.ceil(totalUsersNeeded / 36);
    const monthsToMilestone = Math.ceil(totalUsersNeeded / scenario.monthlyNewUsers);
    const paidMembersAtMilestone = Math.ceil(totalUsersNeeded * paidConversion);
    const mrrAtMilestone = paidMembersAtMilestone * blendedMembershipPrice;
    
    return {
      totalUsersNeeded,
      monthlyUsersNeeded,
      monthsToMilestone,
      paidMembersAtMilestone,
      mrrAtMilestone,
      blendedMembershipPrice,
      firstYearLTV,
      netRevenuePerUser,
      commissionCost,
      paidConversion: paidConversion * 100,
    };
  };

  // Calculate milestones for current scenario
  const currentMilestoneResults = useMemo(() => {
    return MILESTONES.map(milestone => ({
      ...milestone,
      ...calculateScenarioResults(currentScenario, milestone.amount),
    }));
  }, [currentScenario, goldPrice, rosePrice, blackPrice, assessmentPrice, membershipCommissionRate]);

  // Generate comparison data
  const comparisonData = useMemo(() => {
    if (selectedForComparison.length === 0) return [];
    
    const scenariosToCompare = savedScenarios.filter(s => selectedForComparison.includes(s.id));
    const targetMilestone = MILESTONES[selectedMilestone];
    
    return scenariosToCompare.map(scenario => {
      const results = calculateScenarioResults(scenario, targetMilestone.amount);
      return {
        name: scenario.name,
        color: scenario.color,
        ...results,
      };
    });
  }, [selectedForComparison, savedScenarios, selectedMilestone, goldPrice, rosePrice, blackPrice, assessmentPrice, membershipCommissionRate]);

  // Chart data for comparison
  const comparisonChartData = useMemo(() => {
    if (comparisonData.length === 0) return [];
    
    return [
      {
        metric: "Users Needed",
        ...comparisonData.reduce((acc, s, i) => ({ ...acc, [s.name]: s.totalUsersNeeded }), {}),
      },
      {
        metric: "Months to Goal",
        ...comparisonData.reduce((acc, s, i) => ({ ...acc, [s.name]: s.monthsToMilestone }), {}),
      },
      {
        metric: "Net Rev/User",
        ...comparisonData.reduce((acc, s, i) => ({ ...acc, [s.name]: Math.round(s.netRevenuePerUser) }), {}),
      },
      {
        metric: "MRR at Goal",
        ...comparisonData.reduce((acc, s, i) => ({ ...acc, [s.name]: Math.round(s.mrrAtMilestone / 1000) }), {}),
      },
    ];
  }, [comparisonData]);

  const updateCurrentScenario = (key: keyof ScenarioInputs, value: number | string) => {
    setCurrentScenario(prev => ({ ...prev, [key]: value }));
  };

  const saveCurrentScenario = () => {
    const newScenario: SavedScenario = {
      ...currentScenario,
      id: `scenario-${Date.now()}`,
      savedAt: new Date(),
      color: SCENARIO_COLORS[savedScenarios.length % SCENARIO_COLORS.length].value,
    };
    const updated = [...savedScenarios, newScenario];
    setSavedScenarios(updated);
    persistScenarios(updated);
    toast.success(`Scenario "${currentScenario.name}" saved!`);
  };

  const deleteScenario = (id: string) => {
    const updated = savedScenarios.filter(s => s.id !== id);
    setSavedScenarios(updated);
    persistScenarios(updated);
    setSelectedForComparison(prev => prev.filter(sid => sid !== id));
    toast.success("Scenario deleted");
  };

  const loadScenario = (scenario: SavedScenario) => {
    setCurrentScenario({
      name: scenario.name,
      color: scenario.color,
      conversionToGold: scenario.conversionToGold,
      conversionToRose: scenario.conversionToRose,
      conversionToBlack: scenario.conversionToBlack,
      avgReferralsPerUser: scenario.avgReferralsPerUser,
      assessmentConversion: scenario.assessmentConversion,
      monthlyChurn: scenario.monthlyChurn,
      monthlyNewUsers: scenario.monthlyNewUsers,
    });
    setActiveTab("calculator");
    toast.success(`Loaded "${scenario.name}"`);
  };

  const toggleScenarioForComparison = (id: string) => {
    setSelectedForComparison(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const resetToDefaults = () => {
    setCurrentScenario(DEFAULT_SCENARIO);
    toast.success("Reset to defaults");
  };

  const loadPreset = (preset: typeof PRESET_SCENARIOS[0]) => {
    setCurrentScenario({
      ...preset.scenario,
      name: preset.name,
      color: SCENARIO_COLORS[Math.floor(Math.random() * SCENARIO_COLORS.length)].value,
    });
    toast.success(`Loaded "${preset.name}" preset`);
  };

  const currentResults = currentMilestoneResults[selectedMilestone];

  // Sensitivity analysis data
  const sensitivityData = useMemo(() => {
    const variables = [
      { key: 'monthlyNewUsers', label: 'Monthly Signups', min: 100, max: 5000, step: 100, unit: '' },
      { key: 'conversionToGold', label: 'GOLD Conversion', min: 5, max: 40, step: 1, unit: '%' },
      { key: 'conversionToRose', label: 'ROSE Conversion', min: 2, max: 25, step: 1, unit: '%' },
      { key: 'conversionToBlack', label: 'BLACK Conversion', min: 1, max: 15, step: 1, unit: '%' },
      { key: 'assessmentConversion', label: 'Assessment Conv.', min: 20, max: 80, step: 5, unit: '%' },
      { key: 'avgReferralsPerUser', label: 'Referrals/User', min: 0.5, max: 8, step: 0.5, unit: '' },
      { key: 'monthlyChurn', label: 'Monthly Churn', min: 1, max: 15, step: 1, unit: '%' },
    ];

    const targetAmount = MILESTONES[selectedMilestone].amount;

    return variables.map(variable => {
      const isLocked = lockedVariables.has(variable.key);
      const dataPoints: { value: number; months: number }[] = [];
      const baseValue = currentScenario[variable.key as keyof ScenarioInputs] as number;
      
      // If locked, only show the current value point
      if (isLocked) {
        const result = calculateScenarioResults(currentScenario, targetAmount);
        dataPoints.push({ value: baseValue, months: result.monthsToMilestone });
      } else {
        // Generate points across the range
        for (let v = variable.min; v <= variable.max; v += variable.step) {
          const testScenario = { ...currentScenario, [variable.key]: v };
          const result = calculateScenarioResults(testScenario, targetAmount);
          dataPoints.push({ value: v, months: result.monthsToMilestone });
        }
      }

      // Find min and max months
      const minMonths = Math.min(...dataPoints.map(d => d.months));
      const maxMonths = Math.max(...dataPoints.map(d => d.months));
      const currentMonths = calculateScenarioResults(currentScenario, targetAmount).monthsToMilestone;

      return {
        ...variable,
        dataPoints,
        baseValue,
        currentMonths,
        minMonths,
        maxMonths,
        impact: isLocked ? 0 : maxMonths - minMonths,
        isLocked,
      };
    }).sort((a, b) => {
      // Locked items go to bottom
      if (a.isLocked && !b.isLocked) return 1;
      if (!a.isLocked && b.isLocked) return -1;
      return b.impact - a.impact;
    });
  }, [currentScenario, selectedMilestone, lockedVariables, goldPrice, rosePrice, blackPrice, assessmentPrice, membershipCommissionRate]);

  // Toggle lock on a variable
  const toggleLock = (key: string) => {
    setLockedVariables(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  // Clear all locks
  const clearAllLocks = () => {
    setLockedVariables(new Set());
    toast.success("All variables unlocked");
  };

  // PDF Export function
  const exportToPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text('Revenue Milestone Calculator Report', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, pageWidth / 2, 28, { align: 'center' });
    doc.text(`Scenario: ${currentScenario.name}`, pageWidth / 2, 34, { align: 'center' });

    let yPos = 50;

    // Current Assumptions
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Current Assumptions', 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    const assumptions = [
      `Monthly New Signups: ${currentScenario.monthlyNewUsers.toLocaleString()}`,
      `GOLD Conversion: ${currentScenario.conversionToGold}%`,
      `ROSE Conversion: ${currentScenario.conversionToRose}%`,
      `BLACK Conversion: ${currentScenario.conversionToBlack}%`,
      `Assessment Conversion: ${currentScenario.assessmentConversion}%`,
      `Avg Referrals/User: ${currentScenario.avgReferralsPerUser}`,
      `Monthly Churn: ${currentScenario.monthlyChurn}%`,
    ];
    assumptions.forEach(text => {
      doc.text(`• ${text}`, 25, yPos);
      yPos += 6;
    });

    yPos += 10;

    // Unit Economics
    doc.setFontSize(14);
    doc.text('Unit Economics', 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    const economics = [
      `Blended Membership Price: $${currentResults.blendedMembershipPrice.toFixed(0)}/mo`,
      `First Year LTV: $${currentResults.firstYearLTV.toFixed(0)}`,
      `Commission Cost: $${currentResults.commissionCost.toFixed(0)}`,
      `Net Revenue/User: $${currentResults.netRevenuePerUser.toFixed(0)}`,
      `Paid Conversion Rate: ${currentResults.paidConversion.toFixed(1)}%`,
    ];
    economics.forEach(text => {
      doc.text(`• ${text}`, 25, yPos);
      yPos += 6;
    });

    yPos += 10;

    // Milestone Projections
    doc.setFontSize(14);
    doc.text('Milestone Projections', 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    currentMilestoneResults.forEach(result => {
      doc.text(`${result.milestone}:`, 25, yPos);
      doc.text(`${result.totalUsersNeeded.toLocaleString()} users needed`, 55, yPos);
      doc.text(`${result.monthsToMilestone} months (${(result.monthsToMilestone / 12).toFixed(1)} years)`, 115, yPos);
      yPos += 7;
    });

    yPos += 10;

    // Sensitivity Analysis Summary
    doc.setFontSize(14);
    doc.text('Sensitivity Analysis (Impact on Time to Goal)', 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    sensitivityData.slice(0, 5).forEach(variable => {
      doc.text(`${variable.label}: ${variable.minMonths} - ${variable.maxMonths} months (±${variable.impact} month impact)`, 25, yPos);
      yPos += 6;
    });

    // Save PDF
    doc.save(`revenue-projections-${currentScenario.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    toast.success('PDF exported successfully!');
  };

  if (isLoading) {
    return <div className="animate-pulse h-96 bg-muted rounded-lg" />;
  }

  return (
    <div className="space-y-6">
      {/* Header with Tabs */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                Revenue Milestone Calculator
              </CardTitle>
              <CardDescription>
                Model scenarios to reach $1M, $10M, $100M, and $500M in revenue
              </CardDescription>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="calculator" className="gap-1.5">
                  <Calculator className="h-4 w-4" />
                  Calculator
                </TabsTrigger>
                <TabsTrigger value="sensitivity" className="gap-1.5">
                  <Activity className="h-4 w-4" />
                  Sensitivity
                </TabsTrigger>
                <TabsTrigger value="scenarios" className="gap-1.5">
                  <Save className="h-4 w-4" />
                  Scenarios ({savedScenarios.length})
                </TabsTrigger>
                <TabsTrigger value="compare" className="gap-1.5">
                  <GitCompare className="h-4 w-4" />
                  Compare
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
      </Card>

      {/* Calculator Tab */}
      {activeTab === "calculator" && (
        <>
          {/* Preset Templates */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Start Templates</CardTitle>
              <CardDescription>Load a preset scenario as a starting point</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PRESET_SCENARIOS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => loadPreset(preset)}
                    className="p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-muted/50 transition-all text-left group"
                  >
                    <div className="flex items-center gap-2 mb-2 text-muted-foreground group-hover:text-primary">
                      {preset.icon}
                      <span className="font-semibold">{preset.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{preset.description}</p>
                    <div className="mt-2 text-xs space-y-0.5 text-muted-foreground">
                      <div>{preset.scenario.monthlyNewUsers.toLocaleString()} users/mo</div>
                      <div>{preset.scenario.avgReferralsPerUser}x referrals</div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Milestone Selection */}
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-4 gap-3">
                {MILESTONES.map((milestone, index) => (
                  <button
                    key={milestone.milestone}
                    onClick={() => setSelectedMilestone(index)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedMilestone === index
                        ? `${milestone.bgColor} border-current ${milestone.color} ring-2 ring-offset-2`
                        : "bg-card border-border hover:border-muted-foreground"
                    }`}
                  >
                    <div className={`flex items-center justify-center mb-2 ${selectedMilestone === index ? milestone.color : "text-muted-foreground"}`}>
                      {milestone.icon}
                    </div>
                    <div className={`text-xl font-bold ${selectedMilestone === index ? milestone.color : ""}`}>
                      {milestone.milestone}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Input Controls */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calculator className="h-4 w-4" />
                    Assumptions
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={resetToDefaults} title="Reset">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={saveCurrentScenario} title="Save Scenario">
                      <Save className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-xs">Scenario Name</Label>
                  <Input
                    value={currentScenario.name}
                    onChange={(e) => updateCurrentScenario("name", e.target.value)}
                    placeholder="Name this scenario..."
                    className="h-8"
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Monthly New Signups</Label>
                    <Badge variant="secondary" className="font-mono">{currentScenario.monthlyNewUsers}</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.monthlyNewUsers]}
                    onValueChange={([v]) => updateCurrentScenario("monthlyNewUsers", v)}
                    min={100}
                    max={10000}
                    step={100}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">GOLD Conversion %</Label>
                    <Badge variant="secondary" className="bg-amber-100 text-amber-800 font-mono">{currentScenario.conversionToGold}%</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.conversionToGold]}
                    onValueChange={([v]) => updateCurrentScenario("conversionToGold", v)}
                    min={1}
                    max={50}
                    step={1}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">ROSE Conversion %</Label>
                    <Badge variant="secondary" className="bg-pink-100 text-pink-800 font-mono">{currentScenario.conversionToRose}%</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.conversionToRose]}
                    onValueChange={([v]) => updateCurrentScenario("conversionToRose", v)}
                    min={1}
                    max={25}
                    step={1}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">BLACK Conversion %</Label>
                    <Badge variant="secondary" className="font-mono">{currentScenario.conversionToBlack}%</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.conversionToBlack]}
                    onValueChange={([v]) => updateCurrentScenario("conversionToBlack", v)}
                    min={1}
                    max={15}
                    step={1}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Assessment Conversion %</Label>
                    <Badge variant="secondary" className="font-mono">{currentScenario.assessmentConversion}%</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.assessmentConversion]}
                    onValueChange={([v]) => updateCurrentScenario("assessmentConversion", v)}
                    min={10}
                    max={80}
                    step={5}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Avg Referrals/User</Label>
                    <Badge variant="secondary" className="font-mono">{currentScenario.avgReferralsPerUser}</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.avgReferralsPerUser]}
                    onValueChange={([v]) => updateCurrentScenario("avgReferralsPerUser", v)}
                    min={0}
                    max={10}
                    step={0.5}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs">Monthly Churn %</Label>
                    <Badge variant="secondary" className="font-mono">{currentScenario.monthlyChurn}%</Badge>
                  </div>
                  <Slider
                    value={[currentScenario.monthlyChurn]}
                    onValueChange={([v]) => updateCurrentScenario("monthlyChurn", v)}
                    min={1}
                    max={20}
                    step={1}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Results Panel */}
            <Card className={`lg:col-span-2 ${MILESTONES[selectedMilestone].bgColor} border-2`}>
              <CardHeader className="pb-3">
                <CardTitle className={`text-xl flex items-center gap-2 ${MILESTONES[selectedMilestone].color}`}>
                  {MILESTONES[selectedMilestone].icon}
                  Path to {MILESTONES[selectedMilestone].milestone}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-background rounded-lg p-4 text-center">
                    <Users className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                    <div className="text-2xl font-bold">
                      <AnimatedNumber value={currentResults.totalUsersNeeded} />
                    </div>
                    <div className="text-xs text-muted-foreground">Total Users Needed</div>
                  </div>
                  
                  <div className="bg-background rounded-lg p-4 text-center">
                    <TrendingUp className="h-5 w-5 mx-auto mb-2 text-green-500" />
                    <div className="text-2xl font-bold">
                      <AnimatedNumber value={currentResults.monthlyUsersNeeded} />
                    </div>
                    <div className="text-xs text-muted-foreground">Users/Month (36mo)</div>
                  </div>
                  
                  <div className="bg-background rounded-lg p-4 text-center">
                    <DollarSign className="h-5 w-5 mx-auto mb-2 text-amber-500" />
                    <div className="text-2xl font-bold">
                      {formatCurrency(currentResults.mrrAtMilestone)}
                    </div>
                    <div className="text-xs text-muted-foreground">MRR at Milestone</div>
                  </div>
                  
                  <div className="bg-background rounded-lg p-4 text-center">
                    <Target className="h-5 w-5 mx-auto mb-2 text-purple-500" />
                    <div className="text-2xl font-bold">
                      <AnimatedNumber value={currentResults.monthsToMilestone} suffix=" mo" />
                    </div>
                    <div className="text-xs text-muted-foreground">Time to Goal</div>
                  </div>
                </div>

                {/* Unit Economics */}
                <div className="bg-background rounded-lg p-4">
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Calculator className="h-4 w-4" />
                    Unit Economics
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground text-xs">Blended Membership</div>
                      <div className="font-semibold">${currentResults.blendedMembershipPrice.toFixed(0)}/mo</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">First Year LTV</div>
                      <div className="font-semibold text-green-600">${currentResults.firstYearLTV.toFixed(0)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">Commission Cost</div>
                      <div className="font-semibold text-red-600">-${currentResults.commissionCost.toFixed(0)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">Net Rev/User</div>
                      <div className="font-semibold text-primary">${currentResults.netRevenuePerUser.toFixed(0)}</div>
                    </div>
                  </div>
                </div>

                {/* Feasibility Check */}
                <div className="flex items-start gap-3 p-4 rounded-lg bg-background border">
                  {currentResults.monthsToMilestone <= 60 ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <div className="font-semibold text-green-700">Achievable within 5 years</div>
                        <p className="text-sm text-muted-foreground">
                          At {currentScenario.monthlyNewUsers} new users/month with {currentResults.paidConversion.toFixed(0)}% paid conversion, 
                          you'll reach {MILESTONES[selectedMilestone].milestone} in approximately {currentResults.monthsToMilestone} months 
                          ({(currentResults.monthsToMilestone / 12).toFixed(1)} years).
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                      <div>
                        <div className="font-semibold text-amber-700">Requires accelerated growth</div>
                        <p className="text-sm text-muted-foreground">
                          Current trajectory reaches {MILESTONES[selectedMilestone].milestone} in {currentResults.monthsToMilestone} months. 
                          Consider increasing monthly signups to {currentResults.monthlyUsersNeeded} or improving conversion rates.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* All Milestones Comparison */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Milestone Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3">Milestone</th>
                      <th className="text-right py-2 px-3">Users Needed</th>
                      <th className="text-right py-2 px-3">Monthly Growth</th>
                      <th className="text-right py-2 px-3">Paid Members</th>
                      <th className="text-right py-2 px-3">MRR</th>
                      <th className="text-right py-2 px-3">Time (mo)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentMilestoneResults.map((result, index) => (
                      <tr 
                        key={result.milestone} 
                        className={`border-b hover:bg-muted/50 cursor-pointer ${
                          selectedMilestone === index ? "bg-muted" : ""
                        }`}
                        onClick={() => setSelectedMilestone(index)}
                      >
                        <td className={`py-2 px-3 font-semibold flex items-center gap-2 ${result.color}`}>
                          {result.icon}
                          {result.milestone}
                        </td>
                        <td className="text-right py-2 px-3 font-mono">{formatNumber(result.totalUsersNeeded)}</td>
                        <td className="text-right py-2 px-3 font-mono">{formatNumber(result.monthlyUsersNeeded)}/mo</td>
                        <td className="text-right py-2 px-3 font-mono">{formatNumber(result.paidMembersAtMilestone)}</td>
                        <td className="text-right py-2 px-3 font-mono">{formatCurrency(result.mrrAtMilestone)}</td>
                        <td className="text-right py-2 px-3">
                          <Badge variant={result.monthsToMilestone <= 60 ? "default" : "secondary"}>
                            {result.monthsToMilestone} mo
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Scenarios Tab */}
      {activeTab === "scenarios" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Saved Scenarios</CardTitle>
                <CardDescription>Save different assumption sets to compare later</CardDescription>
              </div>
              <Button onClick={() => { setActiveTab("calculator"); }} className="gap-2">
                <Plus className="h-4 w-4" />
                New Scenario
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {savedScenarios.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Save className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No saved scenarios yet</p>
                <p className="text-sm">Create and save scenarios from the Calculator tab</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {savedScenarios.map((scenario) => {
                  const results = calculateScenarioResults(scenario, MILESTONES[selectedMilestone].amount);
                  return (
                    <Card key={scenario.id} className="border-2" style={{ borderColor: scenario.color }}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: scenario.color }} />
                            <CardTitle className="text-base">{scenario.name}</CardTitle>
                          </div>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => loadScenario(scenario)} title="Load">
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteScenario(scenario.id)} title="Delete">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Saved {scenario.savedAt.toLocaleDateString()}
                        </p>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">Monthly Signups:</span>
                            <span className="font-semibold ml-1">{scenario.monthlyNewUsers}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Paid Conv:</span>
                            <span className="font-semibold ml-1">{results.paidConversion.toFixed(0)}%</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Churn:</span>
                            <span className="font-semibold ml-1">{scenario.monthlyChurn}%</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Net/User:</span>
                            <span className="font-semibold ml-1">${results.netRevenuePerUser.toFixed(0)}</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t">
                          <div className="flex justify-between text-sm">
                            <span>To {MILESTONES[selectedMilestone].milestone}:</span>
                            <Badge variant={results.monthsToMilestone <= 60 ? "default" : "secondary"}>
                              {results.monthsToMilestone} months
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Compare Tab */}
      {activeTab === "compare" && (
        <div className="space-y-6">
          {/* Scenario Selection */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Compare Scenarios</CardTitle>
                  <CardDescription>Select scenarios to compare side-by-side for {MILESTONES[selectedMilestone].milestone} milestone</CardDescription>
                </div>
                <div className="flex gap-2">
                  {MILESTONES.map((m, i) => (
                    <Button
                      key={m.milestone}
                      variant={selectedMilestone === i ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedMilestone(i)}
                    >
                      {m.milestone}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {savedScenarios.length < 2 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <GitCompare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Save at least 2 scenarios to compare</p>
                  <Button variant="outline" className="mt-4" onClick={() => setActiveTab("calculator")}>
                    Create Scenario
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {savedScenarios.map((scenario) => (
                    <Button
                      key={scenario.id}
                      variant={selectedForComparison.includes(scenario.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleScenarioForComparison(scenario.id)}
                      className="gap-2"
                      style={{
                        borderColor: scenario.color,
                        backgroundColor: selectedForComparison.includes(scenario.id) ? scenario.color : undefined,
                      }}
                    >
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedForComparison.includes(scenario.id) ? "white" : scenario.color }} />
                      {scenario.name}
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Comparison Results */}
          {selectedForComparison.length >= 2 && (
            <>
              {/* Comparison Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Side-by-Side Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3">Metric</th>
                          {comparisonData.map((s) => (
                            <th key={s.name} className="text-right py-2 px-3">
                              <div className="flex items-center justify-end gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                                {s.name}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="py-2 px-3 font-medium">Users Needed</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3 font-mono">
                              {formatNumber(s.totalUsersNeeded)}
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-3 font-medium">Monthly Growth Needed</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3 font-mono">
                              {formatNumber(s.monthlyUsersNeeded)}/mo
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-3 font-medium">Months to {MILESTONES[selectedMilestone].milestone}</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3">
                              <Badge variant={s.monthsToMilestone <= 60 ? "default" : "secondary"}>
                                {s.monthsToMilestone} mo
                              </Badge>
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-3 font-medium">Paid Conversion</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3 font-mono">
                              {s.paidConversion.toFixed(0)}%
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-3 font-medium">Net Revenue/User</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3 font-mono text-green-600">
                              ${s.netRevenuePerUser.toFixed(0)}
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-3 font-medium">MRR at Goal</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3 font-mono">
                              {formatCurrency(s.mrrAtMilestone)}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-medium">Paid Members at Goal</td>
                          {comparisonData.map((s) => (
                            <td key={s.name} className="text-right py-2 px-3 font-mono">
                              {formatNumber(s.paidMembersAtMilestone)}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Visual Comparison Chart */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Visual Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        {comparisonData.map((s, i) => (
                          <Bar 
                            key={s.name} 
                            dataKey={s.name} 
                            fill={s.color}
                            radius={[4, 4, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Winner Summary */}
              <Card className="border-green-200 bg-green-50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Trophy className="h-6 w-6 text-amber-500" />
                    <div>
                      <h4 className="font-semibold text-lg">Best Scenario for {MILESTONES[selectedMilestone].milestone}</h4>
                      {(() => {
                        const fastest = comparisonData.reduce((best, current) => 
                          current.monthsToMilestone < best.monthsToMilestone ? current : best
                        );
                        return (
                          <p className="text-muted-foreground">
                            <span className="font-semibold" style={{ color: fastest.color }}>{fastest.name}</span> reaches the goal fastest 
                            in <span className="font-semibold">{fastest.monthsToMilestone} months</span> ({(fastest.monthsToMilestone / 12).toFixed(1)} years) 
                            with {formatNumber(fastest.totalUsersNeeded)} total users needed.
                          </p>
                        );
                      })()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {/* Sensitivity Analysis Tab */}
      {activeTab === "sensitivity" && (
        <div className="space-y-6">
          {/* Milestone Selection for Sensitivity */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Sensitivity Analysis
                  </CardTitle>
                  <CardDescription>
                    See how changing each variable impacts time to {MILESTONES[selectedMilestone].milestone}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={exportToPDF} className="gap-2">
                    <Download className="h-4 w-4" />
                    Export PDF
                  </Button>
                  <div className="flex gap-1">
                    {MILESTONES.map((m, i) => (
                      <Button
                        key={m.milestone}
                        variant={selectedMilestone === i ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedMilestone(i)}
                      >
                        {m.milestone}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Locked Variables Summary */}
          {lockedVariables.size > 0 && (
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-amber-600" />
                    <span className="text-sm font-medium text-amber-800">
                      {lockedVariables.size} variable{lockedVariables.size > 1 ? 's' : ''} locked
                    </span>
                    <span className="text-xs text-amber-600">
                      (pinned at current values)
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={clearAllLocks} className="text-amber-700 hover:text-amber-900 gap-1">
                    <Unlock className="h-3 w-3" />
                    Unlock All
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Impact Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Variables Ranked by Impact</CardTitle>
                  <CardDescription>Click the lock icon to pin variables at current values</CardDescription>
                </div>
                <Badge variant="outline" className="gap-1">
                  <Activity className="h-3 w-3" />
                  {sensitivityData.filter(v => !v.isLocked).length} active
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sensitivityData.map((variable, index) => (
                  <div 
                    key={variable.key} 
                    className={`space-y-2 p-3 rounded-lg transition-all ${
                      variable.isLocked 
                        ? 'bg-muted/50 border border-dashed border-muted-foreground/30' 
                        : 'bg-background'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleLock(variable.key)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                            variable.isLocked
                              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
                          }`}
                          title={variable.isLocked ? 'Unlock variable' : 'Lock variable'}
                        >
                          {variable.isLocked ? (
                            <Lock className="h-4 w-4" />
                          ) : (
                            <span className="font-bold text-sm">{sensitivityData.filter(v => !v.isLocked).indexOf(variable) + 1 || '-'}</span>
                          )}
                        </button>
                        <div>
                          <div className={`font-medium ${variable.isLocked ? 'text-muted-foreground' : ''}`}>
                            {variable.label}
                            {variable.isLocked && (
                              <Badge variant="outline" className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200">
                                Locked
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Current: {variable.baseValue}{variable.unit} → {variable.currentMonths} months
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {variable.isLocked ? (
                          <div className="text-muted-foreground text-sm">
                            Pinned
                          </div>
                        ) : (
                          <>
                            <div className="font-semibold text-lg">
                              ±{variable.impact} months
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Range: {variable.minMonths} - {variable.maxMonths} mo
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    
                    {/* Mini chart - only show if not locked */}
                    {!variable.isLocked && (
                      <>
                        <div className="h-16 bg-muted/30 rounded-lg p-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={variable.dataPoints}>
                              <Line 
                                type="monotone" 
                                dataKey="months" 
                                stroke={index === 0 ? "#22c55e" : index === 1 ? "#3b82f6" : "#8b5cf6"} 
                                strokeWidth={2}
                                dot={false}
                              />
                              <XAxis dataKey="value" hide />
                              <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                              <Tooltip 
                                formatter={(value: number) => [`${value} months`, 'Time to Goal']}
                                labelFormatter={(value) => `${variable.label}: ${value}${variable.unit}`}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Range labels */}
                        <div className="flex justify-between text-xs text-muted-foreground px-1">
                          <span>{variable.min}{variable.unit}</span>
                          <span className="font-medium text-primary">{variable.baseValue}{variable.unit} (current)</span>
                          <span>{variable.max}{variable.unit}</span>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Insights */}
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <TrendingUp className="h-6 w-6 text-blue-600" />
                <div>
                  <h4 className="font-semibold text-lg text-blue-900">Key Insights</h4>
                  <ul className="mt-2 space-y-1 text-sm text-blue-800">
                    {sensitivityData.filter(v => !v.isLocked).length > 0 ? (
                      <>
                        <li>
                          • <strong>{sensitivityData.filter(v => !v.isLocked)[0]?.label}</strong> has the highest impact – adjusting it can save up to {sensitivityData.filter(v => !v.isLocked)[0]?.impact} months
                        </li>
                        <li>
                          • Current path reaches {MILESTONES[selectedMilestone].milestone} in <strong>{currentResults.monthsToMilestone} months</strong>
                        </li>
                        <li>
                          • Best case scenario: <strong>{Math.min(...sensitivityData.filter(v => !v.isLocked).map(s => s.minMonths))} months</strong> with optimized unlocked variables
                        </li>
                        <li>
                          • Focus on top {Math.min(3, sensitivityData.filter(v => !v.isLocked).length)} unlocked variables for maximum leverage
                        </li>
                        {lockedVariables.size > 0 && (
                          <li>
                            • <Lock className="h-3 w-3 inline mr-1" />
                            {lockedVariables.size} variable{lockedVariables.size > 1 ? 's' : ''} pinned – unlock to explore full sensitivity
                          </li>
                        )}
                      </>
                    ) : (
                      <li className="text-amber-700">
                        • All variables are locked. Unlock some to see sensitivity analysis.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
