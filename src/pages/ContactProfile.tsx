import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, MapPin, Building2, Briefcase, Globe, Linkedin, ArrowLeft, MessageSquare, Send } from 'lucide-react';
import { InlineSignUp } from '@/components/community/InlineSignUp';

export default function ContactProfile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [contact, setContact] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      fetchContact();
      fetchReviews();
    }
  }, [id]);

  const fetchContact = async () => {
    const { data } = await supabase
      .from('hub_contacts')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    setContact(data);
    setLoading(false);
  };

  const fetchReviews = async () => {
    if (!id) return;
    // Search reviews by company_name matching this contact's name or firm_name
    const { data: contactData } = await supabase
      .from('hub_contacts')
      .select('name, firm_name, company')
      .eq('id', id)
      .maybeSingle();

    if (!contactData) return;

    const searchTerms = [contactData.name, contactData.firm_name, contactData.company].filter(Boolean);
    if (searchTerms.length === 0) return;

    // Get reviews matching any of the contact's identifiers
    const { data } = await supabase
      .from('community_reviews')
      .select('*')
      .eq('status', 'approved')
      .or(searchTerms.map(t => `company_name.ilike.%${t}%`).join(','))
      .order('created_at', { ascending: false });

    setReviews(data || []);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="min-h-screen bg-background">
        <InnerPageHeader title="Profile Not Found" subtitle="This contact could not be found" icon={<Building2 className="w-4 h-4" />} />
        <div className="text-center py-16">
          <Link to="/women-helping-women" className="text-ebw-hotpink font-semibold hover:underline">← Back to Reviews</Link>
        </div>
      </div>
    );
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.overall_rating, 0) / reviews.length).toFixed(1)
    : null;

  const formatCheckSize = (min: number | null, max: number | null) => {
    const fmt = (n: number) => n >= 1000000 ? `$${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`;
    if (min && max) return `${fmt(min)} – ${fmt(max)}`;
    if (max) return `Up to ${fmt(max)}`;
    if (min) return `From ${fmt(min)}`;
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-ebw-charcoal via-ebw-charcoal/95 to-ebw-hotpink/20 text-white">
        <div className="max-w-5xl mx-auto px-6 md:px-12 py-16 md:py-24">
          <Link to="/women-helping-women" className="inline-flex items-center gap-1 text-white/60 hover:text-white text-sm mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Reviews
          </Link>
          <div className="flex flex-col md:flex-row items-start gap-8">
            <div className="w-24 h-24 rounded-full bg-ebw-hotpink/20 border-2 border-ebw-hotpink/40 flex items-center justify-center flex-shrink-0">
              <span className="font-display font-black text-3xl text-ebw-hotpink">
                {contact.name?.charAt(0)?.toUpperCase() || '?'}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="font-serif italic text-3xl md:text-5xl font-bold mb-2">{contact.name}</h1>
              {contact.title && <p className="text-lg text-white/80 mb-1">{contact.title}</p>}
              {(contact.company || contact.firm_name) && (
                <p className="text-base text-white/60 flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> {contact.firm_name || contact.company}
                </p>
              )}
              <div className="flex flex-wrap gap-4 mt-4 text-sm text-white/70">
                {contact.contact_category && (
                  <span className="px-3 py-1 rounded-full bg-ebw-hotpink/20 text-ebw-hotpink font-medium capitalize">
                    {contact.contact_category.replace(/_/g, ' ')}
                  </span>
                )}
                {contact.type && (
                  <span className="px-3 py-1 rounded-full bg-white/10 capitalize">{contact.type.replace(/_/g, ' ')}</span>
                )}
              </div>
              {avgRating && (
                <div className="flex items-center gap-2 mt-4">
                  <div className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={`w-5 h-5 ${parseFloat(avgRating) >= s ? 'fill-amber-400 text-amber-400' : 'text-white/20'}`} />
                    ))}
                  </div>
                  <span className="text-white/80 font-medium">{avgRating}</span>
                  <span className="text-white/50 text-sm">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <section className="max-w-5xl mx-auto px-6 md:px-12 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {(contact.industries?.length > 0 || contact.focus_areas?.length > 0) && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-display font-bold text-sm uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" /> Focus Areas
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[...(contact.focus_areas || []), ...(contact.industries || [])].map((area: string, i: number) => (
                    <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">{area}</span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {formatCheckSize(contact.check_size_min, contact.check_size_max) && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-display font-bold text-sm uppercase tracking-wide text-muted-foreground mb-3">💰 Check Size</h3>
                <p className="text-xl font-bold text-foreground">{formatCheckSize(contact.check_size_min, contact.check_size_max)}</p>
                {contact.investment_stages?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {contact.investment_stages.map((s: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground capitalize">{s}</span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {(contact.linkedin_url) && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-display font-bold text-sm uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Links
                </h3>
                {contact.linkedin_url && (
                  <a href={contact.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ebw-hotpink hover:underline text-sm">
                    <Linkedin className="w-4 h-4" /> LinkedIn Profile
                  </a>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Perplexity Summary */}
        {contact.perplexity_summary && (
          <Card className="mb-12">
            <CardContent className="p-6">
              <h3 className="font-display font-bold text-lg mb-3">About</h3>
              <p className="text-muted-foreground leading-relaxed">{contact.perplexity_summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Reviews Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-black text-2xl uppercase tracking-wide flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-ebw-hotpink" /> Community Reviews
            </h3>
            {user && (
              <Link to={`/women-helping-women?name=${encodeURIComponent(contact.name)}`}>
                <Button className="bg-ebw-hotpink hover:bg-ebw-hotpink/90 text-primary-foreground font-display font-bold rounded-full">
                  <Send className="w-4 h-4 mr-2" /> Write a Review
                </Button>
              </Link>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="text-center py-12 border rounded-xl bg-muted/20">
              <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">No reviews yet for {contact.name}.</p>
              {user ? (
                <Link to={`/women-helping-women?name=${encodeURIComponent(contact.name)}`}>
                  <Button variant="outline" className="rounded-full">Be the first to review</Button>
                </Link>
              ) : (
                <div className="max-w-sm mx-auto">
                  <InlineSignUp />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card key={review.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded">
                        {review.company_type?.replace(/_/g, ' ')}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${review.overall_rating >= s ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/20'}`} />
                        ))}
                      </div>
                    </div>
                    {review.rating_reason && <p className="text-sm text-foreground mb-3">{review.rating_reason}</p>}
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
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
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border text-xs text-muted-foreground">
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
