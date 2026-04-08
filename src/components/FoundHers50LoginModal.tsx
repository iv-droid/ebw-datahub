import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface FoundHers50LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FoundHers50LoginModal = ({ open, onOpenChange }: FoundHers50LoginModalProps) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Check if email exists in experts table as ambassador
      const { data: expert, error } = await supabase
        .from("experts")
        .select("id, name, is_ambassador")
        .eq("email", email.toLowerCase().trim())
        .eq("is_ambassador", true)
        .maybeSingle();

      if (error) throw error;

      if (expert) {
        sessionStorage.setItem("founders50_access", "true");
        sessionStorage.setItem("founders50_email", email);
        if (expert.name) {
          sessionStorage.setItem("founders50_name", expert.name);
        }

        toast({
          title: "Welcome, FoundHer!",
          description: "Access granted. Redirecting to login...",
        });

        onOpenChange(false);
        navigate("/auth?foundhers=true");
      } else {
        // Also check profiles table for foundhers50 flag
        const { data: profile } = await supabase
          .from("profiles")
          .select("id, full_name, foundhers50")
          .eq("email", email.toLowerCase().trim())
          .eq("foundhers50", true)
          .maybeSingle();

        if (profile) {
          sessionStorage.setItem("founders50_access", "true");
          sessionStorage.setItem("founders50_email", email);
          if (profile.full_name) {
            sessionStorage.setItem("founders50_name", profile.full_name);
          }

          toast({
            title: "Welcome, FoundHer!",
            description: "Access granted. Redirecting to login...",
          });

          onOpenChange(false);
          navigate("/auth?foundhers=true");
        } else {
          toast({
            title: "Access Denied",
            description: "This email is not on the FoundHers50 list. Please contact us if you believe this is an error.",
            variant: "destructive",
          });
        }
      }
    } catch (error: any) {
      console.error("Error validating email:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-[hsl(20,14%,6%)] border-[hsl(36,100%,50%)]/20 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-center text-white">
            <span className="text-[hsl(36,100%,50%)]">FoundHers 50</span> Portal
          </DialogTitle>
          <DialogDescription className="text-center text-white/60">
            Enter your email to access the exclusive FoundHers 50 area.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-white/80">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white/5 border-white/10 text-white focus:border-[hsl(36,100%,50%)] placeholder:text-white/30"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading || !email.trim()}
            className="w-full bg-gradient-to-r from-[hsl(36,100%,50%)] to-[hsl(36,100%,40%)] hover:from-[hsl(36,100%,45%)] hover:to-[hsl(36,100%,35%)] text-black font-semibold"
          >
            {isLoading ? "Verifying..." : "Access Portal"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default FoundHers50LoginModal;
