import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useAssessmentCheckout } from '@/hooks/useAssessmentCheckout';
import { AssessmentConfirmDialog } from '@/components/AssessmentConfirmDialog';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { Button } from '@/components/ui/button';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { MentorIVChat } from '@/components/dashboard/MentorIVChat';
import { MembershipGate } from '@/components/membership/MembershipGate';
import { 
  FileText, 
  Download, 
  RefreshCw, 
  Sparkles, 
  TrendingUp, 
  Calendar,
  AlertCircle,
  ArrowRight,
  Coins,
  Bell
} from 'lucide-react';
import { toast } from 'sonner';

interface AssessmentData {
  id: string;
  overall_score: number | null;
  pdf_filename: string | null;
  pdf_url: string | null;
  business_name: string | null;
  headline: string | null;
  strengths: string[] | null;
  growth_areas: string[] | null;
  created_at: string;
  completed_at: string | null;
}

interface NetworkProfile {
  display_name: string | null;
  display_badge_level: string | null;
  display_belt_color: string | null;
  user_type: string | null;
  certification_status: string | null;
}

// Preview component for non-members
const BlueprintPreview = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30">
    <div className="h-16" />
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your ONE Signal & Badge</h2>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full" />
            <div>
              <div className="h-5 w-32 bg-gray-200 rounded mb-2" />
              <div className="h-4 w-24 bg-gray-100 rounded" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Personalized Assessment</h2>
          <div className="bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-orange-200 rounded mx-auto mb-4" />
            <div className="h-5 w-40 bg-gray-200 rounded mx-auto" />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl p-6 text-white">
        <div className="h-6 w-64 bg-white/20 rounded mb-3" />
        <div className="h-4 w-full max-w-md bg-white/20 rounded" />
      </div>
    </div>
  </div>
);

