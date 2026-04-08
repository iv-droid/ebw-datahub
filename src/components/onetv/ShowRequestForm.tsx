import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Loader2, CheckCircle2, Calendar, Clock, Crown, Sparkles, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useCredits } from "@/hooks/useCredits";
import { useMembershipTier, MembershipTier } from "@/hooks/useMembershipTier";
import { HostingUpgradePrompt } from "./HostingUpgradePrompt";

interface ShowRequestFormProps {
  userId: string;
}

const FREQUENCY_OPTIONS = [
  { value: "weekly", label: "Weekly", tier: "black" as MembershipTier },
  { value: "bi-weekly", label: "Every 2 Weeks", tier: "black" as MembershipTier },
  { value: "monthly", label: "Monthly", tier: "rose" as MembershipTier },
  { value: "quarterly", label: "Quarterly", tier: "gold" as MembershipTier },
  { value: "yearly", label: "Yearly", tier: "gold" as MembershipTier },
  { value: "one-time", label: "One-Time Only", tier: "gold" as MembershipTier },
];

const DAY_OPTIONS = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

const TIME_OPTIONS = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
];

const FORMAT_OPTIONS = [
  { value: "zoom", label: "Zoom" },
  { value: "live_video", label: "Live Video" },
  { value: "other", label: "Other (specify in notes)" },
];

const TIER_ICONS: Record<MembershipTier, React.ReactNode> = {
  free: null,
  gold: <Crown className="w-3 h-3 text-yellow-500" />,
  rose: <Sparkles className="w-3 h-3 text-pink-500" />,
  black: <Zap className="w-3 h-3 text-gray-900" />,
};

const TIER_LABELS: Record<MembershipTier, string> = {
  free: '',
  gold: 'GOLD+',
  rose: 'ROSE+',
  black: 'BLACK',
};

