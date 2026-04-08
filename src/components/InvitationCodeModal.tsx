import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface InvitationCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const InvitationCodeModal = ({ open, onOpenChange }: InvitationCodeModalProps) => {
  const [code, setCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      toast.error("Please enter an invitation code");
      return;
    }

    setIsValidating(true);

    try {
      // For now, accept common codes or 8-character referral codes
      const trimmedCode = code.trim().toUpperCase();
      
      if (trimmedCode === "ONEAMBASSADOR" || trimmedCode.length === 8) {
        toast.success("Valid code! Redirecting to activation...");
        sessionStorage.setItem("ebw_referral_code", trimmedCode);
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
      setIsValidating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-[hsl(20,14%,6%)] border-[hsl(36,100%,50%)]/20 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-center text-white">
            Enter Your <span className="text-[hsl(36,100%,50%)]">Invitation Code</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <Input
            type="text"
            placeholder="Enter code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="text-center text-lg tracking-widest uppercase bg-white/5 border-white/10 text-white focus:border-[hsl(36,100%,50%)]"
            autoComplete="off"
          />

          <div className="text-center space-y-3">
            <p className="text-sm text-white/60">Have you created your ONE Signal yet?</p>
            <div className="flex gap-3 justify-center">
              <a
                href="/auth"
                className="text-sm text-[hsl(36,100%,50%)] hover:underline"
              >
                Yes, click here
              </a>
              <button
                type="button"
                className="text-sm text-white/60 hover:text-white"
                onClick={() => onOpenChange(false)}
              >
                No, click here
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isValidating || !code.trim()}
            className="w-full bg-gradient-to-r from-[hsl(36,100%,50%)] to-[hsl(36,100%,40%)] hover:from-[hsl(36,100%,45%)] hover:to-[hsl(36,100%,35%)] text-black font-semibold"
          >
            {isValidating ? "Validating..." : "Submit"}
          </Button>

          <p className="text-xs text-center text-white/40">
            Your code connects you to the person who invited you into the network.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default InvitationCodeModal;