function BlueprintContent() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [profile, setProfile] = useState<NetworkProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>('');
  const assessmentCheckout = useAssessmentCheckout();
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch all data in parallel
        const [profileRes, networkRes, assessmentRes, nameRes] = await Promise.all([
          supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
          supabase.from('network_profiles').select('*').eq('user_id', user.id).maybeSingle(),
          supabase.from('assessment_data').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
          supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
        ]);

        if (networkRes.data) {
          setProfile(networkRes.data);
        }

        if (assessmentRes.data) {
          setAssessment(assessmentRes.data);
        }

        if (nameRes.data?.full_name) {
          setUserName(nameRes.data.full_name.split(' ')[0]);
        }
      } catch (error) {
        console.error('Error fetching blueprint data:', error);
        toast.error('Failed to load your Blueprint');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleDownloadPdf = () => {
    if (assessment?.pdf_filename) {
      // Use the public assessment documents folder
      const pdfPath = `/assessment-documents/${assessment.pdf_filename.toLowerCase().replace(/\s+/g, '-')}`;
      window.open(pdfPath, '_blank');
    } else {
      toast.info('Your personalized assessment PDF will be available after your full assessment is processed.');
    }
  };

  const getEntrepreneurType = (userType: string | null): "First Time" | "Serial" | "Proven" | "Executive Turned" => {
    const typeMap: Record<string, "First Time" | "Serial" | "Proven" | "Executive Turned"> = {
      'entrepreneur_first_time': 'First Time',
      'entrepreneur_serial': 'Serial',
      'entrepreneur_proven': 'Proven',
      'entrepreneur_executive': 'Executive Turned',
    };
    return typeMap[userType || ''] || 'First Time';
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-card-orange border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your ONE Blueprint...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30">
      <InnerPageHeader title="My ONE Blueprint" subtitle="Your personalized roadmap to success" icon={<FileText className="w-4 h-4 text-primary" />} />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Badge & Assessment Cover Section */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Badge Display */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your ONE Signal & Badge</h2>
            <div className="flex items-center gap-6">
              <div className="flex-shrink-0">
              <BadgeDisplay 
                  currentLevel="blue"
                  pastHighestLevel="black"
                  entrepreneurType="Serial"
                  size="lg"
                />
              </div>
              <div>
                <p className="font-medium text-gray-900">{profile?.display_name || userName || 'Member'}</p>
                <p className="text-sm text-gray-600 capitalize">{profile?.display_badge_level || 'Rising'} • {profile?.display_belt_color || 'Yellow'} Belt</p>
                <p className="text-xs text-gray-500 mt-1 capitalize">{profile?.certification_status || 'General'} Member</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Your badge reflects your current stage in the entrepreneurial journey. It evolves as you grow!
            </p>
          </div>

          {/* Assessment PDF Cover */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Personalized Assessment</h2>
            
            {/* Renewal Date Notice */}
            {assessment?.completed_at && (
              <div className="mb-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
                <p className="text-sm font-medium text-gray-900">
                  Your ONEBlueprint and ONE Badge is valid for a year through{' '}
                  <span className="text-card-orange font-bold">
                    {new Date(new Date(assessment.completed_at).setFullYear(new Date(assessment.completed_at).getFullYear() + 1)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                </p>
                <button 
                  onClick={() => navigate('/accountability-partner')}
                  className="mt-2 text-sm text-card-teal hover:text-card-teal/80 underline flex items-center gap-1 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  Click here to schedule auto reminders to update your Blueprint and ONE Badge
                </button>
              </div>
            )}
            
            <button 
              onClick={handleDownloadPdf}
              className="w-full group"
            >
              <div className="bg-gradient-to-br from-card-orange/10 to-card-orange/5 border-2 border-dashed border-card-orange/30 rounded-xl p-8 text-center hover:border-card-orange/60 hover:from-card-orange/20 transition-all">
                <FileText className="w-16 h-16 mx-auto text-card-orange mb-4 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-gray-900">
                  {assessment?.pdf_filename || 'EBW ONE Assessment'}
                </p>
                <p className="text-sm text-gray-600 mt-1">Click to view your full assessment</p>
                {assessment?.overall_score && (
                  <div className="mt-4 inline-block px-4 py-1.5 bg-card-orange/20 rounded-full">
                    <span className="text-sm font-medium text-card-orange">Score: {assessment.overall_score}%</span>
                  </div>
                )}
              </div>
            </button>
            <Button 
              onClick={handleDownloadPdf}
              className="w-full mt-4 bg-card-orange hover:bg-card-orange/90"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Full Assessment PDF
            </Button>
          </div>
        </div>

        {/* CTA for Full Assessment */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
            <div>
              <p className="text-lg font-semibold text-gray-900">
                Ready to {assessment ? 'Retake' : 'Take'} your Full Assessment to create Your ONEBlueprint & Updated ONEBadge?
              </p>
              <button 
                onClick={() => navigate('/assessment/prep')}
                className="mt-2 text-card-teal hover:text-card-teal/80 font-medium underline transition-colors inline-block"
              >
                Click here to get started →
              </button>
              <p className="text-xs text-gray-500 mt-3">
                Assessments are provided annually as part of your paid membership. You can upgrade and/or use BANXX credits to retake anytime throughout the year.
              </p>
            </div>
            <Button 
              className="bg-card-teal hover:bg-card-teal/90 whitespace-nowrap flex-shrink-0"
              onClick={assessmentCheckout.initiateCheckout}
              disabled={assessmentCheckout.loading}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              {assessment ? 'Retake' : 'Take'} Assessment
            </Button>
          </div>
        </div>

        {/* Update Progress Action */}
        <div className="bg-gradient-to-r from-card-teal to-card-teal/80 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-2">Keep Us Abreast of Your Developments</h3>
              <p className="text-white/90 mb-4">
                Update your progress as often as you like throughout the year. This information will be updated in your profile and will inform projects you're building in the Build section.
              </p>
              <Button 
                variant="secondary" 
                className="bg-white text-card-teal hover:bg-white/90"
                onClick={() => navigate('/builder')}
              >
                Update My Progress
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Mentor IV Section */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[hsl(173,80%,45%)]" />
              Ask Mentor IV
            </h2>
            <MentorIVChat userName={userName} />
            <div className="mt-4 bg-gradient-to-r from-[hsl(173,80%,45%)]/10 to-transparent rounded-xl p-4 border border-[hsl(173,80%,45%)]/20">
              <p className="text-sm text-gray-700">
                <strong>Mentor IV can help you:</strong>
              </p>
              <ul className="text-sm text-gray-600 mt-2 space-y-1">
                <li>• Identify areas to improve based on your assessment</li>
                <li>• Suggest projects to build and grow your capacity</li>
                <li>• Amplify your profile, presence, marketing & sales</li>
                <li>• Create strategies for your next breakthrough</li>
              </ul>
            </div>
          </div>

          {/* Upgrade & Renewal Info */}
          <div className="space-y-4">
            {/* Annual Renewal */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-amber-100 rounded-xl">
                  <Calendar className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Annual Blueprint Upgrade Required</h3>
                  {assessment?.completed_at && (
                    <div className="mt-2 px-3 py-1.5 bg-amber-100 rounded-lg inline-block">
                      <p className="text-sm font-medium text-amber-800">
                        Due: {new Date(new Date(assessment.completed_at).setFullYear(new Date(assessment.completed_at).getFullYear() + 1)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  )}
                  <p className="text-sm text-gray-600 mt-2">
                    Your ONE Blueprint must be updated at least once a year. This ensures:
                  </p>
                  <ul className="text-sm text-gray-600 mt-2 space-y-1">
                    <li>• <strong>Current Support:</strong> We know where you are with current information</li>
                    <li>• <strong>AI Guidance:</strong> Mentor IV can support you with accurate data</li>
                    <li>• <strong>Your Signal:</strong> Your ONE Signal & Badge reflects your true stage</li>
                  </ul>
                  <p className="text-xs text-gray-500 mt-3 italic">
                    📬 We'll send you reminders at 60, 30, 15, 3, 2, and 1 day(s) before your renewal date.
                  </p>
                </div>
              </div>
            </div>

            {/* Breakthrough Upgrade */}
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-200 p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-purple-100 rounded-xl">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Had a Breakthrough?</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    In the event you have a breakthrough during the year—a big sale, crossing into another Level, raising money—you can upgrade and retake the Assessment at any time!
                  </p>
                  <div className="flex items-center gap-2 mt-3 text-sm text-purple-700">
                    <Coins className="w-4 h-4" />
                    <span>Use BANXX credits for anytime upgrades</span>
                  </div>
                </div>
              </div>
              <Button 
                className="w-full mt-4 bg-purple-600 hover:bg-purple-700"
                onClick={assessmentCheckout.initiateCheckout}
                disabled={assessmentCheckout.loading}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retake Full Assessment
              </Button>
            </div>

            {/* Info Alert */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Your Blueprint Powers Everything</p>
                  <p className="mt-1 text-blue-700">
                    The art and science behind your ONE Signal & Badge comes directly from your Blueprint assessment. Keep it current to maximize your network presence and opportunities.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Assessment Strengths & Growth Areas */}
        {(assessment?.strengths?.length || assessment?.growth_areas?.length) && (
          <div className="grid md:grid-cols-2 gap-6">
            {assessment?.strengths?.length && (
              <div className="bg-green-50 rounded-2xl border border-green-200 p-6">
                <h3 className="font-semibold text-green-900 mb-3">Your Strengths</h3>
                <ul className="space-y-2">
                  {assessment.strengths.slice(0, 5).map((strength, i) => (
                    <li key={i} className="text-sm text-green-800 flex items-start gap-2">
                      <span className="text-green-600">✓</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {assessment?.growth_areas?.length && (
              <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
                <h3 className="font-semibold text-amber-900 mb-3">Growth Opportunities</h3>
                <ul className="space-y-2">
                  {assessment.growth_areas.slice(0, 5).map((area, i) => (
                    <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                      <span className="text-amber-600">→</span>
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>

      <AssessmentConfirmDialog
        open={assessmentCheckout.showConfirm}
        onOpenChange={assessmentCheckout.setShowConfirm}
        onConfirm={assessmentCheckout.processCheckout}
        isGoldPlus={assessmentCheckout.isGoldPlus}
        adjustedPrice={assessmentCheckout.adjustedPrice}
      />
    </div>
  );
}

export default function Blueprint() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-card-orange border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <MembershipGate
      featureName="ONE Blueprint"
      gateTitle="Unlock Your ONE Blueprint"
      gateDescription="Access your personalized roadmap, badge, assessment scores, and growth recommendations with a paid membership."
      previewContent={<BlueprintPreview />}
      showHeader={true}
    >
      <BlueprintContent />
    </MembershipGate>
  );
}
