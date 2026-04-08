import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Moon, Target, Lightbulb, ArrowRight, CheckCircle2, MessageCircle, FolderOpen, User, HelpCircle, Sparkles, ArrowLeft, Gift, Mail, LogOut, Send, Wand2, TrendingUp, Users, Rocket, Zap, Heart, DollarSign, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useBuildMode, OvernightFind, DailyRecommendation, FindStatus, RecommendationStatus, BuildContext } from '@/hooks/useBuildMode';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { BRANDING } from '@/config/branding';
import { ClarityMode } from './ClarityMode';
import { CFOAgentChat } from './cfo-agent';
import { useOrchestrator } from '@/components/orchestrator/OrchestratorContext';

// Creative prompts that inspire action
const TYPING_PROMPTS = [
  { prefix: "Ask me to create", suffix: "a marketing campaign to increase my sales by end of month" },
  { prefix: "Ask me to create", suffix: "an updated set of projections for my business" },
  { prefix: "Ask me to create", suffix: "an agent that works on my behalf to find growth opportunities" },
  { prefix: "Ask me to create", suffix: "a pitch deck that gets investors excited" },
  { prefix: "Ask me to create", suffix: "a strategy to land 5 new clients this quarter" },
  { prefix: "Ask me to create", suffix: "a plan to double my revenue in 6 months" },
];

// V1 Tool Stack - ordered by emotional reality, not feature priority
// 1. Walk Me Through This (Clarity Mode) - PRIMARY
// 2. Help Me Make More Money
// 3. Find Me New Customers
// 4. Build My Pitch Deck
// 5. Plan My Finances
const QUICK_SUGGESTIONS = [
  { label: "Walk me through this", icon: Heart, color: "text-primary", context: 'CLARITY_GUIDANCE' as BuildContext, isPrimary: true },
  { label: "Help me make more money", icon: TrendingUp, color: "text-green-600", context: 'MONEY_SCENARIO' as BuildContext },
  { label: "Find me new customers", icon: Users, color: "text-blue-600", context: 'FIND_CUSTOMERS' as BuildContext },
  { label: "Build my pitch deck", icon: Rocket, color: "text-purple-600", context: 'PITCH_DECK' as BuildContext },
  { label: "Plan my finances", icon: Zap, color: "text-amber-600", context: 'PLAN_FINANCES' as BuildContext },
];

interface BuildModePanelProps {
  onOpenProfileBuilder?: () => void;
  onOpenGiftCardModal?: () => void;
  onSignOut?: () => void;
}

