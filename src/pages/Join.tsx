import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { 
  Lock, 
  Heart, 
  Users, 
  Tv, 
  HandHeart, 
  Copy, 
  Check,
  Sparkles,
  DollarSign,
  Gift,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const PASSCODE = 'ONEAMBASSADOR';

interface RoleInterest {
  ambassador: boolean;
  chapterLeader: boolean;
  oneTvHost: boolean;
  welcomingCommittee: boolean;
}

export default function Join() {
  const [passcode, setPasscode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showReferralCode, setShowReferralCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [roleInterest, setRoleInterest] = useState<RoleInterest>({
    ambassador: true,
    chapterLeader: false,
    oneTvHost: false,
    welcomingCommittee: false,
  });
  const { user } = useAuth();
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();

  // Check localStorage for previous unlock
  useEffect(() => {
    const unlocked = localStorage.getItem('join_unlocked');
    if (unlocked === 'true') {
      setIsUnlocked(true);
    }
  }, []);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Redirect logged-in users directly to wallet
  useEffect(() => {
    if (user) {
      navigate('/wallet');
    }
  }, [user, navigate]);

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.toUpperCase() === PASSCODE) {
      setIsUnlocked(true);
      localStorage.setItem('join_unlocked', 'true');
      toast.success('Welcome to The ONE Network!');
    } else {
      toast.error('Invalid passcode. Please try again.');
    }
  };

  const handleGetReferralCode = () => {
    if (!user) {
      // Redirect to auth with return URL
      navigate('/auth?redirect=/join');
    } else {
      setShowReferralCode(true);
    }
  };

  const referralCode = user?.id?.slice(0, 8).toUpperCase() || '';
  const referralLink = `https://one.ebwnetworks.com?ref=${referralCode}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      toast.success('Referral link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  // Passcode gate screen
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background flex items-center justify-center p-4">
      <UniversalNavbar />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <Card className="w-full max-w-md relative z-10 border-primary/20 bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto p-4 rounded-full bg-primary/10 w-fit">
              <Heart className="w-10 h-10 text-primary" />
            </div>
            <CardTitle className="font-display text-2xl">
              Internal Invitation
            </CardTitle>
            <p className="text-lg font-semibold gradient-text">
              The ONE Network Founders 50
            </p>
            <p className="text-muted-foreground text-sm">
              You've been personally invited to be among the first 50 founding members of something special.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasscodeSubmit} className="space-y-6">
              <div className="space-y-2">
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter your passcode"
                    className="pl-10 bg-secondary/50 text-center text-lg tracking-widest"
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Enter the passcode shared with you
                </p>
              </div>
              <Button type="submit" variant="glow" size="lg" className="w-full">
                Enter <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main content after passcode
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={handleBack}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-6">
            <Sparkles className="w-4 h-4" />
            Founders 50 — Exclusive Invitation
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Welcome, <span className="gradient-text">Founding Member</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            You're among the first 50 leaders invited to shape The ONE Network. Here's what that means for you.
          </p>
          {!user && (
            <p className="mt-4 text-sm text-muted-foreground">
              Already have an account?{' '}
              <button 
                onClick={() => navigate('/auth?redirect=/join')}
                className="text-primary hover:underline font-medium"
              >
                Log in here
              </button>
            </p>
          )}
        </div>

        {/* Compensation Structure */}
        <div className="space-y-6 mb-12">
          {/* Ambassador Card */}
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="font-display text-xl">1. Ambassadors (Mission Advocates)</CardTitle>
                  <p className="text-sm text-muted-foreground">Not all Ambassadors are Chapter Leaders</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <Gift className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Your own unique referral code</p>
                    <p className="text-sm text-muted-foreground">Fully automated tracking</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <DollarSign className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">20% commission on memberships</p>
                    <p className="text-sm text-muted-foreground">For people you invite (first 12 months)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <DollarSign className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">2% ongoing "mailbox money"</p>
                    <p className="text-sm text-muted-foreground">On anyone your invitees bring in</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground italic border-l-2 border-primary/30 pl-3">
                Once someone joins, credit always stays with the original inviter. Early invitations matter!
              </p>
            </CardContent>
          </Card>

          {/* Chapter Leaders Card */}
          <Card className="border-accent/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-accent/10">
                  <Users className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <CardTitle className="font-display text-xl">2. Chapter Leaders</CardTitle>
                  <p className="text-sm text-muted-foreground">All Chapter Leaders are Ambassadors</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">Host virtual or in-person gatherings for the community.</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-secondary/50">
                  <p className="font-medium mb-2">Base Attendance Fees</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• $20 non-member</li>
                    <li>• $12 member</li>
                    <li className="text-xs">(pricing may vary by country)</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50">
                  <p className="font-medium mb-2">Revenue Split</p>
                  <p className="text-2xl font-bold text-primary">50/50</p>
                  <p className="text-sm text-muted-foreground">Same for virtual & in-person</p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="font-medium text-primary mb-2">✨ Entrepreneurial Upside</p>
                <p className="text-sm text-muted-foreground">
                  Create elevated experiences (dinner, wine & cheese, special venue) — charge cost + your value. 
                  <span className="font-semibold text-foreground"> EBW takes ZERO. 100% yours.</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* ONE TV Hosts Card */}
          <Card className="border-purple-500/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-500/10">
                  <Tv className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <CardTitle className="font-display text-xl">3. ONE TV Hosts</CardTitle>
                  <p className="text-sm text-muted-foreground">Grow your awareness and business</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Host regular sessions, share your expertise, and deliver value to the community. 
                Attendees can do business with you through the ONE Board.
              </p>
              
              <div className="grid gap-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-sm">Partner and leverage EBW's growing reach</p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-sm">EBW becomes one of your sales channels</p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-sm">Built-in marketing, credibility, and audience access</p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
                <p className="text-sm text-muted-foreground">
                  When a customer hires or buys from you through ONE Board: 
                  <span className="font-semibold text-foreground"> EBW earns 20%</span> as the platform that brought the customer. 
                  Our fees cover costs and customer support to grow your business.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Welcoming Committee Card */}
          <Card className="border-yellow-500/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-yellow-500/10">
                  <HandHeart className="w-6 h-6 text-yellow-500" />
                </div>
                <div>
                  <CardTitle className="font-display text-xl">4. Welcoming Committee</CardTitle>
                  <p className="text-sm text-muted-foreground">Give back to the community</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Greet new members and help them feel at home in the network.
              </p>
              
              <div className="grid gap-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <Heart className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                  <p className="text-sm">Increase your visibility in the community</p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                  <Gift className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                  <p className="text-sm">Earn points that convert to membership credits</p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground italic">
                Each welcome session earns points toward your monthly subscription. Clean, simple, sustainable.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Final Notes */}
        <Card className="border-primary/20 bg-card/80 backdrop-blur-sm mb-12">
          <CardContent className="pt-6">
            <h3 className="font-display text-lg font-semibold mb-4">A Few Final Notes</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-1" />
                <span>You can stop at any time — no pressure</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-1" />
                <span>Ambassadors continue earning even if they pause inviting</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-1" />
                <span>Early builders are protected — once someone joins, credit stays with the original inviter</span>
              </li>
            </ul>
            <p className="mt-4 text-sm font-medium text-primary">
              This is deeply aligned with our GIVE → GET → GROW philosophy. 💛
            </p>
          </CardContent>
        </Card>

        {/* Role Selection & Get Referral Code */}
        <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="font-display text-2xl">Ready to Join?</CardTitle>
            <p className="text-muted-foreground">Select the roles you're interested in</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <label className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border border-border cursor-pointer hover:border-primary/50 transition-colors">
                <Checkbox 
                  checked={roleInterest.ambassador}
                  onCheckedChange={(checked) => setRoleInterest(prev => ({ ...prev, ambassador: checked as boolean }))}
                />
                <div>
                  <p className="font-medium">Ambassador</p>
                  <p className="text-xs text-muted-foreground">20% commissions on assessments, memberships & sponsorships</p>
                </div>
              </label>
              
              <label className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border border-border cursor-pointer hover:border-primary/50 transition-colors">
                <Checkbox 
                  checked={roleInterest.chapterLeader}
                  onCheckedChange={(checked) => setRoleInterest(prev => ({ ...prev, chapterLeader: checked as boolean }))}
                />
                <div>
                  <p className="font-medium">Chapter Leader</p>
                  <p className="text-xs text-muted-foreground">Host gatherings</p>
                </div>
              </label>
              
              <label className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border border-border cursor-pointer hover:border-primary/50 transition-colors">
                <Checkbox 
                  checked={roleInterest.oneTvHost}
                  onCheckedChange={(checked) => setRoleInterest(prev => ({ ...prev, oneTvHost: checked as boolean }))}
                />
                <div>
                  <p className="font-medium">ONE TV Host</p>
                  <p className="text-xs text-muted-foreground">Share expertise</p>
                </div>
              </label>
              
              <label className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border border-border cursor-pointer hover:border-primary/50 transition-colors">
                <Checkbox 
                  checked={roleInterest.welcomingCommittee}
                  onCheckedChange={(checked) => setRoleInterest(prev => ({ ...prev, welcomingCommittee: checked as boolean }))}
                />
                <div>
                  <p className="font-medium">Welcoming Committee</p>
                  <p className="text-xs text-muted-foreground">Greet new members</p>
                </div>
              </label>
            </div>

            {!showReferralCode ? (
              <Button onClick={handleGetReferralCode} variant="glow" size="lg" className="w-full">
                {user ? 'Get My Referral Code' : 'Sign Up & Get My Referral Code'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-center">
                  <p className="text-sm text-green-600 dark:text-green-400 mb-2">🎉 You're in! Here's your referral link:</p>
                  <div className="flex items-center gap-2">
                    <Input
                      value={referralLink}
                      readOnly
                      className="text-center font-mono text-sm blur-sm select-none"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      disabled
                      className="opacity-50 cursor-not-allowed"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Share this link and start earning! Early invitations are especially valuable. 💛
                </p>
                <Button 
                  onClick={() => navigate('/wallet')} 
                  variant="outline" 
                  className="w-full"
                >
                  View Your BANXX Wallet
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-muted-foreground">
          <p>Powered by <span className="font-semibold">EBW Networks</span> — We have your back. 💛</p>
        </div>
      </div>
    </div>
  );
}
