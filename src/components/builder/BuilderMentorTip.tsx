import { useState, useEffect } from 'react';
import { MessageCircle, Sparkles, Loader2, Rocket, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

interface AssessmentData {
  headline?: string;
  strengths?: string[];
  growth_areas?: string[];
  overall_score?: number;
  badge_level?: string;
  belt_color?: string;
  the_one?: string;
  vision?: string;
  goals_12_months?: string;
}

interface BuilderMentorTipProps {
  userId?: string;
  userName?: string;
}

export const BuilderMentorTip = ({ userId, userName }: BuilderMentorTipProps) => {
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tip, setTip] = useState<string>('');

  useEffect(() => {
    if (userId) {
      fetchAssessmentData();
    }
  }, [userId]);

  const fetchAssessmentData = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('assessment_data')
        .select('headline, strengths, growth_areas, overall_score, the_one, vision, goals_12_months')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) throw error;
      
      if (data) {
        setAssessment(data);
        generateTip(data);
      } else {
        setTip(getDefaultTip());
      }
    } catch (err) {
      console.error('Error fetching assessment:', err);
      setTip(getDefaultTip());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultTip = () => {
    return "Your profile is your first impression. Let's knock this out of the park to help maximize your growth!";
  };

  const generateTip = (data: AssessmentData) => {
    const name = userName || 'there';
    
    // Generate personalized encouragement based on assessment data
    if (data.strengths && data.strengths.length > 0) {
      const strength = data.strengths[0];
      setTip(`Hey ${name}! Your assessment shows "${strength}" as a key strength. Let's make sure your bio highlights this - it's what makes you unique in the network!`);
    } else if (data.the_one) {
      setTip(`${name}, remember your ONE thing: "${data.the_one}". Let that shine through in every part of your profile!`);
    } else if (data.goals_12_months) {
      setTip(`${name}, with your 12-month goal in mind, a strong profile helps you attract the right connections to make it happen!`);
    } else if (data.vision) {
      setTip(`${name}, your vision is powerful. Your profile is how the network discovers you - let's make it reflect that vision!`);
    } else if (data.headline) {
      setTip(`${name}, your headline "${data.headline}" is great! Now let's make sure your bio and credentials reinforce that positioning.`);
    } else {
      setTip(`${name}, your profile is your first impression. Let's knock this out of the park to help maximize your growth!`);
    }
  };

  if (loading) {
    return (
      <div className="bg-[hsl(174,42%,41%)]/10 border-2 border-[hsl(174,42%,41%)]/30 rounded-xl p-4 flex items-center gap-3">
        <Loader2 className="w-5 h-5 text-[hsl(174,42%,41%)] animate-spin" />
        <span className="text-gray-600 text-sm">Loading your personalized tips...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mentor IV Tip */}
      <div className="bg-[hsl(174,42%,41%)]/10 border-2 border-[hsl(174,42%,41%)]/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[hsl(174,42%,41%)] flex items-center justify-center flex-shrink-0">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-gray-900 text-sm">Mentor IV</span>
              <Sparkles className="w-4 h-4 text-[hsl(174,42%,41%)]" />
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">{tip}</p>
            
            {assessment?.strengths && assessment.strengths.length > 1 && (
              <div className="mt-3 pt-3 border-t border-[hsl(174,42%,41%)]/20">
                <p className="text-xs text-gray-500 mb-2">Your top strengths from your assessment:</p>
                <div className="flex flex-wrap gap-1">
                  {assessment.strengths.slice(0, 3).map((strength, i) => (
                    <span key={i} className="px-2 py-0.5 bg-[hsl(174,42%,41%)]/20 text-[hsl(174,42%,35%)] rounded text-xs font-medium">
                      {strength}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Federated Enterprise Upgrade Prompt */}
      <div className="bg-gradient-to-r from-[hsl(24,95%,53%)]/10 to-[hsl(24,95%,65%)]/10 border-2 border-[hsl(24,95%,53%)]/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[hsl(24,95%,53%)] flex items-center justify-center flex-shrink-0">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-gray-900 text-sm">Ready for More?</span>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed mb-3">
              Love the possibility of your profile and your ONE Badge and all the places it can take you?! 
              Let's keep building your dream, impact, value creation and wealth into the world — with your 
              own domain, integrated booking, Stripe payments and more.
            </p>
            <p className="text-gray-700 text-sm leading-relaxed mb-3">
              We handle the tech. <strong>Mentor IV</strong> is your ride-or-die mentor and guide while 
              <strong> EBW's got your back</strong> so you can focus on what you do best — Being the ONE 
              you are called to be!
            </p>
            <p className="text-gray-600 text-xs mb-3 italic">
              Free to keep going, upgrade for the capacity you need.
            </p>
            <Button 
              size="sm" 
              className="gap-2 bg-[hsl(24,95%,53%)] hover:bg-[hsl(24,95%,45%)] text-white font-semibold"
              onClick={() => window.open('mailto:support@ebwnetworks.com?subject=Let%27s%20Go%21%20-%20Expert%20Website%20Upgrade', '_blank')}
            >
              <Rocket className="w-4 h-4" />
              Let's Go!
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
