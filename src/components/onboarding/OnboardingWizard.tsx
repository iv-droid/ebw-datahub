/**
 * OnboardingWizard
 * 
 * Multi-step onboarding flow for first-time users.
 * Steps: Welcome → Profile → Persona → Complete
 * 
 * Integrated with BANXX, ONE BOARD, and ONE TV access provisioning.
 * Pre-populates from LITE Assessment data when available.
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles,
  User,
  Briefcase,
  Target,
  Wallet,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Building2,
  MapPin,
  Rocket,
  Users,
  MinusCircle,
  PenLine,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useOnboarding, OnboardingStep } from "@/hooks/useOnboarding";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface OnboardingWizardProps {
  open: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

const PERSONA_OPTIONS = [
  {
    value: 'founder',
    label: 'Founder',
    description: 'Building or scaling a business',
    icon: Rocket,
  },
  {
    value: 'expert',
    label: 'Expert/Advisor',
    description: 'Offering expertise and services',
    icon: Briefcase,
  },
  {
    value: 'investor',
    label: 'Investor',
    description: 'Looking to invest in ventures',
    icon: Target,
  },
  {
    value: 'corporate',
    label: 'Corporate',
    description: 'Representing an organization',
    icon: Building2,
  },
];

const STEP_CONFIG: Record<OnboardingStep, { title: string; progress: number }> = {
  welcome: { title: 'Welcome', progress: 0 },
  profile: { title: 'Your Profile', progress: 33 },
  persona: { title: 'Your Role', progress: 66 },
  complete: { title: 'Ready!', progress: 100 },
};

export function OnboardingWizard({ open, onComplete, onSkip }: OnboardingWizardProps) {
  const { user } = useAuth();
  const { state, updateStep, completeOnboarding, createNetworkProfile, updateNetworkProfile } = useOnboarding();
  const { toast } = useToast();

  // Form state
  const [displayName, setDisplayName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [selectedPersonas, setSelectedPersonas] = useState<string[]>(['founder']);
  const [customRole, setCustomRole] = useState('');
  const [showCustomRole, setShowCustomRole] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assessmentDataLoaded, setAssessmentDataLoaded] = useState(false);

  // Fetch assessment data to pre-populate profile
  useEffect(() => {
    const fetchAssessmentData = async () => {
      if (!user || assessmentDataLoaded) return;
      
      try {
        const { data, error } = await supabase
          .from('assessment_data')
          .select('business_name, location, industry')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!error && data) {
          if (data.business_name && !businessName) {
            setBusinessName(data.business_name);
          }
          if (data.location && !location) {
            setLocation(data.location);
          }
        }
        setAssessmentDataLoaded(true);
      } catch (err) {
        console.error('Failed to fetch assessment data:', err);
        setAssessmentDataLoaded(true);
      }
    };

    fetchAssessmentData();
  }, [user, assessmentDataLoaded, businessName, location]);

  // Initialize display name from user metadata
  useEffect(() => {
    if (user?.user_metadata?.full_name && !displayName) {
      setDisplayName(user.user_metadata.full_name);
    }
  }, [user, displayName]);

  // Handle persona toggle (multi-select)
  const togglePersona = (value: string) => {
    // Handle special cases
    if (value === 'all') {
      if (selectedPersonas.includes('all')) {
        setSelectedPersonas([]);
      } else {
        setSelectedPersonas(['all', ...PERSONA_OPTIONS.map(p => p.value)]);
      }
      return;
    }
    
    if (value === 'none') {
      if (selectedPersonas.includes('none')) {
        setSelectedPersonas([]);
      } else {
        setSelectedPersonas(['none']);
        setShowCustomRole(false);
        setCustomRole('');
      }
      return;
    }

    if (value === 'custom') {
      setShowCustomRole(!showCustomRole);
      if (showCustomRole) {
        setCustomRole('');
      }
      return;
    }

    // Remove 'none' and 'all' when selecting individual options
    let newPersonas = selectedPersonas.filter(p => p !== 'none' && p !== 'all');
    
    if (newPersonas.includes(value)) {
      newPersonas = newPersonas.filter(p => p !== value);
    } else {
      newPersonas.push(value);
    }
    
    // Check if all regular options are selected
    const allRegularSelected = PERSONA_OPTIONS.every(p => newPersonas.includes(p.value));
    if (allRegularSelected) {
      newPersonas = ['all', ...PERSONA_OPTIONS.map(p => p.value)];
    }
    
    setSelectedPersonas(newPersonas);
  };

  const isPersonaSelected = (value: string) => {
    if (value === 'all') return selectedPersonas.includes('all');
    if (value === 'none') return selectedPersonas.includes('none');
    return selectedPersonas.includes(value);
  };

  // Get the primary user type for database storage
  const getPrimaryUserType = (): string => {
    if (selectedPersonas.includes('none') && customRole.trim()) {
      return 'founder'; // Default type, custom role stored separately
    }
    if (selectedPersonas.includes('all') || selectedPersonas.includes('founder')) {
      return 'founder';
    }
    if (selectedPersonas.includes('expert')) return 'expert';
    if (selectedPersonas.includes('investor')) return 'investor';
    if (selectedPersonas.includes('corporate')) return 'corporate';
    return 'founder';
  };

  const currentStep = state.currentStep;
  const stepConfig = STEP_CONFIG[currentStep];

  const handleNext = async () => {
    setIsSubmitting(true);

    try {
      // If already at complete step, just close the dialog
      if (currentStep === 'complete') {
        onComplete();
        setIsSubmitting(false);
        return;
      }
      
      if (currentStep === 'welcome') {
        await updateStep('profile', { welcome_seen: true });
      } else if (currentStep === 'profile') {
        if (!displayName.trim()) {
          toast({
            title: 'Name required',
            description: 'Please enter your display name',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }

        // Create or update profile
        if (!state.hasNetworkProfile) {
          const success = await createNetworkProfile({
            displayName: displayName.trim(),
            userType: getPrimaryUserType(),
            businessName: businessName.trim() || undefined,
            location: location.trim() || undefined,
          });
          if (!success) {
            toast({
              title: 'Error',
              description: 'Failed to create profile. Please try again.',
              variant: 'destructive',
            });
            setIsSubmitting(false);
            return;
          }
        } else {
          await updateNetworkProfile({
            displayName: displayName.trim(),
            businessName: businessName.trim() || undefined,
            location: location.trim() || undefined,
          });
          await updateStep('persona', { profile_completed: true });
        }
      } else if (currentStep === 'persona') {
        // Validate selection
        if (selectedPersonas.length === 0 && !showCustomRole) {
          toast({
            title: 'Role required',
            description: 'Please select at least one role or write in your own',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }

        if (showCustomRole && !customRole.trim() && selectedPersonas.filter(p => !['all', 'none'].includes(p)).length === 0) {
          toast({
            title: 'Role required',
            description: 'Please enter your custom role',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }

        const userType = getPrimaryUserType();
        const rolesData = {
          selectedRoles: selectedPersonas.filter(p => !['all', 'none'].includes(p)),
          customRole: customRole.trim() || null,
          isAllRoles: selectedPersonas.includes('all'),
          isNoneOfAbove: selectedPersonas.includes('none'),
        };

        await updateNetworkProfile({ userType });
        await updateStep('complete', { 
          persona_selected: true,
        });
        
        // Complete onboarding
        const success = await completeOnboarding();
        if (success) {
          toast({
            title: '🎉 Welcome to the Network!',
            description: 'Your BANXX wallet is ready with 50 starter credits.',
          });
          onComplete();
        }
      }
    } catch (err) {
      console.error('Onboarding error:', err);
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = async () => {
    if (currentStep === 'profile') {
      await updateStep('welcome');
    } else if (currentStep === 'persona') {
      await updateStep('profile');
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.15 }}
            className="text-center space-y-6"
          >
            <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-bold text-foreground">
                Welcome to BANXX
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Your wallet, your badge, your network. Let's get you set up in under 60 seconds.
              </p>
            </div>

            <div className="grid gap-3 max-w-sm mx-auto text-left">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <Wallet className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">50 BANXX Credits</p>
                  <p className="text-xs text-muted-foreground">Already in your wallet</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <Target className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">ONE BOARD Access</p>
                  <p className="text-xs text-muted-foreground">Your expertise marketplace</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">ONE TV Access</p>
                  <p className="text-xs text-muted-foreground">Exclusive content & shows</p>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'profile':
        return (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-display font-bold">Create Your Profile</h2>
              <p className="text-sm text-muted-foreground">How should we introduce you?</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name *</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name or alias"
                  className="bg-secondary/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessName" className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Business Name <span className="text-muted-foreground text-xs">(optional)</span>
                </Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Your company or venture"
                  className="bg-secondary/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location <span className="text-muted-foreground text-xs">(optional)</span>
                </Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                  className="bg-secondary/50"
                />
              </div>
            </div>
          </motion.div>
        );

      case 'persona':
        return (
          <motion.div
            key="persona"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-accent" />
              </div>
              <h2 className="text-xl font-display font-bold">What's Your Role?</h2>
              <p className="text-sm text-muted-foreground">Select all that apply to personalize your experience</p>
            </div>

            <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-1">
              {/* Regular persona options */}
              {PERSONA_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => togglePersona(option.value)}
                  disabled={selectedPersonas.includes('none')}
                  className={`
                    flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all text-left w-full
                    ${isPersonaSelected(option.value) 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/30 bg-secondary/30'
                    }
                    ${selectedPersonas.includes('none') ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <Checkbox 
                    checked={isPersonaSelected(option.value)} 
                    className="sr-only"
                  />
                  <div className={`
                    p-2 rounded-lg
                    ${isPersonaSelected(option.value) ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}
                  `}>
                    <option.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{option.label}</p>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </div>
                  {isPersonaSelected(option.value) && (
                    <CheckCircle className="w-5 h-5 text-primary" />
                  )}
                </button>
              ))}

              {/* All of the above */}
              <button
                type="button"
                onClick={() => togglePersona('all')}
                disabled={selectedPersonas.includes('none')}
                className={`
                  flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all text-left w-full
                  ${isPersonaSelected('all') 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/30 bg-secondary/30'
                  }
                  ${selectedPersonas.includes('none') ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <div className={`
                  p-2 rounded-lg
                  ${isPersonaSelected('all') ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}
                `}>
                  <Users className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">All of the Above</p>
                  <p className="text-xs text-muted-foreground">I wear multiple hats</p>
                </div>
                {isPersonaSelected('all') && (
                  <CheckCircle className="w-5 h-5 text-primary" />
                )}
              </button>

              {/* None of the above */}
              <button
                type="button"
                onClick={() => togglePersona('none')}
                className={`
                  flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all text-left w-full
                  ${isPersonaSelected('none') 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/30 bg-secondary/30'
                  }
                `}
              >
                <div className={`
                  p-2 rounded-lg
                  ${isPersonaSelected('none') ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}
                `}>
                  <MinusCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">None of the Above</p>
                  <p className="text-xs text-muted-foreground">My role is different</p>
                </div>
                {isPersonaSelected('none') && (
                  <CheckCircle className="w-5 h-5 text-primary" />
                )}
              </button>

              {/* Custom role write-in */}
              <button
                type="button"
                onClick={() => togglePersona('custom')}
                className={`
                  flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all text-left w-full
                  ${showCustomRole 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/30 bg-secondary/30'
                  }
                `}
              >
                <div className={`
                  p-2 rounded-lg
                  ${showCustomRole ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}
                `}>
                  <PenLine className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Write In My Role</p>
                  <p className="text-xs text-muted-foreground">Describe your unique position</p>
                </div>
                {showCustomRole && (
                  <CheckCircle className="w-5 h-5 text-primary" />
                )}
              </button>

              {/* Custom role input field */}
              {showCustomRole && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-1"
                >
                  <Input
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="e.g., Creator, Educator, Community Builder..."
                    className="bg-secondary/50"
                    autoFocus
                  />
                </motion.div>
              )}
            </div>
          </motion.div>
        );

      case 'complete':
        return (
          <motion.div
            key="complete"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.15 }}
            className="text-center space-y-6"
          >
            <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-primary" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-bold text-foreground">
                You're All Set!
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Your BANXX wallet is ready. Click continue to explore the ecosystem.
              </p>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onSkip(); }}>
      <DialogContent 
        className="sm:max-w-lg p-0 gap-0 overflow-hidden"
      >
        {/* Progress bar */}
        <div className="px-6 pt-6">
          <Progress value={stepConfig.progress} className="h-1" />
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>{stepConfig.title}</span>
            <span>{stepConfig.progress}% complete</span>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-8">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex items-center justify-between gap-4 border-t pt-4">
          {currentStep !== 'welcome' && currentStep !== 'complete' ? (
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={isSubmitting}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          ) : currentStep === 'welcome' ? (
            <Button
              variant="ghost"
              onClick={onSkip}
              className="text-muted-foreground"
            >
              Skip for now
            </Button>
          ) : (
            <div /> // Empty spacer for complete step
          )}

          <Button
            onClick={handleNext}
            disabled={isSubmitting}
            className="gap-2 min-w-[120px]"
          >
            {isSubmitting ? (
              'Saving...'
            ) : currentStep === 'complete' ? (
              <>Let's Go! <Sparkles className="w-4 h-4" /></>
            ) : currentStep === 'persona' ? (
              <>Complete <CheckCircle className="w-4 h-4" /></>
            ) : (
              <>Continue <ArrowRight className="w-4 h-4" /></>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
