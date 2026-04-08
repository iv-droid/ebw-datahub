import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  HelpCircle,
  Lock,
  ChevronRight,
  HandHeart,
  Infinity,
  Sparkles,
  User,
  Target,
  Rocket,
  GraduationCap
} from "lucide-react";
import { InnerPageHeader } from "@/components/layout/InnerPageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useHubProfile } from "@/hooks/useHubProfile";
import { useCredits } from "@/hooks/useCredits";
import { getBadgeLabel } from "@/lib/badgeUtils";
import mccombsSchool from "@/assets/mccombs-school.jpg";
import { MembershipGate } from "@/components/membership/MembershipGate";

// Badge asset base URL
const BADGE_ASSET_BASE = 'https://hub.ebw.one/badges';

interface College {
  id: string;
  number: number;
  name: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  color: string;
  badgeColor: string; // Badge color for this college level
  requiredLevel: number;
  totalLessons: number;
  completedLessons: number;
  isUnlocked: boolean;
  requiresMembership: boolean; // True for Colleges 3-7
}

// Map belt colors to numeric levels for unlocking logic
const beltLevelMap: Record<string, number> = {
  'white': 1,
  'yellow': 2,
  'orange': 3,
  'green': 4,
  'blue': 5,
  'teal': 5,
  'purple': 6,
  'brown': 7,
  'black': 8,
  'red': 9,
  'gold': 10,
};

const getBeltGradient = (belt: string): string => {
  const gradients: Record<string, string> = {
    white: 'from-gray-200 to-gray-100',
    yellow: 'from-yellow-400 to-yellow-300',
    orange: 'from-orange-500 to-orange-400',
    green: 'from-green-500 to-green-400',
    blue: 'from-teal-500 to-teal-400',
    teal: 'from-teal-500 to-teal-400',
    purple: 'from-purple-500 to-purple-400',
    brown: 'from-amber-700 to-amber-600',
    black: 'from-gray-900 to-gray-800',
    red: 'from-red-600 to-red-500',
    gold: 'from-yellow-500 to-amber-400',
  };
  return gradients[belt?.toLowerCase()] || gradients.white;
};

const UniversityPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { profile, loading: profileLoading } = useHubProfile();
  const { credits } = useCredits();

  // Get user name
  const userName = profile?.display_name?.split(' ')[0] 
    || user?.user_metadata?.full_name?.split(' ')[0] 
    || "Friend";

  // Get belt/badge from profile
  const beltColor = profile?.display_belt_color || profile?.belt_color || 'white';
  const badgeLevel = profile?.display_badge_level || profile?.badge_level || 'emerging';
  const userLevel = beltLevelMap[beltColor?.toLowerCase()] || 1;
  const badgeImageUrl = profile?.badge_image_url;

  const colleges: College[] = [
    {
      id: "ask",
      number: 1,
      name: "Showing Up and Saying Yes",
      subtitle: "Ask",
      description: "Making anything happen starts with the Ask. We make it easy: say yes to yourself, create your ONE Signal, and get started.",
      icon: HelpCircle,
      color: "from-blue-500 to-cyan-400",
      badgeColor: "white",
      requiredLevel: 1,
      totalLessons: 12,
      completedLessons: 0,
      isUnlocked: true,
      requiresMembership: false,
    },
    {
      id: "believe",
      number: 2,
      name: "Building The Foundation",
      subtitle: "Believe",
      description: "Ditch negative self-talk, solidify your beliefs, and leverage the EBW Mindset to build trust and accountability.",
      icon: Sparkles,
      color: "from-amber-500 to-yellow-400",
      badgeColor: "orange",
      requiredLevel: 1,
      totalLessons: 10,
      completedLessons: 0,
      isUnlocked: true,
      requiresMembership: false,
    },
    {
      id: "receive",
      number: 3,
      name: "Get Over 5 Figures a Month Doing What You Love",
      subtitle: "Receive",
      description: "Master abundance energy, learn the difference between yes and no, and recognize the boats and helicopters in your life.",
      icon: Target,
      color: "from-green-500 to-emerald-400",
      badgeColor: "yellow",
      requiredLevel: 2,
      totalLessons: 15,
      completedLessons: 0,
      isUnlocked: userLevel >= 2,
      requiresMembership: true,
    },
    {
      id: "iam",
      number: 4,
      name: "Owning Your Brand & Story",
      subtitle: "I AM",
      description: "Embrace your I AM-NESS, own your fullest worth, and discover that your mess is part of your message.",
      icon: User,
      color: "from-pink-500 to-rose-400",
      badgeColor: "green",
      requiredLevel: 3,
      totalLessons: 8,
      completedLessons: 0,
      isUnlocked: userLevel >= 3,
      requiresMembership: true,
    },
    {
      id: "do",
      number: 5,
      name: "The Deal Maker Mindset Masterclasses",
      subtitle: "Do",
      description: "Move from no to yes, find THE ONE to focus on, and develop the grit to make the impossible possible.",
      icon: Rocket,
      color: "from-orange-500 to-red-400",
      badgeColor: "teal",
      requiredLevel: 4,
      totalLessons: 14,
      completedLessons: 0,
      isUnlocked: userLevel >= 4,
      requiresMembership: true,
    },
    {
      id: "give",
      number: 6,
      name: "The Billion Dollar Funders Circle Accelerator (BDFC)",
      subtitle: "Give",
      description: "Overcome self-sabotage, let go, master the business case for women, and learn the art of getting by giving.",
      icon: HandHeart,
      color: "from-purple-500 to-violet-400",
      badgeColor: "purple",
      requiredLevel: 5,
      totalLessons: 11,
      completedLessons: 0,
      isUnlocked: userLevel >= 5,
      requiresMembership: true,
    },
    {
      id: "evermore",
      number: 7,
      name: "Financial Strategies and Structures to Manage and Grow Your Impact, Legacy and Wealth",
      subtitle: "Evermore",
      description: "Build perseverance, make tough decisions, pay it forward, and create your Group of Five.",
      icon: Infinity,
      color: "from-yellow-500 to-amber-300",
      badgeColor: "black",
      requiredLevel: 7,
      totalLessons: 20,
      completedLessons: 0,
      isUnlocked: userLevel >= 7,
      requiresMembership: true,
    },
  ];

  const handleCollegeClick = (college: College) => {
    if (college.isUnlocked) {
      navigate(`/university/${college.id}`);
    }
  };

  const totalProgress = colleges.reduce((acc, c) => acc + c.completedLessons, 0);
  const totalLessons = colleges.reduce((acc, c) => acc + c.totalLessons, 0);
  const overallProgress = Math.round((totalProgress / totalLessons) * 100);

  // Find the next locked college
  const nextLockedCollege = colleges.find(c => !c.isUnlocked);
  const unlockedCount = colleges.filter(c => c.isUnlocked).length;

  // Preview component for non-members
  const UniversityPreview = () => (
    <div className="min-h-screen bg-white">
      {/* Hero Header with McCombs Background */}
      <div className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${mccombsSchool})` }}
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
            ONE University
          </h1>
          <p className="text-xl md:text-2xl text-white/90 drop-shadow-md">
            A BRIDGE: 7 Colleges to Making the Impossible, Possible
          </p>
        </div>
      </div>
      <div className="bg-primary py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-white text-lg leading-relaxed">
            Access world-class education and mentorship designed for women entrepreneurs.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <MembershipGate 
      featureName="ONE University"
      previewContent={<UniversityPreview />}
    >
    <div className="min-h-screen bg-background">
      <InnerPageHeader title="ONE University" subtitle="ABRIDGE: 7 Colleges to Making the Impossible, Possible" icon={<GraduationCap className="w-4 h-4 text-primary" />} />
      
      {/* Hero Header with McCombs Background */}
      <div className="relative min-h-[40vh] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${mccombsSchool})` }}
        />
        {/* Dark Overlay for text readability */}
        <div className="absolute inset-0 bg-black/50" />

        {/* User Badge - Top Right */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
          {badgeImageUrl && (
            <img 
              src={badgeImageUrl} 
              alt="Badge" 
              className="h-12 w-12 rounded-full object-contain"
            />
          )}
          <div className="text-right">
            <p className="text-sm text-white/80">Your Level</p>
            <p className="font-semibold capitalize text-white">{beltColor} Belt</p>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
            ONE University
          </h1>
          <p className="text-xl md:text-2xl text-white/90 drop-shadow-md">
            A BRIDGE: 7 Colleges to Making the Impossible, Possible
          </p>
          
          {nextLockedCollege && (
            <div className="mt-6">
              <Badge variant="secondary" className="text-sm bg-white/20 text-white border border-white/30 backdrop-blur-sm">
                Next unlock: {nextLockedCollege.name} College at Level {nextLockedCollege.requiredLevel}
              </Badge>
            </div>
          )}
        </div>

        {/* Photo Credit - Bottom Left */}
        <p className="absolute bottom-3 left-4 text-xs text-white/60 z-10">
          University of Texas, McCombs School of Business
        </p>
      </div>

      {/* Orange Inspiration Banner */}
      <div className="bg-primary py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-white text-lg leading-relaxed">
            Inspired by her early mentors and investors—Dr. George Kozmetsky and Red McCombs—Ingrid Vanderveldt created ONE University to democratize access to the education, mentorship, and ecosystem that drive real growth and results, once available only through elite, in-person accelerators. ONE enables entrepreneurs—and the investors, corporations, and policymakers who seek to work with them—to start, grow, and scale from anywhere based on merit, not geography, background, or capital.
          </p>
        </div>
      </div>

      {/* Black Badge Banner */}
      <div className="bg-black py-6 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-6 flex-wrap">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 flex-shrink-0">
              <img 
                src="/badges/black.png" 
                alt="Black Badge"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-white text-2xl font-bold">
              Earn The Ultimate Access Badge.
            </p>
          </div>
          <Button 
            className="bg-white text-black hover:bg-gray-100 font-semibold px-6 py-3 text-base"
            onClick={() => navigate('/pricing')}
          >
            Start the Journey of a Lifetime for FREE today.
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Compelling Stats Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 shadow-sm">
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">Why ONE University?</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-2xl font-bold text-red-600">&lt;12%</p>
              <p className="text-xs text-gray-600">Women reach $100K ARR</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-2xl font-bold text-red-600">&lt;3%</p>
              <p className="text-xs text-gray-600">Reach $1M ARR</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-2xl font-bold text-red-600">&lt;2%</p>
              <p className="text-xs text-gray-600">Get venture funded</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-2xl font-bold text-red-600">~33%</p>
              <p className="text-xs text-gray-600">Women on boards</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-2xl font-bold text-red-600">&lt;0.003%</p>
              <p className="text-xs text-gray-600">Reach 8 figures</p>
            </div>
          </div>

          <p className="text-center text-gray-600 max-w-3xl mx-auto">
            Inside ONE University, we show you the exact steps to go and grow as fast as you are willing, ready, and able to go. 
            These are the exact steps our Founder used to build all her companies—whether it was a startup, a growing company, 
            or one that scaled to get investor financing and exit.
          </p>
          <p className="text-center font-medium mt-4 text-orange-600">
            Now YOU can learn the "ONE Secret"... A BRIDGE to Making the Impossible, Possible!
          </p>
        </div>

        {/* Progress Overview */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Your Journey</h3>
              <p className="text-sm text-gray-600">
                {totalProgress} of {totalLessons} lessons completed • {unlockedCount}/7 colleges unlocked
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-orange-600">{overallProgress}%</p>
              <p className="text-xs text-gray-500">Overall Progress</p>
            </div>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        {/* 7 Colleges - Stacked Layout */}
        <div className="space-y-6">
          {colleges.map((college) => {
            const Icon = college.icon;
            const progress = college.totalLessons > 0 
              ? Math.round((college.completedLessons / college.totalLessons) * 100) 
              : 0;

              return (
                <button
                  key={college.id}
                  onClick={() => handleCollegeClick(college)}
                  disabled={!college.isUnlocked}
                  className={`
                    group relative w-full rounded-2xl text-left overflow-hidden
                    transition-all duration-300 ease-out
                    ${college.isUnlocked 
                      ? 'bg-white hover:shadow-lg border border-gray-200 cursor-pointer shadow-sm' 
                      : 'bg-gray-50 border border-gray-200 cursor-not-allowed opacity-70'
                    }
                  `}
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Badge Image - Large, fills container */}
                    <div className="relative w-full md:w-48 h-48 md:h-auto flex-shrink-0 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-50">
                      <img 
                        src={`${BADGE_ASSET_BASE}/${college.badgeColor}.png`}
                        alt={`${college.badgeColor} badge`}
                        className={`w-full h-full object-cover scale-150 ${!college.isUnlocked ? 'grayscale' : ''}`}
                      />
                      {!college.isUnlocked && (
                        <div className="absolute inset-0 bg-gray-900/70 flex flex-col items-center justify-center text-center p-4">
                          <Lock className="h-10 w-10 text-white mb-2" />
                          <span className="text-white text-sm font-medium">
                            {college.requiresMembership ? 'Membership Required' : `Level ${college.requiredLevel} Required`}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">
                              College {college.number}: {college.name}
                            </h3>
                            {!college.isUnlocked && (
                              <Lock className="h-5 w-5 text-gray-400 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-sm font-medium text-gray-700 mb-2">{college.subtitle}</p>
                          <p className="text-sm text-gray-600">{college.description}</p>
                        </div>
                      </div>

                      {/* Progress & Status - Inside card content */}
                      {college.isUnlocked ? (
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-gray-500">
                              {college.completedLessons}/{college.totalLessons} lessons
                            </span>
                            <span className="font-medium text-gray-900">{progress}%</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full bg-gradient-to-r ${college.color} transition-all`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          {progress === 100 && (
                            <Badge variant="secondary" className="mt-3 bg-green-100 text-green-700 border-green-200">
                              Completed
                            </Badge>
                          )}
                          {progress > 0 && progress < 100 && (
                            <Badge variant="secondary" className="mt-3 bg-gray-100 text-gray-700 border-gray-200">
                              Continue
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <div className="mt-4">
                          <Badge variant="outline" className="text-gray-500 border-gray-300">
                            <Lock className="h-3 w-3 mr-1" />
                            {college.requiresMembership 
                              ? `Unlock with ${college.requiredLevel >= 5 ? 'BLACK' : college.requiredLevel >= 3 ? 'GOLD' : ''} Membership`
                              : `Requires Level ${college.requiredLevel}`
                            }
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Hover Arrow */}
                  {college.isUnlocked && (
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </button>
              );
          })}
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center text-sm text-gray-500 space-y-2">
          <p>Complete courses and earn your way to unlock advanced colleges.</p>
          <p>Your membership level and achievements determine access.</p>
        </div>
      </div>
    </div>
    </MembershipGate>
  );
};

export default UniversityPage;
