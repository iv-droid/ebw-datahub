import { useEffect, useState } from 'react';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  Bug, Lightbulb, Users, FlaskConical, Wrench, Tv,
  MessageSquareHeart, CheckCircle2, Clock, ChevronDown, ChevronUp, MapPin, BookOpen
} from 'lucide-react';

const FEEDBACK_TYPES = [
  { value: 'bug_report', label: 'Bug Report', icon: Bug, color: 'text-red-500', desc: 'Something broken or not working right', banxx: 10 },
  { value: 'feature_request', label: 'Feature Request', icon: Lightbulb, color: 'text-amber-500', desc: 'An idea to make EBW.ONE better', banxx: 10 },
  { value: 'match_feedback', label: 'Match Feedback', icon: Users, color: 'text-ebw-hotpink', desc: 'Feedback on a match or recommendation', banxx: 15 },
  { value: 'volunteer_test', label: 'Volunteer to Test', icon: FlaskConical, color: 'text-ebw-teal', desc: 'Help us test new features', banxx: 25 },
  { value: 'volunteer_build', label: 'Volunteer to Help Build', icon: Wrench, color: 'text-ebw-blue', desc: 'Looking for experts in Canva, OpenClaw, Profile Builders (for other members), and help onboarding to Stripe (everything is automated with IV but in case someone needs help)', banxx: 30 },
  { value: 'onetv_host', label: 'Volunteer to Help on ONE TV', icon: Tv, color: 'text-ebw-orange', desc: 'Help facilitate behind the scenes for Hosts while they are ON AIR', banxx: 20 },
  { value: 'onetv_greeter', label: 'Volunteer as a Greeter', icon: MessageSquareHeart, color: 'text-purple-500', desc: 'Host Meet & Greet sessions on ONE TV (45 min per session)', banxx: 15 },
  { value: 'ebw_chapter', label: 'Start an EBW Chapter', icon: MapPin, color: 'text-emerald-500', desc: 'Interested in launching an EBW Chapter in your city or region', banxx: 0 },
  { value: 'book_tour', label: 'Host a Book Tour Stop', icon: BookOpen, color: 'text-sky-500', desc: 'Host a "Be The ONE" Book Tour stop in your city', banxx: 0 },
] as const;

type FeedbackType = typeof FEEDBACK_TYPES[number]['value'];

