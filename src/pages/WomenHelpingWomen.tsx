import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Heart, Star, Shield, AlertTriangle, Send, MessageSquare, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { InlineSignUp } from '@/components/community/InlineSignUp';

const STAR_LABELS = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={`w-8 h-8 ${(hover || value) >= star ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
          />
        </button>
      ))}
      {(hover || value) > 0 && (
        <span className="ml-2 text-sm font-medium text-muted-foreground">
          {STAR_LABELS[(hover || value) - 1]}
        </span>
      )}
    </div>
  );
}

export default function WomenHelpingWomen() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form state - pre-fill from URL param if coming from a contact profile
  const [companyName, setCompanyName] = useState(searchParams.get('name') || '');
  const [companyType, setCompanyType] = useState('investor');
  const [rating, setRating] = useState(0);
  const [ratingReason, setRatingReason] = useState('');
  const [positiveHighlight, setPositiveHighlight] = useState('');
  const [areaOfImprovement, setAreaOfImprovement] = useState('');
  const [experienceContext, setExperienceContext] = useState('');
  const [additionalComments, setAdditionalComments] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchReviews();
    // Auto-open form if name pre-filled
    if (searchParams.get('name') && user) setShowForm(true);
  }, []);

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('community_reviews')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    setReviews(data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: 'Please sign in', description: 'You must be logged in to submit a review.', variant: 'destructive' });
      return;
    }
    if (rating === 0) {
      toast({ title: 'Rating required', description: 'Please select a star rating.', variant: 'destructive' });
      return;
    }
    if (!companyName.trim()) {
      toast({ title: 'Company name required', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('community_reviews').insert({
      user_id: user.id,
      company_name: companyName.trim(),
      company_type: companyType,
      overall_rating: rating,
      rating_reason: ratingReason.trim() || null,
      positive_highlight: positiveHighlight.trim() || null,
      area_of_improvement: areaOfImprovement.trim() || null,
      experience_context: experienceContext.trim() || null,
      additional_comments: additionalComments.trim() || null,
      is_anonymous: isAnonymous,
      display_name: isAnonymous ? 'Anonymous Member' : (user.user_metadata?.full_name || 'EBW Member'),
    });

    setSubmitting(false);
    if (error) {
      toast({ title: 'Error submitting review', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: '✅ Review Submitted!', description: 'Your review will be visible after moderation and searchable in the Dashboard by name, location, and rating. Reviews also feed into OpenFundHers.ai & OpenFoundHers.ai.' });
      setShowForm(false);
      setCompanyName(''); setRating(0); setRatingReason(''); setPositiveHighlight('');
      setAreaOfImprovement(''); setExperienceContext(''); setAdditionalComments('');
      setIsAnonymous(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <InnerPageHeader
        title="Women Helping Women"
        subtitle="The Angie's List of Funders & Supporters of the $28 Trillion Economy"
        icon={<Heart className="w-4 h-4 text-ebw-hotpink" />}
      />

      {/* Hero */}
      <section className="py-16 px-6 md:px-12 bg-gradient-to-br from-ebw-hotpink/10 via-background to-ebw-orange/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-serif italic text-4xl md:text-5xl font-bold text-foreground mb-4" style={{ lineHeight: 1.1 }}>
            Read & Write Reviews
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
            Peer-to-peer insight and feedback on corporate and capital providers — featured on <a href="https://openfundhers.ai" target="_blank" rel="noopener noreferrer" className="text-ebw-hotpink font-semibold hover:underline">OpenFundHers.ai</a>. Help our sisters and innovators in business stand out on <a href="https://openfoundhers.ai" target="_blank" rel="noopener noreferrer" className="text-ebw-hotpink font-semibold hover:underline">OpenFoundHers.ai</a> to increase their profile, reach, and impact.
          </p>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-4 font-medium">
            Get trusted insight from the people driving <strong>80% of the global wallet spend</strong> so we can help deals that need to happen, <em>happen</em>.
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Your honest, constructive reviews shape the <strong>$28 trillion women's economy</strong> — amplifying transparency for women founders everywhere. All reviews are searchable in your <strong>Dashboard</strong> by name, location, star rating, and more — and cross-pollinate across our 30,000+ contact network on The ONE Board.
          </p>
          {user && (
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground font-display font-bold text-lg px-8 py-4 rounded-full"
            >
              <Send className="w-5 h-5 mr-2" />
              {showForm ? 'Close Form' : 'Write a Review'}
            </Button>
          )}
          {!user && (
            <InlineSignUp />
          )}
        </div>
      </section>

      {/* Code of Conduct */}
      <section className="py-10 px-6 md:px-12 bg-muted/30 border-y border-border">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-start gap-3 mb-4">
            <Shield className="w-6 h-6 text-ebw-teal flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-display font-black text-lg text-foreground uppercase tracking-wide mb-2">Community Code of Conduct</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Constructive feedback only.</strong> Reviews should help the community improve and grow — not tear anyone down.</li>
                <li>• <strong>Anonymous is OK</strong> — but accountability still applies. While you may post anonymously, EBW administration can identify reviewers through the backend when needed.</li>
                <li>• <strong>If a review is disputed</strong>, EBW will research and work with both parties to get to the truth.</li>
                <li>• <strong>Zero tolerance for bad-faith reviews.</strong> Any member found posting untruths or creating drama to harm others will be <span className="text-destructive font-semibold">permanently removed from the platform.</span></li>
              </ul>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground/70 mt-4 pt-3 border-t border-border">
            <AlertTriangle className="w-4 h-4" />
            <span>By submitting, you agree to our community standards and acknowledge that EBW reserves the right to moderate all content.</span>
          </div>
        </div>
      </section>

      {/* Review Form */}
      {showForm && user && (
        <section className="py-12 px-6 md:px-12">
          <Card className="max-w-3xl mx-auto border-2 border-ebw-hotpink/20">
            <CardHeader>
              <CardTitle className="font-display text-2xl flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-ebw-hotpink" />
                Write Your Review
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-base font-bold">I am writing a review on... *</Label>
                  <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Name of business, organization, or person" required />
                </div>

                <div className="space-y-2">
                  <Label>They are a(n)...</Label>
                  <select
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="investor">Investor / Funder / VC</option>
                    <option value="enterprise_leader">Enterprise Leader / Corporate</option>
                    <option value="government_leader">Government Leader</option>
                    <option value="innovator">Innovator / Founder</option>
                    <option value="accelerator">Accelerator / Incubator</option>
                    <option value="bank">Bank / Lender</option>
                    <option value="service_provider">Service Provider</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Overall Rating *</Label>
                  <StarRating value={rating} onChange={setRating} />
                </div>

                <div className="space-y-2">
                  <Label>Why did you give this rating?</Label>
                  <Textarea value={ratingReason} onChange={(e) => setRatingReason(e.target.value)} placeholder="Share your overall impression..." rows={3} />
                </div>

                <div className="space-y-2">
                  <Label>✨ Something positive about this company/firm</Label>
                  <Textarea value={positiveHighlight} onChange={(e) => setPositiveHighlight(e.target.value)} placeholder="What did they do well?" rows={3} />
                </div>

                <div className="space-y-2">
                  <Label>📈 An area of improvement</Label>
                  <Textarea value={areaOfImprovement} onChange={(e) => setAreaOfImprovement(e.target.value)} placeholder="What could be better?" rows={3} />
                </div>

                <div className="space-y-2">
                  <Label>🔍 What experience do you have with this company/firm?</Label>
                  <Textarea value={experienceContext} onChange={(e) => setExperienceContext(e.target.value)} placeholder="e.g. Applied for funding, worked with them as a client..." rows={3} />
                </div>

                <div className="space-y-2">
                  <Label>Any other comments?</Label>
                  <Textarea value={additionalComments} onChange={(e) => setAdditionalComments(e.target.value)} placeholder="Anything else the community should know?" rows={2} />
                </div>

                <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                  <input
                    type="checkbox"
                    id="anonymous"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded border-border"
                  />
                  <label htmlFor="anonymous" className="text-sm text-muted-foreground">
                    Post anonymously <span className="text-xs">(your identity is still visible to EBW admins for accountability)</span>
                  </label>
                </div>

                <Button type="submit" disabled={submitting} className="w-full bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground font-display font-bold rounded-full py-6 text-lg">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Approved Reviews */}
      <section className="py-12 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">
          <h3 className="font-display font-black text-2xl text-foreground mb-8 uppercase tracking-wide text-center">
            Community Reviews
          </h3>
          {loading ? (
            <p className="text-center text-muted-foreground">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No reviews yet. Be the first to share your experience!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <Card key={review.id} className="border hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-display font-bold text-lg text-foreground">{review.company_name}</h4>
                        <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded">
                          {review.company_type?.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-4 h-4 ${review.overall_rating >= s ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/20'}`} />
                        ))}
                      </div>
                    </div>
                    {review.rating_reason && <p className="text-sm text-foreground mb-3">{review.rating_reason}</p>}
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      {review.positive_highlight && (
                        <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-3">
                          <p className="font-semibold text-green-700 dark:text-green-400 text-xs mb-1">✨ Positive</p>
                          <p className="text-muted-foreground">{review.positive_highlight}</p>
                        </div>
                      )}
                      {review.area_of_improvement && (
                        <div className="bg-amber-50 dark:bg-amber-950/20 rounded-lg p-3">
                          <p className="font-semibold text-amber-700 dark:text-amber-400 text-xs mb-1">📈 Could Improve</p>
                          <p className="text-muted-foreground">{review.area_of_improvement}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-border text-xs text-muted-foreground">
                      <span>By {review.is_anonymous ? 'Anonymous Member' : (review.display_name || 'EBW Member')}</span>
                      <span>{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