export function BuildModePanel({ onOpenProfileBuilder, onOpenGiftCardModal, onSignOut }: BuildModePanelProps) {
  const navigate = useNavigate();
  const {
    isActive,
    context,
    overnightFinds,
    recommendations,
    isLoadingFinds,
    isLoadingRecommendations,
    isSeeding,
    exitBuildMode,
    enterBuildMode,
    updateFindStatus,
    updateRecommendationStatus,
  } = useBuildMode();
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  // Orchestrator is available on /dashboard within AgentShell.
  // BuildModePanel can run in other contexts too, so we guard access.
  let sendToIV: ((message: string) => Promise<void>) | undefined;
  try {
    const orchestrator = useOrchestrator();
    sendToIV = orchestrator.sendMessage;
  } catch {
    // Orchestrator not available - we'll fallback to local UI only.
  }

  const [selectedBuildOption, setSelectedBuildOption] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [charIndex, setCharIndex] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'pause' | 'deleting'>('typing');

  // Get user's first name
  const userName = user?.user_metadata?.full_name?.split(' ')[0] || 'there';

  // Smooth typing animation for the chat placeholder
  useEffect(() => {
    if (context !== 'LETS_CREATE') return;

    const currentPrompt = TYPING_PROMPTS[promptIndex];
    const fullText = currentPrompt.suffix;
    
    const timeout = setTimeout(() => {
      if (phase === 'typing') {
        if (charIndex < fullText.length) {
          setDisplayText(fullText.slice(0, charIndex + 1));
          setCharIndex(charIndex + 1);
        } else {
          setPhase('pause');
        }
      } else if (phase === 'pause') {
        setTimeout(() => setPhase('deleting'), 2500);
      } else if (phase === 'deleting') {
        if (charIndex > 0) {
          setDisplayText(fullText.slice(0, charIndex - 1));
          setCharIndex(charIndex - 1);
        } else {
          setPhase('typing');
          setPromptIndex((promptIndex + 1) % TYPING_PROMPTS.length);
        }
      }
    }, phase === 'deleting' ? 25 : phase === 'pause' ? 2500 : 45);

    return () => clearTimeout(timeout);
  }, [charIndex, phase, promptIndex, context]);

  // Focus input when entering create mode
  useEffect(() => {
    if (context === 'LETS_CREATE' && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [context]);

  const handleSendMessage = async () => {
    const content = chatInput.trim();
    if (!content) return;

    setChatInput('');

    try {
      if (sendToIV) {
        await sendToIV(content);
        // Exit Build Mode so the user sees IV responding in the main shell.
        exitBuildMode();
        return;
      }

      // Fallback: keep the user in Create mode with their text preserved.
      console.log('[BuildMode] Orchestrator not available; keeping prompt local:', content);
      setChatInput(content);
      enterBuildMode('LETS_CREATE');
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch (error) {
      console.error('BuildMode send failed:', error);
      // Fallback: keep their message in the input so it isn't lost.
      setChatInput(content);
      enterBuildMode('LETS_CREATE');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const queuePromptInCreate = (prompt: string) => {
    enterBuildMode('LETS_CREATE');
    setChatInput(prompt);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const sendPresetToIV = async (prompt: string) => {
    try {
      if (sendToIV) {
        await sendToIV(prompt);
        exitBuildMode();
      } else {
        queuePromptInCreate(prompt);
      }
    } catch (error) {
      console.error('BuildMode preset send failed:', error);
      queuePromptInCreate(prompt);
    }
  };

  const handleQuickSuggestion = (suggestion: typeof QUICK_SUGGESTIONS[0]) => {
    // These contexts don't have dedicated UI yet — route them into Create
    // so the user still gets a working flow.
    if (suggestion.context === 'FIND_CUSTOMERS') {
      queuePromptInCreate('Find me new customers');
      return;
    }
    if (suggestion.context === 'PITCH_DECK') {
      queuePromptInCreate('Help me build an investor-ready pitch deck');
      return;
    }

    if (suggestion.context) {
      enterBuildMode(suggestion.context);
    } else {
      queuePromptInCreate(suggestion.label);
    }
  };

  const handleRouteToContext = (newContext: BuildContext) => {
    enterBuildMode(newContext);
  };

  if (!isActive) return null;

  const buildOptions = [
    { 
      id: 'profile', 
      label: 'My Profile / ONE Identity', 
      icon: User, 
      description: 'Update your founder profile and credentials',
      action: onOpenProfileBuilder ?? (() => navigate('/builder'))
    },
    { 
      id: 'money', 
      label: 'Plan My Money', 
      icon: Target, 
      description: 'Create financial projections and models',
      action: () => navigate('/financial-dashboard')
    },
    { 
      id: 'outreach', 
      label: 'Reach Out & Close', 
      icon: MessageCircle, 
      description: 'Prepare investor or partner communications',
      action: () => queuePromptInCreate('Help me draft outreach that gets responses (investors / partners / customers).')
    },
    { 
      id: 'checklist', 
      label: 'Get Me Fully Set Up', 
      icon: CheckCircle2, 
      description: 'Complete your onboarding tasks',
      action: () => void sendPresetToIV('Help me get fully set up — walk me through onboarding and what to do next.')
    },
  ];

  const unreadFindsCount = overnightFinds.filter(f => f.status === 'new').length;

  return (
    <TooltipProvider>
      <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto h-full flex flex-col max-w-7xl">
          {/* Header Bar with Toggle - Same as Dashboard */}
          <div className="border-b border-border bg-background/70 backdrop-blur-xl">
            <div className="px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Back Button - exits build mode and returns to dashboard */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => exitBuildMode()}
                  className="text-muted-foreground hover:text-foreground"
                  title="Return to dashboard"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>

                {/* Mode Toggle with Labels */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-muted-foreground">
                    {BRANDING.nav.dashboardLabel}
                  </span>
                  <Switch
                    checked={true}
                    onCheckedChange={(checked) => {
                      if (!checked) {
                        exitBuildMode();
                      }
                    }}
                    className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary/60 border-2 border-primary/30"
                  />
                  <span className="text-sm font-medium text-foreground">
                    {BRANDING.nav.createLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onOpenGiftCardModal}
                  className="text-xs gap-1.5"
                >
                  <Gift className="w-4 h-4" />
                  <span className="hidden sm:inline">Redeem Credits</span>
                </Button>
                {/* Show user's email */}
                {user?.email && (
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <Mail className="w-4 h-4" />
                    <span className="hidden md:inline">{user.email}</span>
                  </span>
                )}
                {onSignOut && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onSignOut}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Context-specific sub-header */}
          <div className="px-6 py-4 border-b bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                {context === 'OVERNIGHT_FINDS' && <Moon className="h-5 w-5 text-primary" />}
                {context === 'RECOMMENDATIONS_TODAY' && <Target className="h-5 w-5 text-primary" />}
                {context === 'LETS_CREATE' && <Lightbulb className="h-5 w-5 text-primary" />}
                {context === 'CLARITY_GUIDANCE' && <Heart className="h-5 w-5 text-primary" />}
                {(context === 'MONEY_SCENARIO' || context === 'PLAN_FINANCES') && <DollarSign className="h-5 w-5 text-primary" />}
                {context === 'FIND_CUSTOMERS' && <Users className="h-5 w-5 text-primary" />}
                {context === 'PITCH_DECK' && <Rocket className="h-5 w-5 text-primary" />}
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {context === 'OVERNIGHT_FINDS' && BRANDING.titles.overnightFinds}
                  {context === 'RECOMMENDATIONS_TODAY' && BRANDING.titles.todaysRecommendations}
                  {context === 'LETS_CREATE' && BRANDING.titles.letsCreate}
                  {context === 'CLARITY_GUIDANCE' && BRANDING.titles.clarityGuidance}
                  {context === 'MONEY_SCENARIO' && BRANDING.titles.earnMoney}
                  {context === 'PLAN_FINANCES' && BRANDING.titles.moneyScenario}
                  {context === 'FIND_CUSTOMERS' && BRANDING.titles.findCustomers}
                  {context === 'PITCH_DECK' && BRANDING.titles.pitchDeck}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {context === 'OVERNIGHT_FINDS' && BRANDING.messages.overnightFindsSubtitle}
                  {context === 'RECOMMENDATIONS_TODAY' && BRANDING.messages.recommendationsSubtitle}
                  {context === 'LETS_CREATE' && BRANDING.messages.createSubtitle}
                  {context === 'CLARITY_GUIDANCE' && BRANDING.messages.claritySubtitle}
                  {context === 'MONEY_SCENARIO' && BRANDING.messages.earnSubtitle}
                  {context === 'PLAN_FINANCES' && BRANDING.messages.moneySubtitle}
                  {context === 'FIND_CUSTOMERS' && BRANDING.messages.customersSubtitle}
                  {context === 'PITCH_DECK' && BRANDING.messages.pitchSubtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Content - Different layout based on context */}
          {context === 'CLARITY_GUIDANCE' ? (
            <ClarityMode userName={userName} onRouteToContext={handleRouteToContext} />
          ) : context === 'PLAN_FINANCES' || context === 'MONEY_SCENARIO' ? (
            <CFOAgentChat userName={userName} onRouteToContext={handleRouteToContext} />
          ) : context === 'LETS_CREATE' ? (
            // Full-width chat-focused layout for Create mode
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Welcome & Chat Area */}
              <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-auto">
                <div className="w-full max-w-3xl space-y-8">
                  {/* Big welcoming header */}
                  <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 mb-4">
                      <Wand2 className="h-10 w-10 text-primary" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                      {BRANDING.messages.createWelcome(userName)}
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-xl mx-auto">
                      {BRANDING.messages.createHelper}
                    </p>
                  </div>

                  {/* Chat Input with animated placeholder */}
                  <div className="relative">
                    <div className="relative bg-background border-2 border-primary/20 rounded-2xl shadow-lg hover:border-primary/40 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                      <div className="flex items-center gap-3 p-4">
                        <Sparkles className="h-6 w-6 text-primary shrink-0" />
                        <div className="flex-1 relative">
                          <Input
                            ref={inputRef}
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder=""
                            className="border-0 bg-transparent text-lg placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto"
                          />
                          {/* Animated placeholder when input is empty */}
                          {!chatInput && (
                            <div className="absolute inset-0 pointer-events-none flex items-center">
                              <span className="text-lg">
                                <span className="text-primary font-medium">Ask me to create </span>
                                <span className="text-muted-foreground">{displayText}</span>
                                <span className="inline-block w-0.5 h-5 bg-primary ml-0.5 animate-pulse" />
                              </span>
                            </div>
                          )}
                        </div>
                        <Button 
                          size="lg" 
                          onClick={handleSendMessage}
                          disabled={!chatInput.trim()}
                          className="shrink-0 rounded-xl gap-2 px-6"
                        >
                          <Send className="h-5 w-5" />
                          <span className="hidden sm:inline">Create</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Quick suggestion buttons - V1 Tool Stack */}
                  <div className="space-y-4">
                    <p className="text-center text-sm text-muted-foreground">
                      Or click one of these to get started instantly:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      {QUICK_SUGGESTIONS.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleQuickSuggestion(suggestion)}
                          className={cn(
                            "group flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all text-center",
                            suggestion.isPrimary 
                              ? "border-primary bg-primary/5 hover:bg-primary/10" 
                              : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
                          )}
                        >
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center bg-muted group-hover:scale-110 transition-transform",
                            suggestion.color
                          )}>
                            <suggestion.icon className="h-6 w-6" />
                          </div>
                          <span className={cn(
                            "text-sm font-medium",
                            suggestion.isPrimary && "text-primary"
                          )}>{suggestion.label}</span>
                          {suggestion.isPrimary && (
                            <span className="text-xs text-primary/70">Start here</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* More detailed options below */}
                  <div className="pt-6 border-t">
                    <p className="text-sm text-muted-foreground mb-4 text-center">
                      Or explore these specific tools:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {buildOptions.map((option) => (
                        <button
                          key={option.id}
                          onClick={() => {
                            setSelectedBuildOption(option.id);
                            if (option.action) option.action();
                          }}
                          className={cn(
                            "flex items-center gap-4 p-4 rounded-xl border transition-all text-left",
                            selectedBuildOption === option.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50 hover:bg-muted/50"
                          )}
                        >
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <option.icon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{option.label}</p>
                            <p className="text-sm text-muted-foreground">{option.description}</p>
                          </div>
                          <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Original two-column layout for other contexts
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 overflow-hidden">
              {/* Left: IV Chat / Options */}
              <div className="flex flex-col h-full min-h-0">
                <Card className="flex-1 flex flex-col min-h-0">
                  <CardHeader className="pb-3 shrink-0">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      {BRANDING.messages.ivSays}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 min-h-0">
                    <ScrollArea className="h-full">
                      {context === 'OVERNIGHT_FINDS' && (
                        <div className="space-y-4">
                          <p className="text-muted-foreground">
                            {overnightFinds.length > 0 
                              ? BRANDING.messages.foundOpportunities(unreadFindsCount)
                              : BRANDING.messages.scanning
                            }
                          </p>
                          {overnightFinds.length === 0 && !isLoadingFinds && !isSeeding && (
                            <Button variant="outline" className="w-full">
                              Set My Focus Areas
                            </Button>
                          )}
                        </div>
                      )}

                      {context === 'RECOMMENDATIONS_TODAY' && (
                        <div className="space-y-4">
                          <p className="text-muted-foreground">
                            {recommendations.length > 0 
                              ? `"Based on where you are in your journey, here are the ${recommendations.length} most important things to focus on today."`
                              : `"You're all caught up! Check back tomorrow for fresh recommendations."`
                            }
                          </p>
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* My Builds / My Projects */}
                <Card className="mt-4 shrink-0">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FolderOpen className="h-5 w-5 text-primary" />
                      My Builds / My Projects
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Jump back into your existing work.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <Button variant="outline" className="justify-start" size="sm">
                        <FolderOpen className="h-4 w-4 mr-2" />
                        Financial Models
                      </Button>
                      <Button variant="outline" className="justify-start" size="sm">
                        <FolderOpen className="h-4 w-4 mr-2" />
                        Outreach Drafts
                      </Button>
                      <Button variant="outline" className="justify-start" size="sm">
                        <FolderOpen className="h-4 w-4 mr-2" />
                        Saved Plans
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right: Context-specific content */}
              <div className="flex flex-col h-full min-h-0">
                <Card className="flex-1 flex flex-col min-h-0">
                  <CardHeader className="pb-3 shrink-0">
                    <CardTitle className="text-lg">
                      {context === 'OVERNIGHT_FINDS' && BRANDING.messages.whatIVFound(overnightFinds.length)}
                      {context === 'RECOMMENDATIONS_TODAY' && `Your Priority Actions (${recommendations.length})`}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 min-h-0">
                    <ScrollArea className="h-full">
                      {/* Loading state */}
                      {(isLoadingFinds || isLoadingRecommendations || isSeeding) && (
                        <div className="flex items-center justify-center py-12">
                          <div className="text-center">
                            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">
                              {isSeeding ? "Preparing your personalized recommendations..." : "Loading..."}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Overnight Finds List */}
                      {context === 'OVERNIGHT_FINDS' && !isLoadingFinds && !isSeeding && (
                        <div className="space-y-3">
                          {overnightFinds.map((find) => (
                            <FindCard
                              key={find.id}
                              find={find}
                              onUpdateStatus={(status) => updateFindStatus(find.id, status)}
                            />
                          ))}
                          {overnightFinds.length === 0 && (
                            <EmptyState 
                              icon={Moon}
                              title="No finds yet"
                              description={`Set your focus areas so ${BRANDING.agent.name} knows what opportunities to look for.`}
                            />
                          )}
                        </div>
                      )}

                      {/* Recommendations List */}
                      {context === 'RECOMMENDATIONS_TODAY' && !isLoadingRecommendations && !isSeeding && (
                        <div className="space-y-3">
                          {recommendations.map((rec) => (
                            <RecommendationCard
                              key={rec.id}
                              recommendation={rec}
                              onUpdateStatus={(status) => updateRecommendationStatus(rec.id, status)}
                            />
                          ))}
                          {recommendations.length === 0 && (
                            <EmptyState 
                              icon={CheckCircle2}
                              title="You're all caught up!"
                              description="No pending recommendations for today. Check back tomorrow."
                              iconClassName="text-green-500"
                            />
                          )}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

function EmptyState({ 
  icon: Icon, 
  title, 
  description,
  iconClassName 
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string;
  iconClassName?: string;
}) {
  return (
    <div className="text-center py-12">
      <Icon className={cn("h-12 w-12 mx-auto mb-4 opacity-50", iconClassName)} />
      <h3 className="font-medium mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function FindCard({ 
  find, 
  onUpdateStatus 
}: { 
  find: OvernightFind; 
  onUpdateStatus: (status: FindStatus) => void;
}) {
  const categoryColors: Record<string, string> = {
    contracts: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    capital: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    sales: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    learning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    partnerships: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
    platform: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
  };

  const handleAction = (action: string) => {
    if (action === 'dismiss') {
      onUpdateStatus('dismissed');
    } else {
      onUpdateStatus('accepted');
      // Here you would trigger the actual action based on find.cta_action
    }
  };

  return (
    <div className={cn(
      "p-4 rounded-lg border transition-all",
      find.status === 'new' ? "bg-card border-primary/20" : "bg-muted/30 border-border"
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={cn("text-xs", categoryColors[find.category] || categoryColors.learning)}>
              {find.category}
            </Badge>
            {find.status === 'new' && (
              <Badge variant="default" className="text-xs bg-primary">New</Badge>
            )}
            {find.confidence && find.confidence > 0.8 && (
              <Badge variant="outline" className="text-xs">High match</Badge>
            )}
          </div>
          <h4 className="font-medium mb-1">{find.title}</h4>
          {find.summary && (
            <p className="text-sm text-muted-foreground">{find.summary}</p>
          )}
          
          {/* Why am I seeing this? */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="text-xs text-muted-foreground hover:text-foreground mt-2 flex items-center gap-1 underline-offset-2 hover:underline">
                <HelpCircle className="h-3 w-3" />
                Why am I seeing this?
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <p className="text-sm">Based on your current progress + what you told IV you want next.</p>
              {find.confidence && find.confidence > 0.7 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Match confidence: {Math.round(find.confidence * 100)}%
                </p>
              )}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <Button size="sm" variant="default" onClick={() => handleAction('primary')}>
          {find.cta_label}
        </Button>
        <Button size="sm" variant="outline" onClick={() => handleAction('plan')}>
          Add to plan
        </Button>
        <Button size="sm" variant="ghost" onClick={() => handleAction('dismiss')}>
          Skip
        </Button>
      </div>
    </div>
  );
}

function RecommendationCard({ 
  recommendation, 
  onUpdateStatus 
}: { 
  recommendation: DailyRecommendation; 
  onUpdateStatus: (status: RecommendationStatus) => void;
}) {
  const { user } = useAuth();
  const [feedbackSent, setFeedbackSent] = useState<'positive' | 'negative' | null>(null);
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const priorityStyles: Record<number, { badge: string; border: string }> = {
    1: { 
      badge: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      border: 'border-red-200 dark:border-red-900/50'
    },
    2: { 
      badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      border: 'border-orange-200 dark:border-orange-900/50'
    },
    3: { 
      badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      border: 'border-yellow-200 dark:border-yellow-900/50'
    },
  };

  const style = priorityStyles[recommendation.priority] || priorityStyles[3];

  const handleStart = () => {
    onUpdateStatus('started');
  };

  const submitMatchFeedback = async (sentiment: 'positive' | 'negative') => {
    if (!user || submittingFeedback) return;
    setSubmittingFeedback(true);
    setFeedbackSent(sentiment);

    const feedbackText = reason.trim() || (sentiment === 'positive' ? 'Good match' : 'Not relevant');

    // Write to community_feedback as match_feedback
    const { error } = await supabase.from('community_feedback').insert({
      user_id: user.id,
      feedback_type: 'match_feedback',
      subject: recommendation.title,
      description: `${sentiment === 'positive' ? '👍' : '👎'} ${feedbackText}`,
      page_url: `/dashboard`,
      severity: sentiment === 'negative' ? 'medium' : null,
      metadata: {
        recommendation_id: recommendation.id,
        sentiment,
        reason: feedbackText,
        recommendation_type: (recommendation as any).recommendation_type || 'unknown',
        matched_user_id: (recommendation as any).matched_user_id || null,
      },
    });

    if (!error) {
      // Award 5 BANXX for match feedback — insert claimable transaction
      await supabase.from('wallet_transactions' as any).insert({
        user_id: user.id,
        type: 'credit',
        amount: 0,
        credits: 5,
        description: `Match feedback: ${sentiment === 'positive' ? '👍' : '👎'} on "${recommendation.title.slice(0, 40)}"`,
        reference_type: 'match_feedback',
        reference_id: recommendation.id,
        claimed: false,
      });
    }

    setShowReason(false);
    setSubmittingFeedback(false);
  };

  return (
    <div className={cn("p-4 rounded-lg border bg-card", style.border)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={cn("text-xs", style.badge)}>
              Priority {recommendation.priority}
            </Badge>
          </div>
          <h4 className="font-medium mb-1">{recommendation.title}</h4>
          {recommendation.why && (
            <p className="text-sm text-muted-foreground">{recommendation.why}</p>
          )}
          
          {/* Why am I seeing this? */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="text-xs text-muted-foreground hover:text-foreground mt-2 flex items-center gap-1 underline-offset-2 hover:underline">
                <HelpCircle className="h-3 w-3" />
                Why am I seeing this?
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <p className="text-sm">{recommendation.why || "This recommendation is based on your current progress and goals."}</p>
            </TooltipContent>
          </Tooltip>

          {/* Match Feedback — 👍 / 👎 */}
          <div className="mt-3 flex items-center gap-2">
            {feedbackSent ? (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                {feedbackSent === 'positive' ? '👍' : '👎'} Thanks for your feedback! (+5 BANXX)
              </span>
            ) : (
              <>
                <span className="text-xs text-muted-foreground mr-1">Was this helpful?</span>
                <button
                  onClick={() => { if (!showReason) submitMatchFeedback('positive'); }}
                  className="text-lg hover:scale-125 transition-transform"
                  title="Good match"
                >👍</button>
                <button
                  onClick={() => setShowReason(true)}
                  className="text-lg hover:scale-125 transition-transform"
                  title="Not relevant"
                >👎</button>
              </>
            )}
          </div>

          {/* Reason input for negative feedback */}
          {showReason && !feedbackSent && (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="What could be better?"
                className="flex-1 text-sm px-3 py-1.5 rounded-md border bg-background"
                maxLength={200}
              />
              <Button size="sm" variant="outline" onClick={() => submitMatchFeedback('negative')} disabled={submittingFeedback}>
                Send
              </Button>
            </div>
          )}
        </div>
        <Button size="sm" onClick={handleStart}>
          {recommendation.cta_label}
          <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
