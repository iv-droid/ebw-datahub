import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  Lock
} from 'lucide-react';

export default function EarnPreview() {
  const navigate = useNavigate();
  const [playbookExpanded, setPlaybookExpanded] = useState(false);

  return (
    <div className="min-h-screen bg-[hsl(30,20%,98%)] relative overflow-y-auto">
      {/* Watercolor paint splash effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 top-0 w-[900px] h-[900px] bg-[hsl(173,60%,85%)]/50 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 right-0 w-[600px] h-[500px] bg-[hsl(45,70%,88%)]/50 rounded-full blur-[100px]" />
        <div className="absolute top-40 -left-40 w-[500px] h-[600px] bg-[hsl(24,70%,88%)]/40 rounded-full blur-[100px]" />
      </div>

      <UniversalNavbar />
      <div className="h-16" />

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
          <Card className="relative overflow-hidden group bg-white border-2 border-transparent">
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-[hsl(173,80%,45%)] flex items-center justify-center mb-2">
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
              <Button className="w-full mt-4 gap-2 bg-[hsl(173,80%,45%)] hover:bg-[hsl(173,80%,40%)] text-white pointer-events-none">
                <Wallet className="w-4 h-4" />
                Go to BANXX
              </Button>
            </CardContent>
            {/* Blur overlay */}
            <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
              <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                <Lock className="w-4 h-4" />
                Unlock with Membership
              </div>
            </div>
          </Card>

          {/* ONE Board Card */}
          <Card className="relative overflow-hidden group bg-white border-2 border-transparent">
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-[hsl(24,95%,53%)] flex items-center justify-center mb-2">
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
              <Button className="w-full mt-4 gap-2 bg-[hsl(24,95%,53%)] hover:bg-[hsl(24,95%,48%)] text-white pointer-events-none">
                <Users className="w-4 h-4" />
                Explore ONE Board
              </Button>
            </CardContent>
            {/* Blur overlay */}
            <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
              <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                <Lock className="w-4 h-4" />
                Unlock with Membership
              </div>
            </div>
          </Card>

          {/* BUILD Card */}
          <Card className="relative overflow-hidden group bg-white border-2 border-transparent">
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-[hsl(340,75%,55%)] flex items-center justify-center mb-2">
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
              <Button className="w-full mt-4 gap-2 bg-[hsl(340,75%,55%)] hover:bg-[hsl(340,75%,50%)] text-white pointer-events-none">
                <Hammer className="w-4 h-4" />
                Go to Builder
              </Button>
            </CardContent>
            {/* Blur overlay */}
            <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
              <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                <Lock className="w-4 h-4" />
                Unlock with Membership
              </div>
            </div>
          </Card>

          {/* Stripe Connect Card */}
          <Card className="relative overflow-hidden group bg-white border-2 border-transparent">
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-gray-700 flex items-center justify-center mb-2">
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
              <Button className="w-full mt-4 gap-2 bg-gray-700 hover:bg-gray-800 text-white pointer-events-none">
                <CreditCard className="w-4 h-4" />
                Connect Now
              </Button>
            </CardContent>
            {/* Blur overlay */}
            <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
              <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                <Lock className="w-4 h-4" />
                Unlock with Membership
              </div>
            </div>
          </Card>
        </div>

        {/* Ambassador Calculator CTA */}
        <Card className="relative overflow-hidden group border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 mb-8">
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
              <Button className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white pointer-events-none">
                <Calculator className="w-4 h-4" />
                Calculate Earnings
              </Button>
            </div>
          </CardContent>
          {/* Blur overlay */}
          <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
            <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
              <Lock className="w-4 h-4" />
              Unlock with Membership
            </div>
          </div>
        </Card>

        {/* Earning Playbook Card */}
        <Card className="relative overflow-hidden group border-2 border-gray-200">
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
                  <Button variant="outline" className="gap-2 border-2 border-gray-400 pointer-events-none">
                    <CreditCard className="w-4 h-4" />
                    Connect Stripe
                  </Button>
                </div>
              </div>
            </CardContent>
          )}
          
          {/* Blur overlay */}
          <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
            <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
              <Lock className="w-4 h-4" />
              Unlock with Membership
            </div>
          </div>
        </Card>

        {/* CTA Banner */}
        <div className="mt-8 text-center">
          <Button 
            size="lg"
            onClick={() => navigate('/pricing')}
            className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-8"
          >
            <Lock className="w-5 h-5" />
            Unlock All Features with Membership
          </Button>
        </div>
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
