import { CheckCircle2, Circle, Sparkles, User, Briefcase, DollarSign, Globe, Eye, Calendar, Tv, Truck, CreditCard, Info } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ChecklistCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  items: {
    id: string;
    label: string;
    description: string;
    isComplete?: boolean;
    requiresNote?: string;
  }[];
}

interface ProfileChecklistProps {
  completedItems?: string[];
  className?: string;
}

const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  {
    id: 'identity',
    label: 'Your Identity',
    icon: <User className="w-4 h-4" />,
    items: [
      { id: 'name', label: 'Your Name', description: 'How you want to be known' },
      { id: 'title', label: 'Professional Tagline', description: 'What you do in one line' },
      { id: 'bio', label: 'Your Description', description: 'Your story, background, and what makes you unique' },
      { id: 'location', label: 'Your Location', description: 'Where you\'re based (for scheduling & discovery)' },
    ],
  },
  {
    id: 'expertise',
    label: 'Your Expertise',
    icon: <Briefcase className="w-4 h-4" />,
    items: [
      { id: 'primary_role', label: 'Primary Role', description: 'Your main area of focus' },
      { id: 'expertise', label: 'Skills & Specialties', description: 'What you excel at' },
      { id: 'credentials', label: 'Credentials', description: 'Certifications and achievements' },
    ],
  },
  {
    id: 'pricing',
    label: 'Your Rates & Payments',
    icon: <DollarSign className="w-4 h-4" />,
    items: [
      { id: 'hourly_rate', label: 'Hourly Rate', description: 'Your consultation fee' },
      { id: 'packages', label: 'Service Packages', description: 'Bundled offerings (optional)' },
      { id: 'stripe_connect', label: 'Stripe Connect', description: 'Required to accept bookings', requiresNote: 'Required to list on ONEBOARD' },
      { id: 'payment_links', label: 'Payment Links', description: 'Quick checkout links for your services' },
    ],
  },
  {
    id: 'presence',
    label: 'Your Online Presence',
    icon: <Globe className="w-4 h-4" />,
    items: [
      { id: 'website_url', label: 'Website', description: 'Your online home' },
      { id: 'linkedin_url', label: 'LinkedIn', description: 'Professional network' },
      { id: 'video_intro_url', label: 'Video Intro', description: 'A personal touch (optional)' },
    ],
  },
  {
    id: 'scheduling',
    label: 'Scheduling & Availability',
    icon: <Calendar className="w-4 h-4" />,
    items: [
      { id: 'is_available', label: 'Availability Status', description: 'Are you currently taking clients?' },
      { id: 'calendar_enabled', label: 'Calendar Integration', description: 'Let buyers book time with you directly' },
      { id: 'session_durations', label: 'Session Lengths', description: 'Available booking durations (30, 60, 90 min)' },
    ],
  },
  {
    id: 'visibility',
    label: 'Marketplace & Visibility',
    icon: <Eye className="w-4 h-4" />,
    items: [
      { id: 'show_pricing', label: 'Show Rates Publicly', description: 'Display your pricing to visitors' },
      { id: 'listing_oneboard', label: 'List on ONEBOARD', description: 'Appear in our expert marketplace', requiresNote: 'Requires Stripe Connect' },
      { id: 'listing_supply_chain', label: 'Supply Chain Directory', description: 'Be discoverable by enterprise buyers' },
      { id: 'host_onetv', label: 'Host on ONETV', description: 'Host shows & content on our platform', requiresNote: 'Requires ONEBOARD listing' },
    ],
  },
];

export function ProfileChecklist({ completedItems = [], className }: ProfileChecklistProps) {
  const allItems = CHECKLIST_CATEGORIES.flatMap(cat => cat.items);
  const totalItems = allItems.length;
  const completedCount = completedItems.length;
  const progressPercent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <TooltipProvider>
      <div className={cn("space-y-4", className)}>
        {/* Header */}
        <div className="flex items-start gap-3 p-4 bg-gradient-to-br from-[hsl(174,42%,51%)]/10 to-[hsl(174,42%,51%)]/5 rounded-lg border border-[hsl(174,42%,51%)]/20">
          <div className="w-10 h-10 rounded-full bg-[hsl(174,42%,51%)]/20 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-[hsl(174,42%,51%)]" />
          </div>
          <div className="flex-1">
            <h3 className="font-display font-semibold text-gray-900 mb-1">
              Let's Maximize Your Profile
            </h3>
            <p className="text-sm text-muted-foreground">
              I'm using your assessment data to help create a compelling profile that gets results. Here's what we'll cover:
            </p>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="px-1">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Profile Completion</span>
            <span className="font-medium text-[hsl(174,42%,41%)]">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Categories */}
        <div className="space-y-3">
          {CHECKLIST_CATEGORIES.map((category) => {
            const categoryCompleted = category.items.filter(item => 
              completedItems.includes(item.id)
            ).length;
            const categoryTotal = category.items.length;
            const isAllComplete = categoryCompleted === categoryTotal;

            return (
              <div 
                key={category.id}
                className={cn(
                  "p-3 rounded-lg border transition-colors",
                  isAllComplete 
                    ? "bg-[hsl(174,42%,51%)]/5 border-[hsl(174,42%,51%)]/20" 
                    : "bg-muted/30 border-border"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn(
                    "p-1.5 rounded",
                    isAllComplete 
                      ? "bg-[hsl(174,42%,51%)]/20 text-[hsl(174,42%,41%)]" 
                      : "bg-muted text-muted-foreground"
                  )}>
                    {category.icon}
                  </div>
                  <span className="font-medium text-sm text-gray-900">{category.label}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {categoryCompleted}/{categoryTotal}
                  </span>
                </div>
                <div className="space-y-1">
                  {category.items.map((item) => {
                    const isComplete = completedItems.includes(item.id);
                    return (
                      <div 
                        key={item.id}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        {isComplete ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[hsl(174,42%,51%)] flex-shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
                        )}
                        <span className={cn(
                          "flex-1",
                          isComplete ? "text-gray-700" : "text-muted-foreground"
                        )}>
                          {item.label}
                        </span>
                        {item.requiresNote && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="w-3 h-3 text-amber-500 flex-shrink-0 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent side="left" className="text-xs max-w-[200px]">
                              {item.requiresNote}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Dependency Notes */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <CreditCard className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-amber-800">
              <p className="font-medium mb-1">Important Dependencies:</p>
              <ul className="space-y-0.5 text-amber-700">
                <li>• <strong>ONEBOARD listing</strong> requires Stripe Connect</li>
                <li>• <strong>ONETV hosting</strong> requires ONEBOARD listing</li>
                <li>• <strong>Calendar bookings</strong> require Stripe Connect</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Hint */}
        <div className="text-center py-2">
          <p className="text-xs text-muted-foreground">
            Start a conversation below and I'll guide you through each section
          </p>
        </div>
      </div>
    </TooltipProvider>
  );
}

// Export the categories for use in other components
export { CHECKLIST_CATEGORIES };
export type { ChecklistCategory };
