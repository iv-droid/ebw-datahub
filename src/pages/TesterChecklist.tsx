import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Video, Upload, Send, CheckCircle2, Award, MessageSquare, Mail, Key } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { WistiaVideoUpload } from "@/components/tester/WistiaVideoUpload";
import { CreditClaimModal } from "@/components/tester/CreditClaimModal";
import { LinkAccountCard } from "@/components/tester/LinkAccountCard";
interface Tester {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  total_credits_earned: number;
  user_id: string | null;
}

interface Session {
  id: string;
  step_received: boolean;
  step_created_zoom: boolean;
  step_recorded: boolean;
  step_uploaded: boolean;
  step_submitted: boolean;
  credits_awarded: number;
  login_email_sent_at: string | null;
  completion_email_sent_at: string | null;
  tester_comments: string | null;
}

const steps = [
  {
    key: "step_received" as const,
    icon: CheckCircle2,
    title: "I've received the instructions",
    description: "I've reviewed the project link and understand what to test",
  },
  {
    key: "step_created_zoom" as const,
    icon: Video,
    title: "I'm recording my screen",
    description: "I'm using Zoom (or similar) to capture my screen and voice — no camera needed!",
  },
  {
    key: "step_recorded" as const,
    icon: Video,
    title: "I've recorded my session",
    description: "I tested the system while sharing my real-time thoughts and reactions",
    hasAccessCodeRequest: true,
  },
  {
    key: "step_uploaded" as const,
    icon: Upload,
    title: "Video uploaded & confirmed",
    description: "Once you upload your video into your profile below and the video has been received on our end — this step will auto check that it is complete.",
    hasUpload: true,
  },
  {
    key: "step_submitted" as const,
    icon: Send,
    title: "All done!",
    description: "I've completed all testing steps",
  },
];

const TesterChecklist = () => {
  const { testerId } = useParams<{ testerId: string }>();
  const navigate = useNavigate();
  const [tester, setTester] = useState<Tester | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [pendingCredits, setPendingCredits] = useState(0);
  const [comments, setComments] = useState("");
  const [savingComments, setSavingComments] = useState(false);
  const [requestingCode, setRequestingCode] = useState(false);
  const [codeRequested, setCodeRequested] = useState(false);

  useEffect(() => {
    const init = async () => {
      const isAuthenticated = localStorage.getItem("tester_authenticated");
      const isAdmin = localStorage.getItem("tester_admin_authenticated") === "true";

      // Admin can access any profile
      if (isAdmin) {
        if (testerId) {
          fetchTesterData();
        }
        return;
      }

      if (!isAuthenticated) {
        navigate("/tester-portal");
        return;
      }

      // Back-compat: older sessions may not have tester_id stored yet.
      let loggedInTesterId = localStorage.getItem("tester_id");
      if (!loggedInTesterId) {
        const accessCodeId = localStorage.getItem("tester_access_code_id");
        if (accessCodeId) {
          const { data, error } = await supabase
            .from("tester_access_codes")
            .select("tester_id")
            .eq("id", accessCodeId)
            .maybeSingle();

          if (error) {
            console.error("Error resolving tester_id from access code:", error);
          }

          if (data?.tester_id) {
            loggedInTesterId = data.tester_id;
            localStorage.setItem("tester_id", loggedInTesterId);
          }
        }
      }

      if (!loggedInTesterId) {
        // If we can't resolve identity, force re-login.
        localStorage.removeItem("tester_authenticated");
        localStorage.removeItem("tester_access_code_id");
        localStorage.removeItem("tester_id");
        navigate("/tester-portal");
        return;
      }

      // Security: Ensure users can only access their own profile
      if (testerId && testerId !== loggedInTesterId) {
        console.warn("Access denied: Cannot view other tester profiles");
        navigate(`/tester-portal/tester/${loggedInTesterId}`);
        return;
      }

      if (testerId) {
        fetchTesterData();
      }
    };

    void init();
  }, [testerId, navigate]);

  const sendEmail = async (emailType: "login" | "completion", testerData: Tester, sessionData: Session) => {
    try {
      const { error } = await supabase.functions.invoke("send-tester-email", {
        body: {
          email_type: emailType,
          tester_id: testerData.id,
          tester_name: testerData.name,
          tester_email: testerData.email,
          session_id: sessionData.id,
        },
      });

      if (error) {
        console.error(`Error sending ${emailType} email:`, error);
      } else {
        console.log(`${emailType} email sent successfully`);
      }
    } catch (err) {
      console.error(`Failed to send ${emailType} email:`, err);
    }
  };

  const fetchTesterData = async () => {
    try {
      const { data: testerData, error: testerError } = await supabase
        .from("testers")
        .select("*")
        .eq("id", testerId)
        .single();

      if (testerError) throw testerError;
      setTester(testerData);

      // Get or create session
      let { data: sessionData, error: sessionError } = await supabase
        .from("tester_sessions")
        .select("*")
        .eq("tester_id", testerId)
        .maybeSingle();

      if (sessionError) throw sessionError;

      // Create session if it doesn't exist
      let isNewSession = false;
      if (!sessionData) {
        const { data: newSession, error: createError } = await supabase
          .from("tester_sessions")
          .insert({ tester_id: testerId })
          .select()
          .single();

        if (createError) throw createError;
        sessionData = newSession;
        isNewSession = true;
      }

      setSession(sessionData as Session);
      // Load existing comments
      if (sessionData?.tester_comments) {
        setComments(sessionData.tester_comments);
      }

      // Send welcome email if not already sent
      if (sessionData && !sessionData.login_email_sent_at) {
        sendEmail("login", testerData, sessionData as Session);
        // Update local state to prevent re-sending
        setSession((prev) => prev ? { ...prev, login_email_sent_at: new Date().toISOString() } : prev);
      }
    } catch (error) {
      console.error("Error fetching tester data:", error);
      navigate("/tester-portal/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleStepToggle = async (stepKey: keyof Session) => {
    if (!session || updating) return;
    if (typeof session[stepKey] !== "boolean") return;

    setUpdating(true);
    const newValue = !session[stepKey];

    try {
      const updateData: Record<string, any> = {
        [stepKey]: newValue,
      };

      if (stepKey === "step_submitted") {
        updateData.submitted_at = newValue ? new Date().toISOString() : null;
      }

      const { error } = await supabase
        .from("tester_sessions")
        .update(updateData)
        .eq("id", session.id);

      if (error) throw error;

      const updatedSession = { ...session, ...updateData };
      setSession(updatedSession);

      // Send completion email when submitted
      if (stepKey === "step_submitted" && newValue && tester && !session.completion_email_sent_at) {
        sendEmail("completion", tester, updatedSession);
        setSession((prev) => prev ? { ...prev, completion_email_sent_at: new Date().toISOString() } : prev);
      }

      // Show the credit claim modal when step_submitted is checked
      if (stepKey === "step_submitted" && newValue) {
        setPendingCredits(25);
        setShowClaimModal(true);
      }
    } catch (error) {
      console.error("Error updating progress:", error);
      toast({
        title: "Error",
        description: "Failed to update progress. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleClaimCredits = async () => {
    if (!session || !tester) return;

    try {
      // Update session with credits awarded
      const { error: sessionError } = await supabase
        .from("tester_sessions")
        .update({ credits_awarded: pendingCredits })
        .eq("id", session.id);

      if (sessionError) throw sessionError;

      // Update tester's total credits earned
      const { error: testerError } = await supabase
        .from("testers")
        .update({ 
          total_credits_earned: (tester.total_credits_earned || 0) + pendingCredits 
        })
        .eq("id", tester.id);

      if (testerError) throw testerError;

      // If tester has a linked user account, add credits to their BANXX wallet
      if (tester.user_id) {
        // Add credits to wallet balance
        const { error: walletError } = await supabase
          .from("wallet_balances")
          .update({ 
            credits: supabase.rpc ? undefined : pendingCredits, // Will use raw SQL below
          })
          .eq("user_id", tester.user_id);

        // Use RPC or direct update for incrementing credits
        const { data: currentWallet } = await supabase
          .from("wallet_balances")
          .select("credits, lifetime_credits")
          .eq("user_id", tester.user_id)
          .single();

        if (currentWallet) {
          await supabase
            .from("wallet_balances")
            .update({ 
              credits: (currentWallet.credits || 0) + pendingCredits,
              lifetime_credits: (currentWallet.lifetime_credits || 0) + pendingCredits,
            })
            .eq("user_id", tester.user_id);
        }

        // Create wallet transaction record
        await supabase
          .from("wallet_transactions")
          .insert({
            user_id: tester.user_id,
            type: "credit",
            amount: 0,
            credits: pendingCredits,
            description: `Tester reward - Session completed 🎮`,
            reference_type: "tester_session",
            reference_id: session.id,
            claimed: true,
            claimed_at: new Date().toISOString(),
          });
      }

      // Update local state
      setSession((prev) => prev ? { ...prev, credits_awarded: pendingCredits } : prev);
      setTester((prev) => prev ? { 
        ...prev, 
        total_credits_earned: (prev.total_credits_earned || 0) + pendingCredits 
      } : prev);

      const walletMessage = tester.user_id 
        ? "Credits added to your BANXX wallet!" 
        : "Credits added! Link your account to see them in your wallet.";

      toast({
        title: "🎉 Credits claimed!",
        description: walletMessage,
      });
    } catch (error) {
      console.error("Error claiming credits:", error);
      toast({
        title: "Error",
        description: "Failed to claim credits. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleSaveComments = async () => {
    if (!session) return;
    
    setSavingComments(true);
    try {
      const { error } = await supabase
        .from("tester_sessions")
        .update({ tester_comments: comments })
        .eq("id", session.id);

      if (error) throw error;

      setSession((prev) => prev ? { ...prev, tester_comments: comments } : prev);
      
      toast({
        title: "💬 Comments saved!",
        description: "Your feedback has been recorded. Thank you!",
      });
    } catch (error) {
      console.error("Error saving comments:", error);
      toast({
        title: "Error",
        description: "Failed to save comments. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSavingComments(false);
    }
  };

  const handleRequestAccessCode = async () => {
    if (!tester || requestingCode) return;
    
    setRequestingCode(true);
    try {
      // The access code is stored as a secret in the edge function
      // We just trigger the email - the edge function handles the code
      const { error } = await supabase.functions.invoke("send-tester-email", {
        body: {
          email_type: "access_code",
          tester_id: tester.id,
          tester_name: tester.name,
          tester_email: tester.email,
          session_id: session?.id,
        },
      });

      if (error) throw error;

      setCodeRequested(true);
      toast({
        title: "📧 Access code sent!",
        description: "Check your email for the access code. Keep recording!",
      });
    } catch (error: any) {
      console.error("Error requesting access code:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send access code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRequestingCode(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!tester || !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Tester not found</div>
      </div>
    );
  }

  const initials = tester.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const allComplete = session.step_submitted;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <Button
            variant="ghost"
            onClick={() => navigate("/tester-portal/dashboard")}
            className="mb-4 gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>

          {/* Tester Info */}
          <div className="bg-card border border-border rounded-2xl p-6 flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={tester.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground">{tester.name}</h2>
              <p className="text-muted-foreground text-sm">{tester.email}</p>
            </div>
            {allComplete && (
              <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full">
                <Award className="w-5 h-5" />
                <span className="font-semibold">+25 Credits!</span>
              </div>
            )}
          </div>

          {/* Link Account Card */}
          <LinkAccountCard
            testerId={tester.id}
            testerEmail={tester.email}
            isLinked={!!tester.user_id}
            onLinked={(userId) => setTester(prev => prev ? { ...prev, user_id: userId } : prev)}
          />
        </div>

        {/* Checklist */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">
            Your Testing Checklist
          </h3>

          <div className="space-y-4">
            {steps.map((step, index) => {
              const isChecked = session[step.key] === true;
              const StepIcon = step.icon;
              const hasUpload = 'hasUpload' in step && step.hasUpload;
              const hasAccessCodeRequest = 'hasAccessCodeRequest' in step && step.hasAccessCodeRequest;

              return (
                <div key={step.key} className="space-y-3">
                  <div
                    onClick={() => !hasUpload && handleStepToggle(step.key)}
                    className={`
                      flex items-start gap-4 p-4 rounded-xl border transition-all
                      ${hasUpload ? '' : 'cursor-pointer'}
                      ${isChecked 
                        ? "bg-primary/5 border-primary/30" 
                        : "bg-background border-border hover:border-primary/30"
                      }
                    `}
                  >
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => handleStepToggle(step.key)}
                      className="mt-1 w-6 h-6"
                      disabled={updating || hasUpload}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <StepIcon className={`w-4 h-4 ${isChecked ? "text-primary" : "text-muted-foreground"}`} />
                        <span className="text-xs font-medium text-muted-foreground">
                          Step {index + 1}
                        </span>
                      </div>
                      <h4 className={`font-semibold ${isChecked ? "text-primary" : "text-foreground"}`}>
                        {step.title}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  
                  {/* Access Code Request for Step 3 */}
                  {hasAccessCodeRequest && (
                    <div className="ml-10 p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-xl border border-amber-200 dark:border-amber-800">
                      <div className="flex items-start gap-3 mb-3">
                        <Key className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                        <div>
                          <h5 className="font-semibold text-amber-800 dark:text-amber-200 text-sm">
                            Ready to enter the portal?
                          </h5>
                          <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                            Make sure your Zoom is recording the ebw.one page, then click below to receive your access code via email.
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={handleRequestAccessCode}
                        disabled={requestingCode || codeRequested}
                        className="w-full gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                      >
                        {requestingCode ? (
                          <>Sending...</>
                        ) : codeRequested ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Code Sent! Check Your Email
                          </>
                        ) : (
                          <>
                            <Mail className="w-4 h-4" />
                            I'm Ready! Email Me My Access Code
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                  
                  {/* Wistia upload for step 4 */}
                  {hasUpload && tester && session && (
                    <div className="ml-10 p-4 bg-muted/30 rounded-xl border border-border">
                      <WistiaVideoUpload
                        testerId={tester.id}
                        testerName={tester.name}
                        testerEmail={tester.email}
                        sessionId={session.id}
                        onUploadComplete={() => {
                          // Auto-check the upload step when video is uploaded
                          if (!session.step_uploaded) {
                            handleStepToggle("step_uploaded");
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Comments Section */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              Additional Comments & Feedback
            </h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Share any additional thoughts, suggestions, or feedback beyond what you captured in your video. This is optional but very helpful!
          </p>
          <Textarea
            placeholder="What did you love? What was confusing? Any bugs you noticed? Suggestions for improvement? Share anything here..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="min-h-[120px] mb-4"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {session.tester_comments === comments 
                ? "✓ Saved" 
                : comments.length > 0 
                  ? "Unsaved changes" 
                  : ""}
            </p>
            <Button
              onClick={handleSaveComments}
              disabled={savingComments || comments === (session.tester_comments || "")}
              className="gap-2"
            >
              {savingComments ? (
                <>Saving...</>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Feedback
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Credit Claim Modal */}
        <CreditClaimModal
          isOpen={showClaimModal}
          onClose={() => setShowClaimModal(false)}
          creditsAmount={pendingCredits}
          testerName={tester.name}
          onClaimCredits={handleClaimCredits}
        />
      </div>
    </div>
  );
};

export default TesterChecklist;
