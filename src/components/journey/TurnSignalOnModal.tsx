import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sparkles, Users, KeyRound, Send, Loader2, CheckCircle, ArrowRight, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TurnSignalOnModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ActivationPath = 'request' | 'code' | null;

export const TurnSignalOnModal = ({ open, onOpenChange }: TurnSignalOnModalProps) => {
  const [activationPath, setActivationPath] = useState<ActivationPath>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleRequestInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      // Request invitation from EBW team
      const { data, error } = await supabase.functions.invoke("send-ambassador-invitation", {
        body: {
          requesterEmail: email.trim(),
          requesterName: name.trim(),
          ambassadorId: "ebw-team",
          ambassadorName: "EBW.ONE Team",
        },
      });

      if (error) throw error;

      setIsSuccess(true);
      toast.success("Your Signal is now ON! Check your email for next steps.");
    } catch (error: any) {
      console.error("Error requesting invitation:", error);
      toast.error("Failed to send request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      toast.error("Please enter an invitation code");
      return;
    }

    setIsSubmitting(true);

    try {
      const trimmedCode = code.trim().toUpperCase();
      
      if (trimmedCode === "ONEAMBASSADOR" || trimmedCode.length === 8) {
        sessionStorage.setItem("ebw_referral_code", trimmedCode);
        toast.success("Valid code! Your Signal is now ON!");
        window.location.href = "/auth?code=" + trimmedCode;
        onOpenChange(false);
        setCode("");
      } else {
        toast.error("Invalid invitation code. Please check and try again.");
      }
    } catch (error) {
      console.error("Error validating code:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setActivationPath(null);
    setName("");
    setEmail("");
    setCode("");
    setIsSuccess(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-center flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-orange-500" />
            Turn Your <span className="text-orange-500">ONE Signal</span> ON
          </DialogTitle>
          <DialogDescription className="text-center">
            Activate your signal to become part of the EBW.ONE ecosystem.
          </DialogDescription>
        </DialogHeader>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-orange-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Your Signal is ON!</h3>
              <p className="text-sm text-muted-foreground">
                You're now active in the EBW.ONE ecosystem. Check your email for your invitation code and next steps.
              </p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <p className="text-sm text-orange-800">
                <strong>Badge upgraded:</strong> White → Orange (Level 2)
              </p>
            </div>
            <Button onClick={handleClose} className="w-full bg-orange-500 hover:bg-orange-600">
              Got it!
            </Button>
          </div>
        ) : activationPath === null ? (
          <div className="space-y-6 py-4">
            {/* Explainer */}
            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">Two simple steps:</p>
                  <p><strong>Step 1:</strong> Create your ONE Signal by completing the Lite Assessment.</p>
                  <p><strong>Step 2:</strong> Turn it ON by requesting an invitation or entering an invite code.</p>
                  <p className="mt-2 italic">That's it. Once your signal is ON, you're active in the ecosystem.</p>
                </div>
              </div>
            </div>

            {/* Two Options */}
            <RadioGroup 
              value={activationPath || ""} 
              onValueChange={(val) => setActivationPath(val as ActivationPath)}
              className="space-y-3"
            >
              <label 
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                  "hover:border-orange-300 hover:bg-orange-50/50",
                  activationPath === 'request' && "border-orange-500 bg-orange-50"
                )}
              >
                <RadioGroupItem value="request" id="request" className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-5 h-5 text-orange-500" />
                    <span className="font-semibold">Request an Invitation</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Don't have a code yet? Request one from the EBW team and we'll connect you with a leader.
                  </p>
                </div>
              </label>

              <label 
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                  "hover:border-orange-300 hover:bg-orange-50/50",
                  activationPath === 'code' && "border-orange-500 bg-orange-50"
                )}
              >
                <RadioGroupItem value="code" id="code" className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <KeyRound className="w-5 h-5 text-orange-500" />
                    <span className="font-semibold">I Already Have an Invite Code</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Enter the code from your leader or ambassador to instantly activate and join their group.
                  </p>
                </div>
              </label>
            </RadioGroup>

            <Button 
              onClick={() => {}} 
              disabled={!activationPath}
              className="w-full bg-orange-500 hover:bg-orange-600 gap-2"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : activationPath === 'request' ? (
          <form onSubmit={handleRequestInvitation} className="space-y-4 py-4">
            <div className="flex items-center gap-2 mb-4">
              <button 
                type="button" 
                onClick={() => setActivationPath(null)}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Your Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-orange-500 hover:bg-orange-600 gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending Request...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Request Invitation
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              We'll email you an invitation code and connect you with a leader in the ecosystem.
            </p>
          </form>
        ) : (
          <form onSubmit={handleSubmitCode} className="space-y-4 py-4">
            <div className="flex items-center gap-2 mb-4">
              <button 
                type="button" 
                onClick={() => setActivationPath(null)}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="inviteCode">Invitation Code</Label>
              <Input
                id="inviteCode"
                type="text"
                placeholder="Enter your 8-character code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="text-center text-lg tracking-widest uppercase"
                maxLength={12}
                required
                disabled={isSubmitting}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-orange-500 hover:bg-orange-600 gap-2"
              disabled={isSubmitting || !code.trim()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Activate My Signal
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Your code connects you to the person who invited you and their home base group.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TurnSignalOnModal;