const STATUS_BADGES: Record<string, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' },
  reviewed: { label: 'Reviewed', className: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  in_progress: { label: 'In Progress', className: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' },
  resolved: { label: 'Resolved', className: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' },
  archived: { label: 'Archived', className: 'bg-muted text-muted-foreground' },
};

export default function Feedback() {
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState<FeedbackType | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [pageUrl, setPageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mySubmissions, setMySubmissions] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) fetchMySubmissions();
  }, [user]);

  const fetchMySubmissions = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('community_feedback')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setMySubmissions(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedType) return;

    setSubmitting(true);
    const { error } = await supabase.from('community_feedback').insert({
      user_id: user.id,
      feedback_type: selectedType,
      subject: subject.trim(),
      description: description.trim(),
      severity: selectedType === 'bug_report' ? severity : null,
      page_url: pageUrl.trim() || null,
      metadata: {},
    });

    setSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      // Award tiered BANXX based on feedback type (skip if 0)
      const selectedMeta = FEEDBACK_TYPES.find(t => t.value === selectedType);
      const creditsToAward = selectedMeta?.banxx || 0;
      if (creditsToAward > 0) {
        await supabase.from('wallet_transactions' as any).insert({
          user_id: user.id,
          type: 'credit',
          amount: 0,
          credits: creditsToAward,
          description: `Founding Tester feedback: ${selectedType?.replace('_', ' ')}`,
          reference_type: 'feedback_submission',
          claimed: false,
        });
      }
      setSubmitted(true);
      toast({ title: creditsToAward > 0 ? `🎉 Thank you! +${creditsToAward} BANXX` : '🎉 Thank you!', description: creditsToAward > 0 ? `Your feedback has been submitted and you earned ${creditsToAward} BANXX!` : 'Your interest has been submitted. We\'ll follow up!' });
      fetchMySubmissions();
    }
  };

  const resetForm = () => {
    setSelectedType(null);
    setSubject('');
    setDescription('');
    setSeverity('medium');
    setPageUrl('');
    setSubmitted(false);
  };

  const selectedMeta = FEEDBACK_TYPES.find(t => t.value === selectedType);

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <InnerPageHeader
        title="Help Improve EBW.ONE"
        subtitle="Your feedback shapes the future of the platform — and earns you Founding Tester recognition"
        icon={<MessageSquareHeart className="w-4 h-4 text-ebw-hotpink" />}
      />

      <section className="py-12 px-6 md:px-12">
        <div className="max-w-3xl mx-auto">

          {!user && (
            <Card className="border-2 border-ebw-hotpink/20 text-center py-12">
              <CardContent>
                <p className="text-muted-foreground mb-4">Please sign in to submit feedback.</p>
                <a href="/auth">
                  <Button className="bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground rounded-full font-display font-bold">
                    Sign In
                  </Button>
                </a>
              </CardContent>
            </Card>
          )}

          {user && submitted && (
            <Card className="border-2 border-green-200 dark:border-green-800 text-center py-12">
              <CardContent className="space-y-4">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
                <h2 className="font-display font-bold text-2xl">Thank You, Founding Tester!</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Your feedback is invaluable. We review every submission and will follow up as needed.
                </p>
                <div className="flex gap-3 justify-center pt-4">
                  <Button onClick={resetForm} className="bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground rounded-full font-display font-bold">
                    Submit Another
                  </Button>
                  <Button variant="outline" onClick={() => setShowHistory(true)} className="rounded-full">
                    View My Submissions
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {user && !submitted && (
            <>
              {/* Type Selection */}
              {!selectedType && (
                <div>
                  <h2 className="font-display font-black text-xl uppercase tracking-wide text-center mb-8">
                    What would you like to share?
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {FEEDBACK_TYPES.map((type) => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={type.value}
                          onClick={() => setSelectedType(type.value)}
                          className="group text-left p-5 rounded-xl border-2 border-border hover:border-ebw-hotpink/50 bg-card hover:bg-ebw-hotpink/5 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <Icon className={`w-6 h-6 ${type.color} flex-shrink-0 mt-0.5`} />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <p className="font-display font-bold text-foreground group-hover:text-ebw-hotpink transition-colors">
                                  {type.label}
                                </p>
                                {type.banxx > 0 && (
                                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                    +{type.banxx} BANXX
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mt-0.5">{type.desc}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Form */}
              {selectedType && selectedMeta && (
                <Card className="border-2 border-ebw-hotpink/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-display text-xl flex items-center gap-2">
                        <selectedMeta.icon className={`w-5 h-5 ${selectedMeta.color}`} />
                        {selectedMeta.label}
                      </CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedType(null)} className="text-muted-foreground">
                        ← Change type
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="space-y-2">
                        <Label>Subject *</Label>
                        <Input
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder={
                            selectedType === 'bug_report' ? 'Brief description of the issue' :
                            selectedType === 'feature_request' ? 'Your feature idea in one line' :
                            selectedType === 'match_feedback' ? 'Which match or recommendation?' :
                            selectedType === 'volunteer_test' ? 'What areas can you help test?' :
                            selectedType === 'volunteer_build' ? 'What skills can you contribute?' :
                            'What type of show would you like to host?'
                          }
                          required
                          maxLength={200}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Details *</Label>
                        <Textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder={
                            selectedType === 'bug_report' ? 'Steps to reproduce, what you expected vs. what happened...' :
                            selectedType === 'feature_request' ? 'Describe the feature and how it would help you...' :
                            selectedType === 'match_feedback' ? 'How was the match? Was it relevant? What could be better?' :
                            selectedType === 'volunteer_test' ? 'Your availability, devices you use, areas of expertise...' :
                            selectedType === 'volunteer_build' ? 'Your skills, portfolio links, how you\'d like to contribute...' :
                            'Your show concept, target audience, experience with hosting...'
                          }
                          required
                          rows={5}
                          maxLength={2000}
                        />
                      </div>

                      {selectedType === 'bug_report' && (
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Severity</Label>
                            <select
                              value={severity}
                              onChange={(e) => setSeverity(e.target.value)}
                              className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                            >
                              <option value="low">Low — cosmetic / minor</option>
                              <option value="medium">Medium — affects usability</option>
                              <option value="high">High — blocking a feature</option>
                              <option value="critical">Critical — can't use platform</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label>Page URL (optional)</Label>
                            <Input
                              value={pageUrl}
                              onChange={(e) => setPageUrl(e.target.value)}
                              placeholder="/dashboard or full URL"
                            />
                          </div>
                        </div>
                      )}

                      <Button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground font-display font-bold rounded-full py-6 text-lg"
                      >
                        {submitting ? 'Submitting...' : 'Submit Feedback'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Submission History */}
          {user && mySubmissions.length > 0 && (
            <div className="mt-12">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 font-display font-bold text-lg text-foreground mb-4 hover:text-ebw-hotpink transition-colors"
              >
                {showHistory ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                My Submissions ({mySubmissions.length})
              </button>

              {showHistory && (
                <div className="space-y-3">
                  {mySubmissions.map((item) => {
                    const typeMeta = FEEDBACK_TYPES.find(t => t.value === item.feedback_type);
                    const statusMeta = STATUS_BADGES[item.status] || STATUS_BADGES.new;
                    const Icon = typeMeta?.icon || MessageSquareHeart;
                    return (
                      <Card key={item.id} className="hover:shadow-sm transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <Icon className={`w-5 h-5 ${typeMeta?.color || 'text-muted-foreground'} flex-shrink-0 mt-0.5`} />
                              <div className="min-w-0">
                                <p className="font-display font-bold text-foreground truncate">{item.subject}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {typeMeta?.label} · {new Date(item.created_at).toLocaleDateString()}
                                </p>
                                {item.admin_notes && (
                                  <p className="text-sm text-ebw-teal mt-2 bg-ebw-teal/10 rounded-lg p-2">
                                    <strong>Admin response:</strong> {item.admin_notes}
                                  </p>
                                )}
                              </div>
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${statusMeta.className}`}>
                              {statusMeta.label}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
