import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TrendingUp, DollarSign, Users, Calendar, Sparkles, Info, AlertCircle, ChevronDown, ChevronUp, Download, Target, Check } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { motion, useSpring, useTransform } from "framer-motion";
import { jsPDF } from "jspdf";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";


interface MailboxMoneyCalculatorProps {
  className?: string;
}

interface ProjectionsType {
  month12Earnings: number;
  month24Earnings: number;
  month36Earnings: number;
  year1Total: number;
  year2Total: number;
  year3Total: number;
  totalReferralsYear1: number;
  totalReferralsYear3: number;
}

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

const MailboxMoneyCalculator = ({ className }: MailboxMoneyCalculatorProps) => {
  const { user } = useAuth();
  const [referralsPerMonth, setReferralsPerMonth] = useState(5);
  const [avgMembershipPrice, setAvgMembershipPrice] = useState(49);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [goalsSaved, setGoalsSaved] = useState(false);

  // Constants
  const ASSESSMENT_PRICE = 197;
  const YEAR_1_RATE = 0.20;
  const ONGOING_RATE = 0.02;

  const { projections, monthlyData, chartData } = useMemo(() => {
    const months = 36;
    let monthlyEarnings: number[] = [];
    let cumulativeEarnings: number[] = [];
    let runningTotal = 0;
    
    const monthlyData: Array<{
      month: number;
      newReferrals: number;
      totalReferrals: number;
      blueprintCommission: number;
      membershipCommission: number;
      monthTotal: number;
      cumulative: number;
    }> = [];
    
    for (let month = 1; month <= months; month++) {
      let monthEarning = 0;
      let blueprintCommission = 0;
      let membershipCommission = 0;
      
      for (let cohortMonth = 1; cohortMonth <= month; cohortMonth++) {
        const referralsInCohort = referralsPerMonth;
        const monthsSinceJoin = month - cohortMonth + 1;
        const rate = monthsSinceJoin <= 12 ? YEAR_1_RATE : ONGOING_RATE;
        
        const membershipEarning = referralsInCohort * avgMembershipPrice * rate;
        membershipCommission += membershipEarning;
        monthEarning += membershipEarning;
        
        if (cohortMonth === month) {
          const bpCommission = referralsInCohort * ASSESSMENT_PRICE * YEAR_1_RATE;
          blueprintCommission += bpCommission;
          monthEarning += bpCommission;
        }
      }
      
      monthlyEarnings.push(monthEarning);
      runningTotal += monthEarning;
      cumulativeEarnings.push(runningTotal);
      
      monthlyData.push({
        month,
        newReferrals: referralsPerMonth,
        totalReferrals: referralsPerMonth * month,
        blueprintCommission,
        membershipCommission,
        monthTotal: monthEarning,
        cumulative: runningTotal
      });
    }

    const month12Earnings = monthlyEarnings[11] || 0;
    const month24Earnings = monthlyEarnings[23] || 0;
    const month36Earnings = monthlyEarnings[35] || 0;
    
    const year1Total = monthlyEarnings.slice(0, 12).reduce((a, b) => a + b, 0);
    const year2Total = monthlyEarnings.slice(12, 24).reduce((a, b) => a + b, 0);
    const year3Total = monthlyEarnings.slice(24, 36).reduce((a, b) => a + b, 0);

    const chartData = monthlyData.map(d => ({
      month: `M${d.month}`,
      monthly: Math.round(d.monthTotal),
      cumulative: Math.round(d.cumulative)
    }));

    return {
      projections: {
        month12Earnings,
        month24Earnings,
        month36Earnings,
        year1Total,
        year2Total,
        year3Total,
        totalReferralsYear1: referralsPerMonth * 12,
        totalReferralsYear3: referralsPerMonth * 36,
      },
      monthlyData,
      chartData
    };
  }, [referralsPerMonth, avgMembershipPrice, YEAR_1_RATE, ONGOING_RATE, ASSESSMENT_PRICE]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const saveGoalsToAccountability = async () => {
    if (!user) {
      toast.error("Please sign in to save your goals");
      return;
    }

    setSavingGoals(true);
    try {
      const { data: existing } = await supabase
        .from('accountability_preferences')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      const goalData = {
        referral_goals_monthly: referralsPerMonth,
        referral_goals_membership_price: avgMembershipPrice,
        referral_goals_updated_at: new Date().toISOString()
      };

      if (existing) {
        await supabase
          .from('accountability_preferences')
          .update(goalData)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('accountability_preferences')
          .insert({
            user_id: user.id,
            ...goalData
          });
      }

      setGoalsSaved(true);
      toast.success("Goals saved! They'll be included in your accountability emails.");
      setTimeout(() => setGoalsSaved(false), 3000);
    } catch (error) {
      console.error('Error saving goals:', error);
      toast.error("Failed to save goals. Please try again.");
    } finally {
      setSavingGoals(false);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    // Header
    doc.setFillColor(251, 191, 36); // Amber
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('My Mailbox Money Goals', pageWidth / 2, 22, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Created: ${today}`, pageWidth / 2, 32, { align: 'center' });
    
    // Quote section
    doc.setFillColor(255, 251, 235);
    doc.rect(15, 50, pageWidth - 30, 35, 'F');
    doc.setTextColor(146, 64, 14);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    const quote = "As you've learned in ONE University - We are huge believers in visualization with clear goals! Print this PDF and put it somewhere you can see it to grow your goals!";
    const splitQuote = doc.splitTextToSize(quote, pageWidth - 40);
    doc.text(splitQuote, pageWidth / 2, 62, { align: 'center' });
    
    // My Assumptions
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('My Assumptions', 20, 100);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Monthly Referrals: ${referralsPerMonth} people`, 25, 112);
    doc.text(`Avg Membership Price: $${avgMembershipPrice}/month`, 25, 122);
    doc.text(`ONE Blueprint Value: $${ASSESSMENT_PRICE} (included)`, 25, 132);
    doc.text(`Year 1 Commission: 20%`, 25, 142);
    doc.text(`Month 13+ Commission: 2% forever`, 25, 152);
    
    // Projected Earnings
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('My Projected Earnings', 20, 175);
    
    doc.setFillColor(34, 197, 94); // Green
    doc.rect(20, 182, pageWidth - 40, 55, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Monthly Passive Income:', 30, 195);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Month 12: ${formatCurrency(projections.month12Earnings)}`, 35, 207);
    doc.text(`Month 24: ${formatCurrency(projections.month24Earnings)}`, 35, 217);
    doc.text(`Month 36: ${formatCurrency(projections.month36Earnings)}`, 35, 227);
    
    // Cumulative totals
    doc.setFillColor(251, 191, 36);
    doc.rect(20, 245, pageWidth - 40, 45, 'F');
    
    doc.setTextColor(120, 53, 15);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Cumulative Earnings:', 30, 258);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Year 1 Total: ${formatCurrency(projections.year1Total)}`, 35, 270);
    doc.text(`Through Year 2: ${formatCurrency(projections.year1Total + projections.year2Total)}`, 35, 280);
    
    doc.setFont('helvetica', 'bold');
    doc.text(`Through Year 3: ${formatCurrency(projections.year1Total + projections.year2Total + projections.year3Total)}`, 110, 280);
    
    // Footer reminder
    doc.setTextColor(59, 130, 246);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Remember: This is JUST Mailbox Money!', pageWidth / 2, 305, { align: 'center' });
    doc.text('Does not include BANXX credits, ONE Board sales, hosting fees, or other revenue streams.', pageWidth / 2, 312, { align: 'center' });
    
    // Save PDF
    doc.save(`mailbox-money-goals-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success("PDF downloaded! Put it somewhere visible to manifest your goals! 🎯");
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-amber-200 rounded-lg p-2 shadow-lg text-xs">
          <p className="font-semibold text-gray-900">{label}</p>
          <p className="text-green-600">Monthly: {formatCurrency(payload[0]?.value || 0)}</p>
          <p className="text-amber-600">Cumulative: {formatCurrency(payload[1]?.value || 0)}</p>
        </div>
      );
    }
    return null;
  };


  return (
    <Card className={`bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 ${className}`}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Sparkles className="h-5 w-5 text-amber-500" />
          Mailbox Money Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Project your passive income from membership referrals
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Referrals per month slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-600" />
              Referrals per month
            </label>
            <Badge variant="secondary" className="bg-amber-100 text-amber-800">
              {referralsPerMonth} people
            </Badge>
          </div>
          <Slider
            value={[referralsPerMonth]}
            onValueChange={(value) => setReferralsPerMonth(value[0])}
            min={1}
            max={50}
            step={1}
            className="py-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1</span>
            <span>25</span>
            <span>50</span>
          </div>
        </div>

        {/* Average membership price */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              Avg. membership/mo
            </label>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              ${avgMembershipPrice}
            </Badge>
          </div>
          <Slider
            value={[avgMembershipPrice]}
            onValueChange={(value) => setAvgMembershipPrice(value[0])}
            min={19}
            max={299}
            step={10}
            className="py-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>$19</span>
            <span>$149</span>
            <span>$299</span>
          </div>
        </div>

        {/* Assumptions Summary */}
        <div className="bg-white/80 rounded-lg p-4 space-y-2 border border-amber-200">
          <h5 className="text-xs font-semibold text-amber-800 uppercase tracking-wide flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5" />
            Your Assumptions
          </h5>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Monthly referrals:</span>
              <span className="font-semibold">{referralsPerMonth}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avg membership:</span>
              <span className="font-semibold">${avgMembershipPrice}/mo</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Blueprint included:</span>
              <span className="font-semibold">${ASSESSMENT_PRICE}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Year 1 rate:</span>
              <span className="font-semibold text-amber-700">20%</span>
            </div>
            <div className="flex justify-between col-span-2">
              <span className="text-muted-foreground">Month 13+ rate:</span>
              <span className="font-semibold text-amber-700">2% forever</span>
            </div>
          </div>
        </div>

        {/* Earnings Chart */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h5 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">
            36-Month Earnings Projection
          </h5>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 9 }} 
                  tickLine={false}
                  axisLine={false}
                  interval={5}
                />
                <YAxis 
                  tick={{ fontSize: 9 }} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`}
                  width={35}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="monthly" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  fill="url(#colorMonthly)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="cumulative" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  fill="url(#colorCumulative)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-green-500 rounded"></div>
              <span className="text-muted-foreground">Monthly</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-amber-500 rounded"></div>
              <span className="text-muted-foreground">Cumulative</span>
            </div>
          </div>
        </div>

        {/* Projections with Animated Numbers */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-600" />
            Your Projected Earnings
          </h4>
          
          <div className="grid gap-2">
            <div className="bg-white rounded-lg p-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Month 12 (monthly)</span>
              </div>
              <span className="font-bold text-green-700">
                <AnimatedNumber value={projections.month12Earnings} prefix="$" />
              </span>
            </div>
            
            <div className="bg-white rounded-lg p-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Month 24 (monthly)</span>
              </div>
              <span className="font-bold text-green-700">
                <AnimatedNumber value={projections.month24Earnings} prefix="$" />
              </span>
            </div>
            
            <div className="bg-white rounded-lg p-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Month 36 (monthly)</span>
              </div>
              <span className="font-bold text-green-700">
                <AnimatedNumber value={projections.month36Earnings} prefix="$" />
              </span>
            </div>
          </div>

          {/* Annual totals with animation */}
          <div className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg p-4 space-y-2">
            <h5 className="text-xs font-semibold text-amber-800 uppercase tracking-wide">
              Cumulative Earnings
            </h5>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-lg font-bold text-amber-900">
                  <AnimatedNumber value={projections.year1Total} prefix="$" />
                </div>
                <div className="text-xs text-amber-700">Year 1</div>
              </div>
              <div>
                <div className="text-lg font-bold text-amber-900">
                  <AnimatedNumber value={projections.year1Total + projections.year2Total} prefix="$" />
                </div>
                <div className="text-xs text-amber-700">Through Year 2</div>
              </div>
              <div>
                <div className="text-lg font-bold text-green-700">
                  <AnimatedNumber value={projections.year1Total + projections.year2Total + projections.year3Total} prefix="$" />
                </div>
                <div className="text-xs text-green-600 font-semibold">Through Year 3</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button 
              onClick={generatePDF}
              variant="outline" 
              className="flex-1 gap-2 border-amber-300 hover:bg-amber-50"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
            <Button 
              onClick={saveGoalsToAccountability}
              disabled={savingGoals || !user}
              className={`flex-1 gap-2 ${goalsSaved ? 'bg-green-500 hover:bg-green-600' : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'}`}
            >
              {goalsSaved ? (
                <>
                  <Check className="h-4 w-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Target className="h-4 w-4" />
                  {savingGoals ? 'Saving...' : 'Save My Goals'}
                </>
              )}
            </Button>
          </div>

          {/* PDF Motivation */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs">
            <p className="text-amber-800">
              <span className="font-semibold">📍 Visualization tip:</span> As you've learned in ONE University — we're huge believers in visualization with clear goals! Download your PDF and put it somewhere you can see it daily to manifest your success!
            </p>
          </div>

          {/* Expandable Breakdown */}
          <Collapsible open={showBreakdown} onOpenChange={setShowBreakdown}>
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between bg-white rounded-lg p-3 border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
                <span className="text-sm font-medium text-gray-700">Show Calculation Breakdown</span>
                {showBreakdown ? (
                  <ChevronUp className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                )}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="max-h-48 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-2 py-1.5 text-left font-semibold text-gray-600">Month</th>
                        <th className="px-2 py-1.5 text-right font-semibold text-gray-600">Referrals</th>
                        <th className="px-2 py-1.5 text-right font-semibold text-gray-600">Blueprint</th>
                        <th className="px-2 py-1.5 text-right font-semibold text-gray-600">Membership</th>
                        <th className="px-2 py-1.5 text-right font-semibold text-gray-600">Total</th>
                        <th className="px-2 py-1.5 text-right font-semibold text-amber-700">Cumulative</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {monthlyData.map((row) => (
                        <tr key={row.month} className={row.month === 12 || row.month === 24 || row.month === 36 ? "bg-amber-50" : ""}>
                          <td className="px-2 py-1.5 font-medium">
                            {row.month}
                            {row.month === 13 && <span className="text-orange-500 ml-1">*</span>}
                          </td>
                          <td className="px-2 py-1.5 text-right text-gray-600">{row.totalReferrals}</td>
                          <td className="px-2 py-1.5 text-right text-green-600">{formatCurrency(row.blueprintCommission)}</td>
                          <td className="px-2 py-1.5 text-right text-blue-600">{formatCurrency(row.membershipCommission)}</td>
                          <td className="px-2 py-1.5 text-right font-medium">{formatCurrency(row.monthTotal)}</td>
                          <td className="px-2 py-1.5 text-right font-bold text-amber-700">{formatCurrency(row.cumulative)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-2 py-1.5 bg-gray-50 text-xs text-gray-500 border-t">
                  <span className="text-orange-500">*</span> Month 13: First cohort drops to 2% commission rate
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Disclaimer */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs space-y-1.5">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-blue-800">This is JUST Mailbox Money!</p>
                <p className="text-blue-700">
                  Does not include BANXX credits, ONE Board sales, hosting fees, sponsored memberships, or other revenue streams. Your total earning potential is much higher!
                </p>
              </div>
            </div>
          </div>

          {/* Referral count */}
          <div className="text-center text-xs text-muted-foreground">
            Based on {projections.totalReferralsYear3} total referrals over 3 years
            <br />
            <span className="text-amber-700 font-medium">
              All permanently assigned to you!
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MailboxMoneyCalculator;
