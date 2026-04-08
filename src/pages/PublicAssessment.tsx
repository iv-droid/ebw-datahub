/**
 * PublicAssessment — Public-facing form for member assessments.
 * Accessible at /assess/:slug (no auth required).
 * Responses stored in member_assessment_responses.
 */

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Loader2, CheckCircle2, ArrowRight, ClipboardList, ExternalLink,
} from 'lucide-react';

interface Question {
  id: string;
  type: 'text' | 'textarea' | 'choice' | 'yes_no';
  label: string;
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

interface AssessmentData {
  id: string;
  title: string;
  description: string | null;
  questions: Question[];
  post_submit_message: string | null;
  post_submit_cta_text: string | null;
  post_submit_cta_url: string | null;
  owner_user_id: string;
  profile_id: string | null;
}

interface ProfileInfo {
  display_name: string;
  headline: string | null;
  photo_url: string | null;
  business_name: string | null;
}

export default function PublicAssessment() {
  const { slug } = useParams<{ slug: string }>();
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!slug) return;
    loadAssessment();
  }, [slug]);

  const loadAssessment = async () => {
    // Find the profile by display_name
    const { data: profileData } = await supabase
      .from('network_profiles')
      .select('id, display_name, bio, photo_url, business_name, user_id')
      .ilike('display_name', slug!)
      .maybeSingle();

    if (!profileData) {
      setLoading(false);
      return;
    }

    setProfile({
      display_name: profileData.display_name || slug!,
      headline: profileData.bio as string | null,
      photo_url: profileData.photo_url as string | null,
      business_name: profileData.business_name as string | null,
    });

    // Find active assessment for this profile
    const { data: assessmentData } = await supabase
      .from('member_assessments')
      .select('*')
      .eq('is_active', true)
      .or(`profile_id.eq.${profileData.id},owner_user_id.eq.${profileData.user_id}`)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (assessmentData) {
      setAssessment({
        ...assessmentData,
        questions: (assessmentData.questions as unknown as Question[]) || [],
      } as AssessmentData);
    }

    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!assessment) return;

    // Validate required fields
    const newErrors: Record<string, boolean> = {};
    assessment.questions.forEach(q => {
      if (q.required && (!answers[q.id] || !answers[q.id].trim())) {
        newErrors[q.id] = true;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    // Extract name and email from answers
    const nameQ = assessment.questions.find(q => q.label.toLowerCase().includes('name'));
    const emailQ = assessment.questions.find(q => q.label.toLowerCase().includes('email'));

    const { error } = await supabase
      .from('member_assessment_responses')
      .insert({
        assessment_id: assessment.id,
        owner_user_id: assessment.owner_user_id,
        respondent_name: nameQ ? answers[nameQ.id] : null,
        respondent_email: emailQ ? answers[emailQ.id] : null,
        responses: answers,
      });

    if (error) {
      console.error('Submit error:', error);
      toast.error('Failed to submit. Please try again.');
      setSubmitting(false);
      return;
    }

    // Increment response counter (best-effort)
    try {
      await supabase
        .from('member_assessments')
        .update({ total_responses: ((assessment as any).total_responses || 0) + 1 } as any)
        .eq('id', assessment.id);
    } catch { /* non-critical */ }

    setSubmitted(true);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3 max-w-sm">
          <ClipboardList className="w-10 h-10 text-muted-foreground mx-auto" />
          <h1 className="text-lg font-semibold text-foreground">Assessment Not Found</h1>
          <p className="text-sm text-muted-foreground">This assessment may not be available yet.</p>
          <Button variant="outline" asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Thank you screen
  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            {assessment.post_submit_message || 'Thank you!'}
          </h1>
          {assessment.post_submit_cta_text && assessment.post_submit_cta_url && (
            <Button asChild className="gap-2">
              <a href={assessment.post_submit_cta_url} target="_blank" rel="noopener noreferrer">
                {assessment.post_submit_cta_text} <ExternalLink className="w-4 h-4" />
              </a>
            </Button>
          )}
          {profile && (
            <p className="text-xs text-muted-foreground pt-4">
              Powered by{' '}
              <Link to={`/u/${profile.display_name}`} className="text-primary hover:underline">
                EBW.ONE
              </Link>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with branding */}
      <div className="border-b border-border/30 bg-card/50">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            {profile?.photo_url && (
              <img src={profile.photo_url} alt="" className="w-10 h-10 rounded-full object-cover" />
            )}
            <div>
              <p className="text-sm font-semibold text-foreground">
                {profile?.business_name || profile?.display_name}
              </p>
              {profile?.headline && (
                <p className="text-xs text-muted-foreground">{profile.headline}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Form */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="space-y-2 mb-8">
          <h1 className="text-2xl font-bold text-foreground">{assessment.title}</h1>
          {assessment.description && (
            <p className="text-sm text-muted-foreground">{assessment.description}</p>
          )}
        </div>

        <div className="space-y-6">
          {assessment.questions.map((q, idx) => (
            <div key={q.id} className="space-y-2">
              <label className="text-sm font-medium text-foreground block">
                {idx + 1}. {q.label}
                {q.required && <span className="text-destructive ml-1">*</span>}
              </label>

              {q.type === 'text' && (
                <Input
                  value={answers[q.id] || ''}
                  onChange={e => {
                    setAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
                    if (errors[q.id]) setErrors(prev => ({ ...prev, [q.id]: false }));
                  }}
                  placeholder={q.placeholder || ''}
                  className={`bg-background/50 ${errors[q.id] ? 'border-destructive' : ''}`}
                />
              )}

              {q.type === 'textarea' && (
                <Textarea
                  value={answers[q.id] || ''}
                  onChange={e => {
                    setAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
                    if (errors[q.id]) setErrors(prev => ({ ...prev, [q.id]: false }));
                  }}
                  placeholder={q.placeholder || ''}
                  className={`bg-background/50 min-h-[100px] ${errors[q.id] ? 'border-destructive' : ''}`}
                />
              )}

              {q.type === 'choice' && (
                <div className="space-y-2">
                  {(q.options || []).map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        answers[q.id] === opt
                          ? 'border-primary bg-primary/5'
                          : 'border-border/30 hover:border-primary/30'
                      } ${errors[q.id] ? 'border-destructive/50' : ''}`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => {
                          setAnswers(prev => ({ ...prev, [q.id]: opt }));
                          if (errors[q.id]) setErrors(prev => ({ ...prev, [q.id]: false }));
                        }}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        answers[q.id] === opt ? 'border-primary' : 'border-muted-foreground/40'
                      }`}>
                        {answers[q.id] === opt && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </div>
                      <span className="text-sm text-foreground">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.type === 'yes_no' && (
                <div className="flex gap-3">
                  {['Yes', 'Not at this time'].map(opt => (
                    <button
                      key={opt}
                      onClick={() => {
                        setAnswers(prev => ({ ...prev, [q.id]: opt }));
                        if (errors[q.id]) setErrors(prev => ({ ...prev, [q.id]: false }));
                      }}
                      className={`flex-1 py-3 px-4 rounded-lg border text-sm font-medium transition-all ${
                        answers[q.id] === opt
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border/30 text-muted-foreground hover:border-primary/30'
                      } ${errors[q.id] ? 'border-destructive/50' : ''}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="mt-8 pt-6 border-t border-border/30">
          <Button onClick={handleSubmit} disabled={submitting} className="w-full gap-2" size="lg">
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
            {submitting ? 'Submitting…' : 'Submit Assessment'}
          </Button>
        </div>

        {/* Powered by footer */}
        <div className="mt-8 text-center">
          <p className="text-[10px] text-muted-foreground">
            Powered by{' '}
            <Link to="/" className="text-primary hover:underline">EBW.ONE</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
