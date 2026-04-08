import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { 
  Wrench, 
  Wallet, 
  Users, 
  Calendar, 
  GraduationCap, 
  ShoppingBag, 
  Sparkles, 
  HelpCircle,
  Map,
  Heart,
  TrendingUp,
  Moon,
  Target,
  Tv,
  Rocket,
  User,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBuildMode } from '@/hooks/useBuildMode';
import { BRANDING } from '@/config/branding';

interface ActionCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
  onClick?: () => void;
  ctaLabel?: string;
}

const ActionCard = ({ icon: Icon, title, description, color, onClick, ctaLabel }: ActionCardProps) => (
  <button 
    onClick={onClick}
    className={`${color} rounded-xl p-5 text-left transition-all hover:scale-[1.02] hover:shadow-lg group`}
  >
    <div className="p-2.5 rounded-lg bg-white/20 w-fit mb-4">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="font-semibold text-lg text-white mb-1.5">{title}</h3>
    <p className="text-sm text-white/80 leading-relaxed">{description}</p>
    {ctaLabel && (
      <div className="mt-4 flex items-center gap-2">
        <span className="inline-block px-4 py-2 rounded-full bg-white text-sm font-medium text-card-navy">
          {ctaLabel}
        </span>
        <span className="text-white/80 text-sm">→</span>
      </div>
    )}
  </button>
);

interface DashboardActionCardsProps {
  userName?: string;
}

