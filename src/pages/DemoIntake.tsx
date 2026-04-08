/**
 * DemoIntake — /demo-intake
 * 
 * Golden Path demo intake form with 5 sections:
 * Identity, Business, Goals, Strengths & Gaps, Vision
 * 
 * On submit → navigates to /demo-results with form data in state
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LightAssessmentShell } from '@/components/assessment/LightAssessmentShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, ArrowLeft, User, Briefcase, Target, Zap, Sparkles, CheckCircle2, ExternalLink, Wallet, Award, Users, LayoutGrid, Tv, UserCircle } from 'lucide-react';
import { setPageMeta } from '@/lib/seo';
import { useEffect } from 'react';

const SECTIONS = [
  { id: 'identity', label: 'Identity', icon: User, number: 1 },
  { id: 'business', label: 'Business', icon: Briefcase, number: 2 },
  { id: 'goals', label: 'Goals', icon: Target, number: 3 },
  { id: 'strengths', label: 'Strengths & Gaps', icon: Zap, number: 4 },
  { id: 'vision', label: 'Vision', icon: Sparkles, number: 5 },
] as const;

export interface DemoIntakeData {
  // Section 1 — Identity
  name: string;
  company: string;
  headline: string;
  industry: string;
  location: string;
  // Section 2 — Business
  what_you_do: string;
  problem_you_solve: string;
  stage: string;
  revenue_model: string;
  current_traction: string;
  // Section 3 — Goals
  goals_12_months: string;
  biggest_need: string;
  need_type: string[];
  // Section 4 — Strengths & Gaps
  biggest_strengths: string;
  biggest_blockers: string;
  hardest_part: string;
  // Section 5 — Vision
  building_toward: string;
  why_now: string;
}

const INITIAL_DATA: DemoIntakeData = {
  name: '', company: '', headline: '', industry: '', location: '',
  what_you_do: '', problem_you_solve: '', stage: '', revenue_model: '', current_traction: '',
  goals_12_months: '', biggest_need: '', need_type: [],
  biggest_strengths: '', biggest_blockers: '', hardest_part: '',
  building_toward: '', why_now: '',
};

const NEED_OPTIONS = ['Capital', 'Clients', 'Partnerships', 'Expertise', 'Team', 'Visibility'];
const STAGE_OPTIONS = ['Pre-revenue', 'Under $50K', '$50K-$250K', '$250K-$1M', '$1M-$5M', '$5M-$10M', '$10M+'];

export default function DemoIntake() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<DemoIntakeData>(INITIAL_DATA);

  useEffect(() => {
    setPageMeta({
      title: 'EBW.ONE Golden Path Demo Intake',
      description: 'Complete your profile to generate your EBW.ONE snapshot, website, and AI Chief of Staff recommendations.',
      canonicalPath: '/demo-intake',
    });
  }, []);

  const update = (field: keyof DemoIntakeData, value: string | string[]) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const toggleNeed = (need: string) => {
    setData(prev => ({
      ...prev,
      need_type: prev.need_type.includes(need)
        ? prev.need_type.filter(n => n !== need)
        : [...prev.need_type, need],
    }));
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 0: return !!(data.name && data.company && data.headline);
      case 1: return !!(data.what_you_do && data.stage);
      case 2: return !!(data.goals_12_months && data.biggest_need);
      case 3: return !!(data.biggest_strengths && data.biggest_blockers);
      case 4: return !!(data.building_toward && data.why_now);
      default: return false;
    }
  };

  const handleSubmit = () => {
    navigate('/demo-results', { state: { intakeData: data } });
  };

  const currentSection = SECTIONS[step];
  const SectionIcon = currentSection.icon;

  return (
    <LightAssessmentShell>
      <div className="min-h-screen flex flex-col">
        {/* Demo Showcase Links */}
        <div className="border-b border-border bg-card/80">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="flex items-center gap-2 py-2.5 overflow-x-auto scrollbar-hide">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest whitespace-nowrap mr-1">Explore:</span>
              {[
                { label: 'Lab', href: 'https://lab.ebw.one', icon: ExternalLink, external: true },
                { label: 'Wallet', href: '/wallet', icon: Wallet },
                { label: 'My Badge', href: '/demo-results', icon: Award },
                { label: 'Community', href: '/community', icon: Users },
                { label: 'ONE Board', href: '/one-board', icon: LayoutGrid },
                { label: 'ONE TV', href: '/onetv-schedule', icon: Tv },
                { label: 'ONE You', href: '/for-you', icon: UserCircle },
              ].map(link => (
                link.external ? (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border border-border bg-background text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
                  >
                    <link.icon className="w-3.5 h-3.5" />
                    {link.label}
                  </a>
                ) : (
                  <button
                    key={link.label}
                    onClick={() => navigate(link.href)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border border-border bg-background text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
                  >
                    <link.icon className="w-3.5 h-3.5" />
                    {link.label}
                  </button>
                )
              ))}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-muted">
          <div
            className="h-1 bg-primary transition-all duration-500 ease-out"
            style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }}
          />
        </div>

        {/* Section tabs */}
        <div className="border-b border-border bg-card">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="flex items-center gap-1 py-3 overflow-x-auto">
              {SECTIONS.map((s, i) => {
                const Icon = s.icon;
                const isActive = i === step;
                const isComplete = i < step;
                return (
                  <button
                    key={s.id}
                    onClick={() => i <= step && setStep(i)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : isComplete
                        ? 'bg-muted text-foreground cursor-pointer'
                        : 'text-muted-foreground cursor-default'
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Icon className="w-3.5 h-3.5" />
                    )}
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Form content */}
        <div className="flex-1 container mx-auto px-4 max-w-3xl py-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <SectionIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Section {currentSection.number} of {SECTIONS.length}
                </p>
                <h1 className="text-2xl font-bold text-foreground">{currentSection.label}</h1>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Section 1: Identity */}
            {step === 0 && (
              <>
                <FieldGroup label="Your Name" required>
                  <Input value={data.name} onChange={e => update('name', e.target.value)} placeholder="Full name" />
                </FieldGroup>
                <FieldGroup label="Company / Business Name" required>
                  <Input value={data.company} onChange={e => update('company', e.target.value)} placeholder="Your company or venture" />
                </FieldGroup>
                <FieldGroup label="Headline" hint="One line that describes what you do" required>
                  <Input value={data.headline} onChange={e => update('headline', e.target.value)} placeholder="e.g. Serial entrepreneur building boutique resort experiences" />
                </FieldGroup>
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldGroup label="Industry">
                    <Input value={data.industry} onChange={e => update('industry', e.target.value)} placeholder="e.g. Hospitality, SaaS, CPG" />
                  </FieldGroup>
                  <FieldGroup label="Location">
                    <Input value={data.location} onChange={e => update('location', e.target.value)} placeholder="City, State" />
                  </FieldGroup>
                </div>
              </>
            )}

            {/* Section 2: Business */}
            {step === 1 && (
              <>
                <FieldGroup label="What do you do?" required>
                  <Textarea value={data.what_you_do} onChange={e => update('what_you_do', e.target.value)} placeholder="Describe your business in 2-3 sentences" rows={3} />
                </FieldGroup>
                <FieldGroup label="What problem do you solve?">
                  <Textarea value={data.problem_you_solve} onChange={e => update('problem_you_solve', e.target.value)} placeholder="What gap exists and how do you fill it?" rows={3} />
                </FieldGroup>
                <FieldGroup label="What stage are you in?" required>
                  <Select value={data.stage} onValueChange={v => update('stage', v)}>
                    <SelectTrigger><SelectValue placeholder="Select your stage" /></SelectTrigger>
                    <SelectContent>
                      {STAGE_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>
                <div className="grid sm:grid-cols-2 gap-4">
                  <FieldGroup label="Revenue model">
                    <Input value={data.revenue_model} onChange={e => update('revenue_model', e.target.value)} placeholder="e.g. SaaS, Membership, Product" />
                  </FieldGroup>
                  <FieldGroup label="Current traction">
                    <Input value={data.current_traction} onChange={e => update('current_traction', e.target.value)} placeholder="e.g. 300 customers, $40K MRR" />
                  </FieldGroup>
                </div>
              </>
            )}

            {/* Section 3: Goals */}
            {step === 2 && (
              <>
                <FieldGroup label="What do you want in the next 12 months?" required>
                  <Textarea value={data.goals_12_months} onChange={e => update('goals_12_months', e.target.value)} placeholder="What are your top goals for the next year?" rows={3} />
                </FieldGroup>
                <FieldGroup label="What do you need most right now?" required>
                  <Textarea value={data.biggest_need} onChange={e => update('biggest_need', e.target.value)} placeholder="What's the #1 thing that would move the needle?" rows={2} />
                </FieldGroup>
                <FieldGroup label="Type of support needed" hint="Select all that apply">
                  <div className="flex flex-wrap gap-2">
                    {NEED_OPTIONS.map(need => (
                      <button
                        key={need}
                        onClick={() => toggleNeed(need)}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                          data.need_type.includes(need)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-foreground border-border hover:border-primary/50'
                        }`}
                      >
                        {need}
                      </button>
                    ))}
                  </div>
                </FieldGroup>
              </>
            )}

            {/* Section 4: Strengths & Gaps */}
            {step === 3 && (
              <>
                <FieldGroup label="Biggest strengths" required>
                  <Textarea value={data.biggest_strengths} onChange={e => update('biggest_strengths', e.target.value)} placeholder="What are you really good at? What's your superpower?" rows={3} />
                </FieldGroup>
                <FieldGroup label="Biggest blockers" required>
                  <Textarea value={data.biggest_blockers} onChange={e => update('biggest_blockers', e.target.value)} placeholder="What's standing in the way of growth?" rows={3} />
                </FieldGroup>
                <FieldGroup label="What has been hardest?">
                  <Textarea value={data.hardest_part} onChange={e => update('hardest_part', e.target.value)} placeholder="The biggest challenge you've faced on this journey" rows={3} />
                </FieldGroup>
              </>
            )}

            {/* Section 5: Vision */}
            {step === 4 && (
              <>
                <FieldGroup label="What are you building toward?" required>
                  <Textarea value={data.building_toward} onChange={e => update('building_toward', e.target.value)} placeholder="The big picture — where is this all going?" rows={4} />
                </FieldGroup>
                <FieldGroup label="Why now?" required>
                  <Textarea value={data.why_now} onChange={e => update('why_now', e.target.value)} placeholder="What makes this the right moment to push forward?" rows={3} />
                </FieldGroup>
              </>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="border-t border-border bg-card">
          <div className="container mx-auto px-4 max-w-3xl py-4 flex justify-between">
            <Button
              variant="ghost"
              onClick={() => step > 0 ? setStep(step - 1) : navigate('/')}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> {step === 0 ? 'Home' : 'Back'}
            </Button>

            {step < SECTIONS.length - 1 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="gap-2"
              >
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed()}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                Generate My Snapshot <Sparkles className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </LightAssessmentShell>
  );
}

// ─── Field group helper ──────────────────────────────────────────────────────

function FieldGroup({ label, hint, required, children }: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  );
}
