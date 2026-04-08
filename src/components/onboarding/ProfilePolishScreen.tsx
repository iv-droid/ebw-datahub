import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowRight, LayoutDashboard, Bot, Crown } from 'lucide-react';
import { OnboardingStepper } from './OnboardingStepper';

interface ProfilePolishScreenProps {
  profile: { display_name?: string | null; bio?: string | null; business_name?: string | null; location?: string | null } | null;
  userId: string;
  onUpdate: (updates: Record<string, unknown>) => Promise<void>;
  onFinish: () => void;
}

export function ProfilePolishScreen({ profile, userId, onUpdate, onFinish }: ProfilePolishScreenProps) {
  const [headline, setHeadline] = useState(profile?.bio as string || '');
  const [businessName, setBusinessName] = useState(profile?.business_name as string || '');
  const [location, setLocation] = useState(profile?.location as string || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate({
      bio: headline || null,
      business_name: businessName || null,
      location: location || null,
    });
    setSaving(false);
    onFinish();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <OnboardingStepper currentStep={3} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-3">
          <h1 className="font-display text-3xl font-bold text-foreground">
            Almost There! ✨
          </h1>
          <p className="text-muted-foreground">
            Add a few details to make your profile stand out. You can always update this later.
          </p>
        </div>

        {/* Form fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="headline">Headline / Bio</Label>
            <Textarea
              id="headline"
              placeholder="e.g., Scaling impact through innovation 🚀"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="business">Business Name</Label>
            <Input
              id="business"
              placeholder="Your company name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="City, State"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        {/* Upgrade teaser */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="p-4 rounded-xl bg-gradient-to-r from-amber-500/5 to-primary/5 border border-amber-500/20"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-amber-500/10 flex-shrink-0">
              <Crown className="w-4 h-4 text-amber-600" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">Want deeper clarity?</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Upgrade to a Full Assessment for a 40+ page clarity guide, stronger positioning, verified status, and elevated recommendation power.
              </p>
            </div>
          </div>
        </motion.div>

        {/* IV reassurance */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          className="flex items-start gap-3 text-left p-4 rounded-xl bg-card/60 border border-border/40"
        >
          <div className="p-2 rounded-full bg-primary/10 flex-shrink-0">
            <Bot className="w-4 h-4 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">IV • Your AI Chief of Staff</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your Command Center is ready. I've prepared your first recommendations, wallet, and growth opportunities. Let's go.
            </p>
          </div>
        </motion.div>

        <div className="space-y-3">
          <Button
            size="lg"
            onClick={handleSave}
            disabled={saving}
            className="w-full text-lg py-6 gap-2"
          >
            {saving ? 'Saving...' : (
              <>
                <LayoutDashboard className="h-5 w-5" />
                Save & See Your ONEprint
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            onClick={onFinish}
            className="w-full text-muted-foreground"
          >
            Skip for now — see my ONEprint
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
