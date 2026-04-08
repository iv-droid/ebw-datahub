import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { MembershipGate } from '@/components/membership/MembershipGate';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import MailboxMoneyCalculator from '@/components/calculator/MailboxMoneyCalculator';
import { 
  Wallet,
  Users,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Share2,
  Globe,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Hammer,
  Calculator,
  TrendingUp
} from 'lucide-react';

// Main Earn content component
function EarnContent() {
  const navigate = useNavigate();
  const [playbookExpanded, setPlaybookExpanded] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [connectingStripe, setConnectingStripe] = useState(false);

  const handleConnectStripe = async () => {
    setConnectingStripe(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-connect-onboard', {
        body: { action: 'onboard', returnUrl: `${window.location.origin}/earn?stripe_success=true` },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (err: any) {
      console.error('Stripe connect error:', err);
      toast.error(err.message || 'Failed to start Stripe Connect onboarding');
    } finally {
      setConnectingStripe(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)] relative overflow-y-auto">
      <UniversalNavbar />
      {/* Watercolor paint splash effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 top-0 w-[900px] h-[900px] bg-[hsl(173,60%,85%)]/50 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 right-0 w-[600px] h-[500px] bg-[hsl(45,70%,88%)]/50 rounded-full blur-[100px]" />
        <div className="absolute top-40 -left-40 w-[500px] h-[600px] bg-[hsl(24,70%,88%)]/40 rounded-full blur-[100px]" />
      </div>

      <InnerPageHeader title="EARN" subtitle="Your path to financial growth" icon={<TrendingUp className="w-4 h-4 text-primary" />} />

      <main className="relative z-10 container mx-auto px-6 py-8 max-w-4xl">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Maximize Your Earnings
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            The more active you are, the more you earn. Pay for exactly what you need as you grow.
          </p>
        </div>

        {/* Action Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 mb-8">
          {/* BANXX Card */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-[hsl(173,80%,45%)] group bg-white"
            onClick={() => navigate('/wallet')}
          >
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-[hsl(173,80%,45%)] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl font-montserrat font-bold text-gray-900">BANXX</CardTitle>
              <CardDescription className="text-gray-600">Your universal wallet & earnings hub</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(173,80%,45%)]" />
                  View your credit balance
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(173,80%,45%)]" />
                  Track referral commissions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(173,80%,45%)]" />
                  Watch earnings grow in real-time
                </li>
              </ul>
              <Button className="w-full mt-4 gap-2 bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)] text-white">
                <Wallet className="w-4 h-4" />
                Go to BANXX
              </Button>
            </CardContent>
          </Card>

          {/* ONE Board Card */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-[hsl(24,95%,53%)] group bg-white"
            onClick={() => navigate('/one-board')}
          >
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-[hsl(24,95%,53%)] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl font-montserrat font-bold text-gray-900">ONEBOARD</CardTitle>
              <CardDescription className="text-gray-600">Expert marketplace & services</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(24,95%,53%)]" />
                  List your services
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(24,95%,53%)]" />
                  Earn 80% on every sale
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(24,95%,53%)]" />
                  Get discovered by buyers
                </li>
              </ul>
              <Button className="w-full mt-4 gap-2 bg-[hsl(24,95%,53%)] hover:bg-[hsl(24,95%,48%)] text-white">
                <Users className="w-4 h-4" />
                Explore ONE Board
              </Button>
            </CardContent>
          </Card>

          {/* BUILD Card */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-[hsl(340,75%,55%)] group bg-white"
            onClick={() => navigate('/builder')}
          >
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-[hsl(340,75%,55%)] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Hammer className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl font-montserrat font-bold text-gray-900">BUILD</CardTitle>
              <CardDescription className="text-gray-600">Your expert profile & website</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(340,75%,55%)]" />
                  Complete your expert profile
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(340,75%,55%)]" />
                  Upgrade to a full website
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(340,75%,55%)]" />
                  Auto-integrated with EBW.ONE
                </li>
              </ul>
              <Button className="w-full mt-4 gap-2 bg-[hsl(340,75%,55%)] hover:bg-[hsl(340,75%,50%)] text-white">
                <Hammer className="w-4 h-4" />
                Go to Builder
              </Button>
            </CardContent>
          </Card>

          {/* Stripe Connect Card */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all border-2 border-transparent hover:border-gray-500 group bg-white"
            onClick={handleConnectStripe}
          >
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-gray-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl font-montserrat font-bold text-gray-900">CONNECT STRIPE</CardTitle>
              <CardDescription className="text-gray-600">Enable automatic payouts</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-gray-700" />
                  Get paid directly to your bank
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-gray-700" />
                  Automatic 80/20 split handling
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-gray-700" />
                  Required for marketplace sales
                </li>
              </ul>
              <Button 
                className="w-full mt-4 gap-2 bg-gray-700 hover:bg-gray-800 text-white"
                disabled={connectingStripe}
                onClick={(e) => { e.stopPropagation(); handleConnectStripe(); }}
              >
                <CreditCard className="w-4 h-4" />
                {connectingStripe ? 'Connecting...' : 'Connect Now'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Ambassador Calculator CTA */}
        <Card className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 mb-8">
          <CardContent className="py-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Calculate Your Mailbox Money</h3>
                  <p className="text-sm text-gray-600">See how much passive income you could earn from referrals</p>
                </div>
              </div>
              <Dialog open={calculatorOpen} onOpenChange={setCalculatorOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white">
                    <Calculator className="w-4 h-4" />
                    Calculate Earnings
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0">
                  <MailboxMoneyCalculator className="border-0 shadow-none" />
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Earning Playbook Card */}
        <Card className="border-2 border-gray-200">
          <CardHeader 
            className="cursor-pointer hover:bg-gray-50/50 transition-colors"
            onClick={() => setPlaybookExpanded(!playbookExpanded)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(173,80%,45%)] flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl">Earning Playbook</CardTitle>
                  <CardDescription>Your guide to maximizing earnings & growth</CardDescription>
                </div>
              </div>
              {playbookExpanded ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </div>
          </CardHeader>

          {playbookExpanded && (
            <CardContent className="pt-0">
              <div className="grid gap-6 md:grid-cols-2">
                {/* Quick Wins */}
                <div className="bg-[hsl(173,80%,45%)]/5 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[hsl(173,80%,45%)]" />
                    Quick Wins
                  </h3>
                  <ul className="space-y-3">
                    <PlaybookItem 
                      icon={Share2}
                      title="Invite Others"
                      description="Earn 10 credits per signup + 20% commission on their first year"
                      credits="+10"
                    />
                    <PlaybookItem 
                      icon={CreditCard}
                      title="Connect Stripe"
                      description="Set up your bank account to receive automatic payouts"
                      action="Required for payouts"
                    />
                    <PlaybookItem 
                      icon={CheckCircle2}
                      title="Complete Your Profile"
                      description="A complete profile gets more visibility and trust"
                      credits="+25"
                    />
                  </ul>
                </div>

                {/* Growth Actions */}
                <div className="bg-[hsl(24,95%,53%)]/5 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-[hsl(24,95%,53%)]" />
                    Growth Actions
                  </h3>
                  <ul className="space-y-3">
                    <PlaybookItem 
                      icon={Globe}
                      title="Build Your Website"
                      description="Create a full landing page that auto-integrates with EBW.ONE"
                      action="Upgrade available"
                    />
                    <PlaybookItem 
                      icon={Users}
                      title="List on ONE Board"
                      description="Offer your services and earn 80% on every sale"
                      action="Start earning"
                    />
                    <PlaybookItem 
                      icon={Wallet}
                      title="Track in BANXX"
                      description="Watch your earnings grow in real-time as clicks and referrals come in"
                      action="Live tracking"
                    />
                  </ul>
                </div>
              </div>

              {/* CTA for Stripe Setup */}
              <div className="mt-6 p-4 bg-gray-100 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-8 h-8 text-gray-700" />
                    <div>
                      <p className="font-semibold text-gray-900">Ready to get paid?</p>
                      <p className="text-sm text-gray-600">Connect Stripe to enable automatic payouts to your bank account</p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="gap-2 border-2 border-gray-400"
                    onClick={handleConnectStripe}
                    disabled={connectingStripe}
                  >
                    <CreditCard className="w-4 h-4" />
                    {connectingStripe ? 'Connecting...' : 'Connect Stripe'}
                  </Button>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      </main>
    </div>
  );
}

function PlaybookItem({ 
  icon: Icon, 
  title, 
  description, 
  credits,
  action 
}: { 
  icon: any; 
  title: string; 
  description: string; 
  credits?: string;
  action?: string;
}) {
  return (
    <li className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-100">
      <Icon className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium text-gray-900 text-sm">{title}</p>
          {credits && (
            <span className="text-xs font-semibold text-[hsl(173,80%,45%)]">{credits}</span>
          )}
          {action && (
            <span className="text-xs text-gray-500">{action}</span>
          )}
        </div>
        <p className="text-xs text-gray-600 mt-0.5">{description}</p>
      </div>
    </li>
  );
}

export default function Earn() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <MembershipGate
      featureName="Earn Dashboard"
      gateTitle="Unlock Your Earning Potential"
      gateDescription="Access BANXX, ONE Board, referral tools, and all earning features with a paid membership."
      showHeader={false}
    >
      <EarnContent />
    </MembershipGate>
  );
}
