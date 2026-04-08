import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Sparkles, Target, TrendingUp, Award } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface AssessmentInsightsProps {
  userId: string;
}

export const AssessmentInsights = ({ userId }: AssessmentInsightsProps) => {
  const { data: assessment, isLoading } = useQuery({
    queryKey: ['assessment-data', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('assessment_data')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-5 animate-pulse shadow-sm">
        <div className="h-6 bg-gray-100 rounded w-1/3 mb-4" />
        <div className="h-4 bg-gray-100 rounded w-full mb-2" />
        <div className="h-4 bg-gray-100 rounded w-2/3" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="bg-gradient-to-br from-[hsl(173,80%,45%)]/10 to-[hsl(262,83%,58%)]/10 border border-[hsl(173,80%,45%)]/20 rounded-xl p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-[hsl(173,80%,45%)]/20">
            <Sparkles className="w-6 h-6 text-[hsl(173,80%,45%)]" />
          </div>
          <div>
            <h4 className="font-semibold text-base mb-1 text-gray-900">Complete Your Assessment</h4>
            <p className="text-sm text-gray-600 mb-3">
              Take the EBW assessment to unlock personalized insights, matched mentors, and your certification badge.
            </p>
            <a 
              href="https://one.ebwnetworks.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[hsl(173,80%,45%)] hover:underline"
            >
              Start Assessment →
            </a>
          </div>
        </div>
      </div>
    );
  }

  const overallScore = assessment.overall_score || 0;
  const scoreColor = overallScore >= 80 ? 'text-green-600' : overallScore >= 60 ? 'text-[hsl(24,95%,53%)]' : 'text-[hsl(173,80%,45%)]';

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-base flex items-center gap-2 text-gray-900">
          <Award className="w-5 h-5 text-[hsl(173,80%,45%)]" />
          Your Assessment Insights
        </h4>
        {overallScore >= 70 && (
          <span className="px-3 py-1 rounded-full bg-[hsl(173,80%,45%)]/10 text-[hsl(173,80%,45%)] text-xs font-medium">
            Certified
          </span>
        )}
      </div>

      {/* Overall Score */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-500">Overall Score</span>
          <span className={`font-bold ${scoreColor}`}>{overallScore}%</span>
        </div>
        <Progress value={overallScore} className="h-2" />
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <MetricCard 
          label="Vision" 
          value={assessment.vision_score} 
          icon={Target}
        />
        <MetricCard 
          label="Deal Maker" 
          value={assessment.deal_maker_score} 
          icon={TrendingUp}
        />
      </div>

      {/* Headline or Vision Statement */}
      {assessment.headline && (
        <div className="pt-3 border-t border-gray-200">
          <p className="text-sm text-gray-600 italic">"{assessment.headline}"</p>
        </div>
      )}

      {/* Strengths */}
      {assessment.strengths && assessment.strengths.length > 0 && (
        <div className="pt-3 mt-3 border-t border-gray-200">
          <p className="text-xs text-gray-500 mb-2">Your Strengths</p>
          <div className="flex flex-wrap gap-1.5">
            {assessment.strengths.slice(0, 3).map((strength, i) => (
              <span key={i} className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs">
                {strength}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Growth Areas */}
      {assessment.growth_areas && assessment.growth_areas.length > 0 && (
        <div className="pt-3 mt-3 border-t border-gray-200">
          <p className="text-xs text-gray-500 mb-2">Growth Areas</p>
          <div className="flex flex-wrap gap-1.5">
            {assessment.growth_areas.slice(0, 3).map((area, i) => (
              <span key={i} className="px-2 py-0.5 rounded-full bg-[hsl(24,95%,53%)]/10 text-[hsl(24,95%,53%)] text-xs">
                {area}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MetricCard = ({ 
  label, 
  value, 
  icon: Icon 
}: { 
  label: string; 
  value: number | null; 
  icon: React.ElementType;
}) => {
  const displayValue = value || 0;
  
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-3.5 h-3.5 text-gray-500" />
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-gray-900">{displayValue}%</span>
        <Progress value={displayValue} className="h-1.5 flex-1" />
      </div>
    </div>
  );
};
