import { 
  Sparkles, 
  CheckCircle2, 
  Clock,
  LayoutDashboard,
  Target,
  FileText,
  Calculator,
  Wallet,
  Search,
  Bot,
  CreditCard,
  Share2,
  Users,
  Video,
  UserCircle,
  GraduationCap
} from "lucide-react";

const liveFeatures = [
  { icon: LayoutDashboard, title: "ONE Dashboard", description: "Personalized home base with Profile Health checklist" },
  { icon: Target, title: "V1 Matching System", description: "See opportunities curated for where you are and where you want to go", highlight: true },
  { icon: FileText, title: "FULL Assessment + ONE Blueprint", description: "Complete assessment to unlock your personalized roadmap", highlight: true },
  { icon: Calculator, title: "Financial Dashboard & Earnings Calculators", description: "Track your income, projections, and earnings potential", highlight: true },
  { icon: Wallet, title: "BANXX Wallet", description: "Credits, cash balance, transactions, and earnings tracking" },
  { icon: Search, title: "Investor Discovery", description: "VC, Angel, Corporate Venture, Social Tech, Edutech, Fintech, Healthcare" },
  { icon: Bot, title: "Your Dream Team of Agents", description: "Alexandra (Profile), Amber (Finance), Mentor IV (Coaching)" },
  { icon: CreditCard, title: "Stripe Connect Payments", description: "Automated payout setup for earning through referrals" },
  { icon: Share2, title: "Referral System", description: "Invite tracking, commission structure, mailbox money" },
  { icon: Users, title: "ONE Board Request", description: "Apply to be featured in expert directory" },
  { icon: Video, title: "ONE TV Request", description: "Apply to appear in video features" },
  { icon: UserCircle, title: "Profile Builder", description: "Create and manage your expert profile" },
  { icon: GraduationCap, title: "ONE University", description: "A BRIDGE 7-Step Framework. Levels #1-2 open. #3-7 open in 2026.", highlight: true },
];

const comingSoonFeatures = [
  { title: "Full Investor Suite", timeline: "Coming next" },
  { title: "Philanthropist & Donor Discovery", timeline: "February 2026" },
  { title: "Grants Discovery", timeline: "February 2026" },
  { title: "Government Contract Discovery", timeline: "February 2026" },
  { title: "Wise Global Payments", timeline: "Coming next" },
  { title: "Landing Page Builder", timeline: "Coming next" },
  { title: "Campaign Tools", timeline: "Coming next" },
  { title: "Website Integration", timeline: "Coming next" },
  { title: "Affiliate API Connection", timeline: "Coming next" },
  { title: "More Agents that report to the Dream Team", timeline: "In development" },
  { title: "Ambassador Program", timeline: "Building network" },
  { title: "Chapter Leadership", timeline: "Coming next" },
];

const LandingRoadmap = () => {
  return (
    <section className="py-24 bg-card-teal">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 border border-white/30">
            <Sparkles className="w-4 h-4 text-white" />
            <span className="text-sm font-medium text-white">Your Growth Roadmap</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Create Value and Grow Your Impact, Legacy & Wealth
          </h2>
          <p className="text-white/90 max-w-2xl mx-auto">
            Track what's available now and what's coming next in your journey to success.
          </p>
        </div>

        {/* Live Now Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <span className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
            <Sparkles className="w-5 h-5 text-white" />
            <h3 className="text-xl font-semibold text-white">Live Right Now</h3>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveFeatures.map((item) => (
              <div
                key={item.title}
                className={`rounded-xl p-5 border transition-all duration-300 ${
                  item.highlight 
                    ? 'bg-white/20 border-white/40 hover:bg-white/25' 
                    : 'bg-white/10 border-white/20 hover:bg-white/15'
                }`}
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className={`w-5 h-5 mt-0.5 flex-shrink-0 ${item.highlight ? 'text-white' : 'text-white/70'}`} />
                  <div>
                    <h4 className={`font-semibold mb-1 ${item.highlight ? 'text-white' : 'text-white'}`}>
                      {item.title}
                    </h4>
                    <p className="text-sm text-white/80">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coming Soon Section */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <span className="w-3 h-3 rounded-full bg-white/40" />
            <Clock className="w-5 h-5 text-white/60" />
            <h3 className="text-xl font-semibold text-white/80">Coming Soon</h3>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {comingSoonFeatures.map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between gap-3 rounded-lg p-4 bg-white/5 border border-white/10"
              >
                <span className="text-white/80">{item.title}</span>
                <span className="text-xs text-white/50 whitespace-nowrap">
                  {item.timeline}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingRoadmap;