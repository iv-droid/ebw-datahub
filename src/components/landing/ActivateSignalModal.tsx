import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Send, Loader2, CheckCircle, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ActivateSignalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ModalView = 'activate' | 'request' | 'success';

export const ActivateSignalModal = ({ open, onOpenChange }: ActivateSignalModalProps) => {
  const [view, setView] = useState<ModalView>('activate');
  const [inviterName, setInviterName] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inviterName.trim()) {
      toast.error("Please enter the name of who invited you");
      return;
    }

    if (!invitationCode.trim()) {
      toast.error("Please enter your invitation code");
      return;
    }

    setIsSubmitting(true);

    try {
      const trimmedCode = invitationCode.trim().toUpperCase();
      
      // Validate code format (8 characters or special codes)
      if (trimmedCode === "ONEAMBASSADOR" || trimmedCode.length === 8) {
        // Store both the code and inviter name
        sessionStorage.setItem("ebw_referral_code", trimmedCode);
        sessionStorage.setItem("ebw_inviter_name", inviterName.trim());
        
        toast.success("Your Signal is now ON! Redirecting...");
        window.location.href = "/auth?code=" + trimmedCode;
        handleClose();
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

  const handleRequestInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!requesterName.trim() || !requesterEmail.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(requesterEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.functions.invoke("send-ambassador-invitation", {
        body: {
          requesterEmail: requesterEmail.trim(),
          requesterName: requesterName.trim(),
          ambassadorId: "ebw-team",
          ambassadorName: "EBW.ONE Team",
        },
      });

      if (error) throw error;

      setView('success');
      toast.success("Invitation request sent! Check your email.");
    } catch (error: any) {
      console.error("Error requesting invitation:", error);
      toast.error("Failed to send request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setView('activate');
    setInviterName("");
    setInvitationCode("");
    setRequesterName("");
    setRequesterEmail("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-center flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            {view === 'success' ? (
              <>Signal <span className="text-primary">Activated!</span></>
            ) : view === 'request' ? (
              <>Request an <span className="text-primary">Invitation</span></>
            ) : (
              <>Activate Your <span className="text-primary">ONE Signal</span></>
            )}
          </DialogTitle>
          {view === 'activate' && (
            <DialogDescription className="text-center">
              Enter the details from when you created your ONE Signal to turn it ON.
            </DialogDescription>
          )}
        </DialogHeader>

        {view === 'success' ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary/20 to-primary/30 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Invitation Request Sent!</h3>
              <p className="text-sm text-muted-foreground">
                Check your email for your invitation code and next steps to activate your Signal.
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm text-foreground">
                Once you receive your code, come back here to complete activation.
              </p>
            </div>
            <Button onClick={handleClose} className="w-full">
              Got it!
            </Button>
          </div>
        ) : view === 'request' ? (
          <form onSubmit={handleRequestInvitation} className="space-y-4 py-4">
            <div className="flex items-center gap-2 mb-2">
              <button 
                type="button" 
                onClick={() => setView('activate')}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg border border-border mb-4">
              <p className="text-sm text-muted-foreground">
                Don't have an invitation code yet? No problem! Enter your details below and we'll send you one.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requesterName">Your Name</Label>
              <Input
                id="requesterName"
                type="text"
                placeholder="Enter your full name"
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requesterEmail">Your Email</Label>
              <Input
                id="requesterEmail"
                type="email"
                placeholder="Enter your email address"
                value={requesterEmail}
                onChange={(e) => setRequesterEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full gap-2"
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
          </form>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="inviterName">Who Invited You?</Label>
              <Input
                id="inviterName"
                type="text"
                placeholder="Enter the name of who invited you"
                value={inviterName}
                onChange={(e) => setInviterName(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="invitationCode">Invitation Code</Label>
              <Input
                id="invitationCode"
                type="text"
                placeholder="Enter your invitation code"
                value={invitationCode}
                onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
                className="text-center text-lg tracking-widest uppercase"
                maxLength={12}
                required
                disabled={isSubmitting}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={isSubmitting || !inviterName.trim() || !invitationCode.trim()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Activating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Activate My Signal
                </>
              )}
            </Button>

            <div className="pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setView('request')}
                className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
              >
                <Users className="w-4 h-4" />
                Don't have an invitation code? Request one
              </button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Your code connects you to the person who invited you into the network.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ActivateSignalModal;
