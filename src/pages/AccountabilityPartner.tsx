import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { MembershipGate } from '@/components/membership/MembershipGate';
import { toast } from 'sonner';
import { ArrowLeft, Heart, Sparkles, UserCircle, Clock, Mail, CheckCircle2, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import ScheduleForTheDay from '@/components/accountability/ScheduleForTheDay';

interface AccountabilityPreferences {
  receive_from_iv: boolean;
  receive_from_mentor_iv: boolean;
  receive_from_pam: boolean;
  email_frequency: 'daily' | 'weekly' | 'monthly';
  reminder_goals: boolean;
  reminder_progress: boolean;
  reminder_motivation: boolean;
  reminder_accountability: boolean;
  reminder_projects: boolean;
  reminder_events: boolean;
  preferred_hour: number;
  is_active: boolean;
}

const DEFAULT_PREFERENCES: AccountabilityPreferences = {
  receive_from_iv: false,
  receive_from_mentor_iv: true,
  receive_from_pam: false,
  email_frequency: 'daily',
  reminder_goals: true,
  reminder_progress: true,
  reminder_motivation: true,
  reminder_accountability: true,
  reminder_projects: true,
  reminder_events: true,
  preferred_hour: 8,
  is_active: true,
};

// Preview component for non-members
const AccountabilityPreview = () => (
  <div className="min-h-screen bg-gradient-to-br from-[hsl(30,20%,98%)] via-[hsl(15,30%,96%)] to-[hsl(350,30%,95%)]">
    <div className="h-16" />
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[hsl(173,80%,45%)] to-[hsl(24,95%,53%)] mb-6">
          <Heart className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Your Personal Accountability Partner</h1>
        <p className="text-lg text-gray-600">Get personalized nudges and check-ins from your AI partners</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {['IV - Partner', 'Mentor IV - Guide', 'Pam - Your EA'].map((name, i) => (
          <div key={i} className="bg-white/80 rounded-xl p-6 border border-gray-200">
            <div className="w-12 h-12 bg-gray-200 rounded-full mb-4" />
            <div className="h-5 w-24 bg-gray-200 rounded mb-2" />
            <div className="h-4 w-full bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

function AccountabilityContent() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState<AccountabilityPreferences>(DEFAULT_PREFERENCES);
  const [saving, setSaving] = useState(false);
  const [hasExisting, setHasExisting] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [loadingPreferences, setLoadingPreferences] = useState(true);

  useEffect(() => {
    if (user) {
      loadPreferences();
    }
  }, [user]);

  const loadPreferences = async () => {
    setLoadingPreferences(true);
    const { data, error } = await supabase
      .from('accountability_preferences')
      .select('*')
      .eq('user_id', user!.id)
      .maybeSingle();

    if (data) {
      setHasExisting(true);
      const prefs = data as any;
      setPreferences({
        receive_from_iv: prefs.receive_from_iv,
        receive_from_mentor_iv: prefs.receive_from_mentor_iv,
        receive_from_pam: prefs.receive_from_pam,
        email_frequency: prefs.email_frequency as 'daily' | 'weekly' | 'monthly',
        reminder_goals: prefs.reminder_goals,
        reminder_progress: prefs.reminder_progress,
        reminder_motivation: prefs.reminder_motivation,
        reminder_accountability: prefs.reminder_accountability,
        reminder_projects: prefs.reminder_projects ?? true,
        reminder_events: prefs.reminder_events ?? true,
        preferred_hour: prefs.preferred_hour ?? 8,
        is_active: prefs.is_active,
      });
    } else {
      // New user - expand preferences by default
      setPreferencesOpen(true);
    }
    setLoadingPreferences(false);
  };

  const savePreferences = async () => {
    if (!user) return;

    setSaving(true);
    try {
      if (hasExisting) {
        const { error } = await supabase
          .from('accountability_preferences')
          .update(preferences)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('accountability_preferences')
          .insert({ ...preferences, user_id: user.id });
        if (error) throw error;
        setHasExisting(true);
      }
      toast.success('Your accountability preferences have been saved! 🎉');
      setPreferencesOpen(false);
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  if (loading || loadingPreferences) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(30,20%,98%)] via-[hsl(15,30%,96%)] to-[hsl(350,30%,95%)]">
      {/* Header */}
      <header className="border-b border-gray-200/60 bg-white/70 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/dashboard')} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 max-w-4xl">
        {/* Returning User: Show Schedule First */}
        {hasExisting && (
          <>
            <ScheduleForTheDay 
              userId={user!.id} 
              preferences={{
                receive_from_iv: preferences.receive_from_iv,
                receive_from_mentor_iv: preferences.receive_from_mentor_iv,
                receive_from_pam: preferences.receive_from_pam,
                email_frequency: preferences.email_frequency,
                is_active: preferences.is_active,
              }}
            />

            {/* Edit Preferences Toggle */}
            <Collapsible open={preferencesOpen} onOpenChange={setPreferencesOpen} className="mt-8">
              <CollapsibleTrigger asChild>
                <Button 
                  variant="outline" 
                  className="w-full justify-between bg-white/80 hover:bg-white border-gray-200"
                >
                  <span className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Edit My Preferences
                  </span>
                  {preferencesOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-6 space-y-8">
                {renderPreferencesForm()}
              </CollapsibleContent>
            </Collapsible>
          </>
        )}

        {/* New User: Show Full Onboarding */}
        {!hasExisting && (
          <>
            {/* Hero Section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[hsl(173,80%,45%)] to-[hsl(24,95%,53%)] mb-6">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Yes Please!
              </h1>
              <h2 className="text-xl md:text-2xl text-gray-700 mb-4">
                Yes to My Own Personal Executive Assistant, Accountability Partner, Mentor, and more.
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Regardless of what level you are at — we all need reminders, accountability, and just help sometimes. 
                Choose to customize the type of reminder(s), nudges, and check-ins you would like curated and personalized to you.
              </p>
            </div>

            {renderPreferencesForm()}
          </>
        )}

        {/* Info Note */}
        <p className="text-center text-sm text-gray-500 mt-8 max-w-lg mx-auto">
          When you check into your dashboard, your messages will be curated to you — 
          picking up exactly where we left off and what we sent you that day.
        </p>
      </main>
    </div>
  );

  function renderPreferencesForm() {
    return (
      <>
        {/* Who will send your emails */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <UserCircle className="w-6 h-6 text-[hsl(173,80%,45%)]" />
              Who Would You Like to Hear From?
            </CardTitle>
            <CardDescription className="text-base">
              Choose your email companions — they'll show up in your inbox as your partner, mentor, or executive assistant.
              <span className="block mt-1 font-medium text-primary">Select all that apply.</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* IV - Partner */}
            <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-r from-[hsl(173,80%,45%)]/10 to-transparent border border-[hsl(173,80%,45%)]/20">
              <Checkbox
                id="receive_from_iv"
                checked={preferences.receive_from_iv}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, receive_from_iv: checked === true }))
                }
              />
              <div className="flex-1">
                <Label htmlFor="receive_from_iv" className="text-lg font-semibold text-gray-900 cursor-pointer">
                  IV — Your Partner & Colleague
                </Label>
                <p className="text-gray-600 mt-1">
                  IV shows up as your equal — a trusted partner who's walking alongside you in business. 
                  Expect candid check-ins, collaborative nudges, and "hey, how are we doing on this?" vibes.
                </p>
              </div>
            </div>

            {/* Mentor IV - Mentor, Guide & Accountability Partner */}
            <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-r from-[hsl(24,95%,53%)]/10 to-transparent border border-[hsl(24,95%,53%)]/20">
              <Checkbox
                id="receive_from_mentor_iv"
                checked={preferences.receive_from_mentor_iv}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, receive_from_mentor_iv: checked === true }))
                }
              />
              <div className="flex-1">
                <Label htmlFor="receive_from_mentor_iv" className="text-lg font-semibold text-gray-900 cursor-pointer">
                  Mentor IV — Your Mentor, Guide & Accountability Partner
                </Label>
                <p className="text-gray-600 mt-1">
                  Mentor IV brings wisdom, encouragement, and strategic guidance. 
                  Expect thought-provoking insights, accountability check-ins, and "here's what I've learned" wisdom to keep you on track.
                </p>
              </div>
            </div>

            {/* Pam - Executive EA */}
            <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-r from-[hsl(350,60%,55%)]/10 to-transparent border border-[hsl(350,60%,55%)]/20">
              <Checkbox
                id="receive_from_pam"
                checked={preferences.receive_from_pam}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, receive_from_pam: checked === true }))
                }
              />
              <div className="flex-1">
                <Label htmlFor="receive_from_pam" className="text-lg font-semibold text-gray-900 cursor-pointer">
                  Pam — Your Executive EA
                </Label>
                <p className="text-gray-600 mt-1">
                  Pam is the real deal — an actual executive assistant who keeps things running. 
                  Expect organized reminders, task follow-ups, and "don't forget about..." professionalism.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Frequency */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Clock className="w-6 h-6 text-[hsl(24,95%,53%)]" />
              How Often Would You Like to Hear From Us?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={preferences.email_frequency}
              onValueChange={(value: 'daily' | 'weekly' | 'monthly') => 
                setPreferences(prev => ({ ...prev, email_frequency: value }))
              }
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-[hsl(173,80%,45%)] transition-colors cursor-pointer">
                <RadioGroupItem value="daily" id="daily" />
                <Label htmlFor="daily" className="flex-1 cursor-pointer">
                  <span className="font-semibold block">Daily</span>
                  <span className="text-sm text-gray-500">Every morning</span>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-[hsl(173,80%,45%)] transition-colors cursor-pointer">
                <RadioGroupItem value="weekly" id="weekly" />
                <Label htmlFor="weekly" className="flex-1 cursor-pointer">
                  <span className="font-semibold block">Weekly</span>
                  <span className="text-sm text-gray-500">Every Monday</span>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-[hsl(173,80%,45%)] transition-colors cursor-pointer">
                <RadioGroupItem value="monthly" id="monthly" />
                <Label htmlFor="monthly" className="flex-1 cursor-pointer">
                  <span className="font-semibold block">Monthly</span>
                  <span className="text-sm text-gray-500">1st of month</span>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* What to include */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Mail className="w-6 h-6 text-[hsl(350,60%,55%)]" />
              What Would You Like in Your Emails?
            </CardTitle>
            <CardDescription>
              We'll personalize content based on your Blueprint goals and activity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="reminder_goals"
                checked={preferences.reminder_goals}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, reminder_goals: checked === true }))
                }
              />
              <Label htmlFor="reminder_goals" className="cursor-pointer">
                <span className="font-medium">Goal Reminders</span>
                <span className="text-gray-500 ml-2">— Your 12-month and 5-year targets</span>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="reminder_progress"
                checked={preferences.reminder_progress}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, reminder_progress: checked === true }))
                }
              />
              <Label htmlFor="reminder_progress" className="cursor-pointer">
                <span className="font-medium">Progress Updates</span>
                <span className="text-gray-500 ml-2">— Where you are on your journey</span>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="reminder_motivation"
                checked={preferences.reminder_motivation}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, reminder_motivation: checked === true }))
                }
              />
              <Label htmlFor="reminder_motivation" className="cursor-pointer">
                <span className="font-medium">Motivational Insights</span>
                <span className="text-gray-500 ml-2">— Daily wisdom and encouragement</span>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="reminder_accountability"
                checked={preferences.reminder_accountability}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, reminder_accountability: checked === true }))
                }
              />
              <Label htmlFor="reminder_accountability" className="cursor-pointer">
                <span className="font-medium">Accountability Check-ins</span>
                <span className="text-gray-500 ml-2">— Gentle nudges to keep you on track</span>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="reminder_projects"
                checked={preferences.reminder_projects}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, reminder_projects: checked === true }))
                }
              />
              <Label htmlFor="reminder_projects" className="cursor-pointer">
                <span className="font-medium">Project Check-ins</span>
                <span className="text-gray-500 ml-2">— Updates on your builds and works-in-progress</span>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="reminder_events"
                checked={preferences.reminder_events}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, reminder_events: checked === true }))
                }
              />
              <Label htmlFor="reminder_events" className="cursor-pointer">
                <span className="font-medium">Schedule & Events</span>
                <span className="text-gray-500 ml-2">— RSVPs, upcoming sessions, and ONE TV schedule</span>
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Active Toggle */}
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-green-50 to-transparent border border-green-200">
              <div className="flex items-center gap-3">
                <CheckCircle2 className={`w-6 h-6 ${preferences.is_active ? 'text-green-600' : 'text-gray-400'}`} />
                <div>
                  <p className="font-semibold text-gray-900">
                    {preferences.is_active ? 'Emails are Active' : 'Emails are Paused'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {preferences.is_active 
                      ? 'You will receive personalized emails based on your preferences' 
                      : 'Toggle on to start receiving your accountability emails'}
                  </p>
                </div>
              </div>
              <Checkbox
                checked={preferences.is_active}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, is_active: checked === true }))
                }
                className="h-6 w-6"
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-center">
          <Button
            onClick={savePreferences}
            disabled={saving || (!preferences.receive_from_iv && !preferences.receive_from_mentor_iv && !preferences.receive_from_pam)}
            className="px-12 py-6 text-lg bg-gradient-to-r from-[hsl(173,80%,45%)] to-[hsl(24,95%,53%)] hover:opacity-90 text-white shadow-lg"
          >
            {saving ? (
              <>
                <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 mr-2" />
                {hasExisting ? 'Update My Preferences' : 'Start My Accountability Journey'}
              </>
            )}
          </Button>
        </div>
      </>
    );
  }
}

export default function AccountabilityPartner() {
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
      featureName="Accountability Partner"
      gateTitle="Unlock Your Accountability Partner"
      gateDescription="Get personalized check-ins, reminders, and mentorship from IV, Mentor IV, and Pam with a paid membership."
      previewContent={<AccountabilityPreview />}
      showHeader={true}
    >
      <AccountabilityContent />
    </MembershipGate>
  );
}
