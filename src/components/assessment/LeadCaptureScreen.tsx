import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, Users } from 'lucide-react';
import { UserProfile } from '@/types/assessment';
import { LightAssessmentShell } from './LightAssessmentShell';
import { useToast } from '@/hooks/use-toast';

interface LeadCaptureScreenProps {
  badge: string;
  belt: string;
  priorExperience: string;
  priorExperienceLevel: string;
  assessmentAnswers: any[];
  pathSelection: any;
  referrerCode?: string | null;
  referralSource?: string | null;
  industry?: string | null;
  onComplete: (profile: UserProfile) => void;
  onBack: () => void;
}

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(100, 'Full name is too long'),
  email: z.string().trim().email('Enter a valid email').max(255, 'Email is too long'),
  location: z.string().trim().min(1, 'Location is required').max(120, 'Location is too long'),
  company: z.string().trim().max(120, 'Company is too long').optional().or(z.literal('')),
  phone: z.string().trim().max(40, 'Phone is too long').optional().or(z.literal('')),
  inviterCode: z.string().trim().max(20, 'Code is too long').optional().or(z.literal('')),
  invitedByName: z.string().trim().max(100, 'Name is too long').optional().or(z.literal('')),
});

type ProfileErrors = Partial<Record<keyof UserProfile | 'inviterCode' | 'invitedByName', string>>;

export const LeadCaptureScreen = ({
  badge,
  belt,
  priorExperience,
  referrerCode,
  referralSource,
  industry: assessmentIndustry,
  onComplete,
  onBack,
}: LeadCaptureScreenProps) => {
  const { toast } = useToast();

  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [invitedByName, setInvitedByName] = useState('');
  const [inviterCode, setInviterCode] = useState(referrerCode || '');
  const [errors, setErrors] = useState<ProfileErrors>({});

  const entrepreneurType = useMemo(() => {
    if (priorExperience === 'serial_entrepreneur_exit') return 'Proven';
    if (priorExperience === 'executive_pnl') return 'Executive Turned';
    return 'First Time';
  }, [priorExperience]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const parsed = profileSchema.safeParse({
      name: profile.name ?? '',
      email: profile.email ?? '',
      location: profile.location ?? '',
      company: profile.company ?? '',
      phone: profile.phone ?? '',
      inviterCode: inviterCode ?? '',
      invitedByName: invitedByName ?? '',
    });

    if (!parsed.success) {
      const next: ProfileErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ProfileErrors;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    onComplete({
      name: parsed.data.name,
      email: parsed.data.email,
      location: parsed.data.location,
      industry: assessmentIndustry || undefined,
      company: parsed.data.company || undefined,
      phone: parsed.data.phone || undefined,
      invitedByName: parsed.data.invitedByName || undefined,
      inviterCode: parsed.data.inviterCode || undefined,
      referralSource: referralSource || undefined,
    });
  };

  return (
    <LightAssessmentShell>
      <div className="min-h-screen flex flex-col">

        {/* Back button */}
        <div className="p-4">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
            <ArrowRight className="h-4 w-4 rotate-180" />
            Back
          </Button>
        </div>

        <main className="flex-1 flex flex-col px-6 pb-12 max-w-3xl mx-auto w-full">
          <section className="space-y-6 pt-8">
            <header className="text-center space-y-3">
              <p className="text-muted-foreground">Now that you have your ONE Signal, it is time to list your signal inside the ONE Ecosystem.</p>
              <p className="text-muted-foreground">
                This happens when you save your results and you get listed on The ONE Board: The Gateway to the Economy of Trust.
              </p>
              <p className="text-xs text-muted-foreground">
                Your current level: <span className="text-foreground font-medium">{String(belt).toUpperCase()}</span> • Type:{' '}
                <span className="text-foreground font-medium">{entrepreneurType}</span>
              </p>
            </header>

            <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={profile.name || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your full name"
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={profile.location || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                  placeholder="City, Country"
                  aria-invalid={!!errors.location}
                />
                {errors.location && <p className="text-xs text-destructive">{errors.location}</p>}
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Optional</p>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      value={profile.company || ''}
                      onChange={(e) => setProfile((p) => ({ ...p, company: e.target.value }))}
                      placeholder="Company name"
                    />
                    {errors.company && <p className="text-xs text-destructive">{errors.company}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={profile.phone || ''}
                      onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 (555) 000-0000"
                    />
                    {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-border pt-4">
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Referral & Invitation
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="inviterCode">Invite Code</Label>
                    <Input
                      id="inviterCode"
                      value={inviterCode}
                      onChange={(e) => setInviterCode(e.target.value.toUpperCase())}
                      placeholder="e.g., 679AF336"
                      maxLength={20}
                    />
                    <p className="text-xs text-muted-foreground">
                      If someone invited you, enter their code here.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invitedByName">Who invited you?</Label>
                    <Input
                      id="invitedByName"
                      value={invitedByName}
                      onChange={(e) => setInvitedByName(e.target.value)}
                      placeholder="Enter their name"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    toast({
                      title: 'Ambassadors coming soon',
                      description: "We'll add the Ambassador directory next — your profile will still save now.",
                    })
                  }
                >
                  Meet Our Ambassadors
                </Button>
              </div>

              <div className="space-y-3">
                <Button type="submit" size="xl" className="w-full">
                  Create My Profile
                  <ArrowRight className="ml-2" />
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  By continuing, you agree to receive important updates to keep you in the loop and growing from ONE. You can opt out at any time.
                </p>
              </div>
            </form>
          </section>
        </main>
      </div>
    </LightAssessmentShell>
  );
};
