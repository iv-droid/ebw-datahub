import { SpiderChart } from './SpiderChart';
import { 
  DimensionScore, 
  FOUNDER_DIMENSIONS, 
  BUSINESS_DIMENSIONS,
  FounderAssessmentScores,
  BusinessAssessmentScores 
} from '@/types/spiderGraph';

interface AssessmentRadarChartsProps {
  founderScores: FounderAssessmentScores;
  businessScores: BusinessAssessmentScores;
  className?: string;
}

// Convert founder scores object to chart data
const founderScoresToData = (scores: FounderAssessmentScores): DimensionScore[] => {
  return [
    { dimension: 'Participant Profile', score: scores.participantProfile, fullMark: 100 },
    { dimension: 'Your Vision', score: scores.yourVision, fullMark: 100 },
    { dimension: 'Deal Maker Mindset', score: scores.dealMakerMindset, fullMark: 100 },
    { dimension: 'Current Business State', score: scores.currentBusinessState, fullMark: 100 },
    { dimension: 'Current Access Level', score: scores.currentAccessLevel, fullMark: 100 },
    { dimension: 'Business Experience', score: scores.currentBusinessExperience, fullMark: 100 },
    { dimension: 'Stakeholder Experience', score: scores.experienceWithStakeholders, fullMark: 100 },
    { dimension: 'Ideal Growth Candidates', score: scores.idealCandidatesForGrowth, fullMark: 100 },
    { dimension: 'Personal Development', score: scores.personalDevelopment, fullMark: 100 },
    { dimension: 'Coachability', score: scores.coachability, fullMark: 100 },
    { dimension: 'Business Development', score: scores.businessDevelopment, fullMark: 100 },
    { dimension: 'Financial Goals', score: scores.financialGoals, fullMark: 100 },
    { dimension: 'Financial Accountability', score: scores.ownershipFinancialAccountability, fullMark: 100 },
    { dimension: 'Game Plan', score: scores.gamePlan, fullMark: 100 },
  ];
};

// Convert business scores object to chart data
const businessScoresToData = (scores: BusinessAssessmentScores): DimensionScore[] => {
  return [
    { dimension: 'Problem & Opportunity', score: scores.problemAndOpportunity, fullMark: 100 },
    { dimension: 'Market Size', score: scores.marketSize, fullMark: 100 },
    { dimension: 'Product Offering', score: scores.productOffering, fullMark: 100 },
    { dimension: 'Business Model', score: scores.businessModel, fullMark: 100 },
    { dimension: 'Market Adoption', score: scores.marketAdoption, fullMark: 100 },
    { dimension: 'Competitor Knowledge', score: scores.competitorKnowledge, fullMark: 100 },
    { dimension: 'Competitive Advantage', score: scores.competitiveAdvantage, fullMark: 100 },
    { dimension: 'Execution Ability', score: scores.executionAbility, fullMark: 100 },
    { dimension: 'Capital Utilization', score: scores.capitalUtilization, fullMark: 100 },
  ];
};

export const AssessmentRadarCharts = ({ 
  founderScores, 
  businessScores,
  className = ''
}: AssessmentRadarChartsProps) => {
  const founderData = founderScoresToData(founderScores);
  const businessData = businessScoresToData(businessScores);
  
  return (
    <div className={`space-y-8 ${className}`}>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Your Assessment Results</h2>
        <p className="text-slate-600">
          These charts show your strengths and areas for growth across key business dimensions.
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <SpiderChart 
          data={founderData} 
          title="Founder Assessment"
        />
        <SpiderChart 
          data={businessData} 
          title="Business Assessment"
        />
      </div>
      
      {/* Summary Stats */}
      <div className="bg-slate-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Key Insights</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-slate-700 mb-2">Top Strengths</h4>
            <ul className="space-y-1">
              {[...founderData, ...businessData]
                .filter(d => d.score >= 70)
                .sort((a, b) => b.score - a.score)
                .slice(0, 5)
                .map((d, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-slate-600">{d.dimension}</span>
                    <span className="ml-auto font-medium text-green-600">{d.score}%</span>
                  </li>
                ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-slate-700 mb-2">Areas to Develop</h4>
            <ul className="space-y-1">
              {[...founderData, ...businessData]
                .filter(d => d.score < 50)
                .sort((a, b) => a.score - b.score)
                .slice(0, 5)
                .map((d, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className={`w-2 h-2 rounded-full ${d.score < 40 ? 'bg-red-500' : 'bg-orange-500'}`} />
                    <span className="text-slate-600">{d.dimension}</span>
                    <span className={`ml-auto font-medium ${d.score < 40 ? 'text-red-600' : 'text-orange-600'}`}>
                      {d.score}%
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// Example/demo data for testing
export const DEMO_FOUNDER_SCORES: FounderAssessmentScores = {
  participantProfile: 100,
  yourVision: 85,
  dealMakerMindset: 100,
  currentBusinessState: 29,
  currentAccessLevel: 61,
  currentBusinessExperience: 32,
  experienceWithStakeholders: 20,
  idealCandidatesForGrowth: 30,
  personalDevelopment: 98,
  coachability: 100,
  businessDevelopment: 75,
  financialGoals: 50,
  ownershipFinancialAccountability: 80,
  gamePlan: 59,
};

export const DEMO_BUSINESS_SCORES: BusinessAssessmentScores = {
  problemAndOpportunity: 100,
  marketSize: 60,
  productOffering: 100,
  businessModel: 30,
  marketAdoption: 40,
  competitorKnowledge: 50,
  competitiveAdvantage: 50,
  executionAbility: 50,
  capitalUtilization: 50,
};