export const ShowRequestForm = ({ userId }: ShowRequestFormProps) => {
  const { tier, loading: tierLoading, canHostFrequency, getRequiredTierForFrequency, getCreditCostForFrequency } = useMembershipTier();
  const { setShowUpgradePrompt: setGlobalUpgradePrompt } = useCredits();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPayingWithCredits, setIsPayingWithCredits] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [pendingFrequency, setPendingFrequency] = useState<string>("");
  const [paidWithCredits, setPaidWithCredits] = useState(false);
  const [creditsCharged, setCreditsCharged] = useState(0);
  const [formData, setFormData] = useState({
    topic: "",
    description: "",
    offering: "",
    frequency: "",
    proposedDay: "",
    proposedTime: "",
    preferredFormat: "zoom",
  });

  const handleFrequencyChange = (value: string) => {
    if (!canHostFrequency(value)) {
      // Show upgrade prompt
      setPendingFrequency(value);
      setShowUpgradePrompt(true);
    } else {
      setFormData({ ...formData, frequency: value });
      setPaidWithCredits(false);
      setCreditsCharged(0);
    }
  };

  const handleUpgradePromptClose = () => {
    setShowUpgradePrompt(false);
    setPendingFrequency("");
  };

  const handlePayWithCredits = async () => {
    setIsPayingWithCredits(true);
    
    try {
      const creditCost = getCreditCostForFrequency(pendingFrequency);
      
      // Call the spend-credits edge function
      const { data, error } = await supabase.functions.invoke('spend-credits', {
        body: {
          action: 'onetv_hosting',
          frequency: pendingFrequency,
          referenceType: 'show_request',
        },
      });

      if (error) {
        throw new Error(error.message || 'Failed to process credit payment');
      }

      if (!data.success) {
        if (data.error === 'Insufficient credits') {
          setGlobalUpgradePrompt(true);
          toast.error(`Insufficient credits. You have ${data.currentCredits} but need ${data.required} credits.`);
        } else {
          throw new Error(data.error || 'Credit payment failed');
        }
        return;
      }

      // Success! Update form state
      setFormData({ ...formData, frequency: pendingFrequency });
      setPaidWithCredits(true);
      setCreditsCharged(creditCost);
      setShowUpgradePrompt(false);
      toast.success(`Successfully paid ${creditCost} BANXX credits! Your new balance: ${data.newBalance}`);
      
    } catch (error: any) {
      console.error('Credit payment error:', error);
      toast.error(error.message || 'Failed to process credit payment');
    } finally {
      setIsPayingWithCredits(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.topic || !formData.description || !formData.offering || !formData.frequency) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Double-check tier validation before submit (unless already paid with credits)
    if (!paidWithCredits && !canHostFrequency(formData.frequency)) {
      setPendingFrequency(formData.frequency);
      setShowUpgradePrompt(true);
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('show_requests')
        .insert({
          user_id: userId,
          topic: formData.topic,
          description: formData.description,
          offering: formData.offering,
          frequency: formData.frequency,
          proposed_day: formData.proposedDay,
          proposed_time: formData.proposedTime,
          preferred_format: formData.preferredFormat,
          wants_to_list: true,
          wants_to_host: true,
          paid_with_credits: paidWithCredits,
          credits_charged: creditsCharged,
        });

      if (error) throw error;

      setIsSubmitted(true);
      toast.success("Show request submitted successfully!");
    } catch (error: any) {
      console.error("Error submitting show request:", error);
      toast.error(error.message || "Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card className="border-0 shadow-lg border-l-4 border-l-green-500">
        <CardContent className="p-8 text-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h3>
          <p className="text-gray-600 mb-4">
            Thank you for your interest in hosting on ONETV. Our team will review your request within 24-48 hours.
          </p>
          {paidWithCredits && (
            <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg mb-4">
              <p className="text-orange-800 text-sm">
                <strong>💰 {creditsCharged} BANXX credits</strong> have been charged for this hosting request.
              </p>
            </div>
          )}
          <div className="bg-blue-50 p-4 rounded-lg text-left">
            <h4 className="font-semibold text-blue-900 mb-2">What happens next?</h4>
            <ol className="text-blue-800 text-sm space-y-1">
              <li>1. Our team reviews your request against the current schedule</li>
              <li>2. You'll receive an email with approval, modifications, or feedback</li>
              <li>3. Once approved, we'll send you preparation materials (photo assets, Zoom setup, etc.)</li>
              <li>4. Your show is added to the ONETV schedule automatically</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Request to Host a Show
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Credit payment notice */}
            {paidWithCredits && (
              <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                <p className="text-green-800 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <strong>{creditsCharged} BANXX credits paid</strong> – You can now submit this {formData.frequency} hosting request!
                </p>
              </div>
            )}

            {/* Topic */}
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-gray-900 font-medium">
                What would you talk about/teach? *
              </Label>
              <Input
                id="topic"
                placeholder="e.g., Scaling Your Startup: Lessons from Raising $10M"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-gray-900 font-medium">
                Short description of what would be included *
              </Label>
              <Textarea
                id="description"
                placeholder="Describe the key points, takeaways, and value viewers will gain from your session..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                required
              />
            </div>

            {/* Offering */}
            <div className="space-y-2">
              <Label htmlFor="offering" className="text-gray-900 font-medium">
                What will you offer to viewers? *
              </Label>
              <Textarea
                id="offering"
                placeholder="e.g., Free consultation, downloadable template, exclusive discount on services..."
                value={formData.offering}
                onChange={(e) => setFormData({ ...formData, offering: e.target.value })}
                rows={3}
                required
              />
            </div>

            {/* Frequency */}
            <div className="space-y-2">
              <Label className="text-gray-900 font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                How often do you want to host? *
              </Label>
              <Select
                value={formData.frequency}
                onValueChange={handleFrequencyChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <span className="flex items-center gap-2">
                        {option.label}
                        {TIER_ICONS[option.tier] && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            {TIER_ICONS[option.tier]}
                            {TIER_LABELS[option.tier]}
                          </span>
                        )}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {tierLoading ? null : tier !== 'black' && (
                <p className="text-xs text-muted-foreground">
                  Your current tier: <span className="font-semibold uppercase">{tier}</span>
                </p>
              )}
            </div>

            {/* Proposed Day & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-900 font-medium">
                  Proposed Day (optional)
                </Label>
                <Select
                  value={formData.proposedDay}
                  onValueChange={(value) => setFormData({ ...formData, proposedDay: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a day" />
                  </SelectTrigger>
                  <SelectContent>
                    {DAY_OPTIONS.map((day) => (
                      <SelectItem key={day} value={day.toLowerCase()}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-900 font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Proposed Time (optional)
                </Label>
                <Select
                  value={formData.proposedTime}
                  onValueChange={(value) => setFormData({ ...formData, proposedTime: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a time (CT)" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_OPTIONS.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time} CT
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Preferred Format */}
            <div className="space-y-2">
              <Label className="text-gray-900 font-medium">
                Preferred Format
              </Label>
              <Select
                value={formData.preferredFormat}
                onValueChange={(value) => setFormData({ ...formData, preferredFormat: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  {FORMAT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Info Box */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">
                <strong>Note:</strong> All times are in Central Time (CT). Our team will work with you to find the best available slot that aligns with the current TV schedule. Once approved, you'll receive a preparation checklist including photo requirements, Zoom setup guide, and promotional materials.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Show Request
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Upgrade Prompt Dialog */}
      <HostingUpgradePrompt
        isOpen={showUpgradePrompt}
        onClose={handleUpgradePromptClose}
        currentTier={tier}
        requiredTier={getRequiredTierForFrequency(pendingFrequency)}
        selectedFrequency={pendingFrequency}
        creditCost={getCreditCostForFrequency(pendingFrequency)}
        onPayWithCredits={handlePayWithCredits}
        isProcessing={isPayingWithCredits}
      />
    </>
  );
};