export const DashboardActionCards = ({ userName }: DashboardActionCardsProps) => {
  const navigate = useNavigate();
  const { enterBuildMode, overnightFinds, recommendations } = useBuildMode();
  const [showMore, setShowMore] = useState(false);
  
  const unreadFindsCount = overnightFinds.filter(f => f.status === 'new').length;
  const pendingRecommendationsCount = recommendations.length;

  return (
    <div className="space-y-6">
      {/* Primary Action Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Row 1: Primary Build Cards */}
        <ActionCard
          icon={Wrench}
          title="Let's create today!"
          description="Jump into your current projects and start creating something amazing."
          color="bg-card-orange"
          onClick={() => enterBuildMode('LETS_CREATE')}
        />
        <ActionCard
          icon={Wallet}
          title="Check my BANXX Account"
          description="View your balance, transactions, and financial insights at a glance."
          color="bg-card-navy"
          onClick={() => navigate('/wallet')}
        />

        {/* EARN Card */}
        <ActionCard
          icon={TrendingUp}
          title="Ready to EARN?"
          description="Explore all the ways to grow your income — referrals, marketplace sales, hosting, and more."
          color="bg-gradient-to-br from-[hsl(45,90%,50%)] to-[hsl(24,95%,53%)]"
          onClick={() => navigate('/earn')}
        />

        {/* Overnight Finds Card */}
        <ActionCard
          icon={Moon}
          title={BRANDING.titles.overnightFinds}
          description={unreadFindsCount > 0 
            ? `${unreadFindsCount} new ${unreadFindsCount === 1 ? 'find' : 'finds'} waiting for you!` 
            : BRANDING.messages.overnightFindsSubtitle}
          color="bg-gradient-to-br from-[hsl(250,60%,55%)] to-[hsl(280,55%,45%)]"
          onClick={() => enterBuildMode('OVERNIGHT_FINDS')}
          ctaLabel={unreadFindsCount > 0 ? `${unreadFindsCount} New` : undefined}
        />
        
        {/* Today's Recommendations Card */}
        <ActionCard
          icon={Target}
          title="Today's Recommendations"
          description={pendingRecommendationsCount > 0 
            ? `${pendingRecommendationsCount} priority ${pendingRecommendationsCount === 1 ? 'action' : 'actions'} for today.`
            : "The 2–3 moves that matter most today."}
          color="bg-gradient-to-br from-[hsl(15,85%,55%)] to-[hsl(350,75%,50%)]"
          onClick={() => enterBuildMode('RECOMMENDATIONS_TODAY')}
          ctaLabel={pendingRecommendationsCount > 0 ? `${pendingRecommendationsCount} Actions` : undefined}
        />

        {/* World Class Investor Network */}
        <ActionCard
          icon={Sparkles}
          title="World Class Investor Network"
          description="Access our curated network of VCs, angels, corporate venture, family offices, and impact investors."
          color="bg-gradient-to-br from-[hsl(220,70%,50%)] to-[hsl(280,60%,45%)]"
          onClick={() => navigate('/contracts-capital')}
        />

        {/* Matches */}
        <ActionCard
          icon={Users}
          title="See My Matches for Today"
          description="Connect with your matched mentors, collaborators, and opportunities."
          color="bg-card-teal"
          onClick={() => navigate('/network')}
        />
        
        {/* Schedule */}
        <ActionCard
          icon={Calendar}
          title="See What's on The Schedule"
          description="Review your meetings, deadlines, and important events for today."
          color="bg-card-pink"
        />

        {/* ONE University */}
        <ActionCard
          icon={GraduationCap}
          title="Ready to Learn?"
          description="Jump into ONE University — ABRIDGE: 7 Colleges to Making the Impossible, Possible."
          color="bg-gradient-to-br from-[hsl(30,90%,65%)] to-[hsl(25,85%,55%)]"
          onClick={() => navigate('/university')}
        />

        {/* ABRIDGE Journey */}
        <ActionCard
          icon={Map}
          title="Your ABRIDGE Journey"
          description="See where you are in the 7-step system — from Signal to Legacy. Track your progress and unlock what's next."
          color="bg-gradient-to-br from-[hsl(25,90%,55%)] to-[hsl(45,85%,50%)]"
          onClick={() => navigate('/journey')}
        />
        
        {/* Blueprint */}
        <ActionCard
          icon={Map}
          title="Access my ONE Blueprint & Blueprint Learning Tools"
          description="Access the tools you need (or refreshers as you go) and review your customized ONE Blueprint with your curated & personalized mindset, growth and 12-month business strategy & gameplan to reach your goals."
          color="bg-card-orange"
          onClick={() => navigate('/blueprint')}
        />
        
        {/* ONETV */}
        <ActionCard
          icon={Tv}
          title="Watch ONETV"
          description="Watch live programming, expert interviews, and on-demand content from the ONE Network community."
          color="bg-gradient-to-br from-[hsl(35,90%,55%)] to-[hsl(15,85%,50%)]"
          onClick={() => navigate('/onetv-schedule')}
        />
        
        {/* Host & List */}
        <ActionCard
          icon={ShoppingBag}
          title="Want to Host a Show and/or List on The ONEBoard?"
          description="For years, leaders around the globe have asked our Founder & CEO if she could 'make an introduction', 'promote what they are doing', leveraging her reach and network as a marketing and sales channel. Now, she has prioritized that request and opportunity with the creation of The ONEBoard. Click here to learn, schedule, list and more to grow your visibility, brand, marketing and sales!"
          color="bg-card-teal"
          onClick={() => navigate('/osn')}
        />

        {/* Accountability Partner Card */}
        <ActionCard
          icon={Heart}
          title="Yes Please! Yes to My Own EA, Accountability Partner & Mentor"
          description="Regardless of what level you are at — we all need reminders, accountability and just help sometimes. Choose to customize the type of reminder(s), nudges and check-ins you would like curated and personalized to you."
          color="bg-gradient-to-br from-[hsl(350,60%,55%)] to-[hsl(24,95%,53%)]"
          onClick={() => navigate('/accountability')}
        />
      </div>

      {/* More Section Toggle */}
      <button
        onClick={() => setShowMore(!showMore)}
        className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
      >
        <span className="font-medium">{showMore ? 'Show Less' : 'More Resources & Tools'}</span>
        {showMore ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>

      {/* Collapsible More Section */}
      {showMore && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-fade-in">
          {/* ONEBOARD Browse */}
          <ActionCard
            icon={ShoppingBag}
            title="Browse The ONEBoard"
            description="List your services, find experts, and grow your business in our trusted marketplace."
            color="bg-gradient-to-br from-[hsl(220,60%,55%)] to-[hsl(250,55%,50%)]"
            onClick={() => navigate('/one-board')}
          />
          
          {/* AI Agents Team */}
          <ActionCard
            icon={Users}
            title="Meet Your 24/7 AI Support Team"
            description="Your personal AI agents are standing by to help you grow, strategize, and succeed—anytime, anywhere."
            color="bg-gradient-to-br from-[hsl(270,60%,55%)] to-[hsl(300,55%,45%)]"
            onClick={() => navigate('/agents')}
          />
          
          {/* Projects in Development */}
          <ActionCard
            icon={Rocket}
            title="Projects in Development"
            description="Explore the exciting projects we're building for the community — see what's coming next."
            color="bg-gradient-to-br from-[hsl(160,60%,45%)] to-[hsl(180,55%,40%)]"
            onClick={() => navigate('/projects-in-development')}
          />
          
          {/* Meet the Team */}
          <ActionCard
            icon={User}
            title="Meet the Team Behind ONE"
            description="Get to know the visionaries behind the ONE Network and our mission to build the last frontier of the global economy."
            color="bg-gradient-to-br from-[hsl(340,60%,55%)] to-[hsl(320,55%,45%)]"
            onClick={() => navigate('/meet-our-founder')}
          />

          {/* Motivation Card */}
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-[hsl(173,80%,45%)]/10">
                <Sparkles className="w-6 h-6 text-[hsl(173,80%,45%)]" />
              </div>
              <div>
                <h4 className="font-semibold text-base mb-1 text-gray-900">Motivation for today</h4>
                <p className="text-sm italic text-gray-600 mb-2">
                  "You must do the thing you think you cannot do"
                </p>
                <p className="text-xs text-gray-500">— Eleanor Roosevelt</p>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Featured by <span className="font-medium text-gray-900">Cassie Omohundro</span>
                  </p>
                  <p className="text-xs text-gray-500">Founder of High Tide Collective</p>
                </div>
              </div>
            </div>
          </div>

          {/* Help Card */}
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-gray-100">
                <HelpCircle className="w-6 h-6 text-gray-500" />
              </div>
              <div>
                <h4 className="font-semibold text-base mb-1 text-gray-900">Something else?</h4>
                <p className="text-sm text-gray-600">
                  Looking for something specific? Let us know and we'll help you find it.
                </p>
              </div>
            </div>
          </div>

          {/* Full-width Share Card */}
          <button 
            onClick={() => navigate('/privacy-settings')}
            className="lg:col-span-2 bg-gradient-to-r from-[hsl(220,70%,50%)] to-[hsl(260,70%,55%)] rounded-xl p-5 text-left transition-all hover:scale-[1.01] hover:shadow-lg group"
          >
            <h3 className="font-semibold text-lg text-white mb-2">Be part of the cause shaping the final frontier of the global economy while remaining fully in control of your own personal data.</h3>
            <p className="text-sm text-white/80 leading-relaxed mb-3">
              We invite our Members, especially women— to join us in helping inspire, educate & collaborate with the world by sharing how we build, lead, and do business. That said, your safety always comes first (Please see our Security and Privacy Policies below and www.ebwnetworks.com for more information).
            </p>
            <span className="inline-block text-sm font-medium text-white underline underline-offset-2 group-hover:no-underline">
              Click here to learn more →
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
