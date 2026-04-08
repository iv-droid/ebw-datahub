import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link2, Check, Loader2, UserCheck } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface LinkAccountCardProps {
  testerId: string;
  testerEmail: string;
  isLinked: boolean;
  onLinked: (userId: string) => void;
}

export const LinkAccountCard = ({ 
  testerId, 
  testerEmail, 
  isLinked, 
  onLinked 
}: LinkAccountCardProps) => {
  const [email, setEmail] = useState(testerEmail);
  const [loading, setLoading] = useState(false);

  const handleLinkAccount = async () => {
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter your account email.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Find the profile by email
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, email, full_name")
        .eq("email", email.toLowerCase().trim())
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        toast({
          title: "Account not found",
          description: "No BANXX account found with that email. Please sign up first.",
          variant: "destructive",
        });
        return;
      }

      // Link the tester to the profile
      const { error: updateError } = await supabase
        .from("testers")
        .update({ user_id: profile.id })
        .eq("id", testerId);

      if (updateError) throw updateError;

      onLinked(profile.id);

      toast({
        title: "✅ Account linked!",
        description: "Your tester credits will now sync to your BANXX wallet.",
      });
    } catch (error) {
      console.error("Error linking account:", error);
      toast({
        title: "Error",
        description: "Failed to link account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isLinked) {
    return (
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <UserCheck className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">BANXX Account Linked</p>
          <p className="text-xs text-muted-foreground">
            Credits automatically sync to your wallet
          </p>
        </div>
        <Check className="w-5 h-5 text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Link Account Section */}
      <div className="bg-accent/30 border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Link2 className="w-4 h-4 text-primary" />
          <p className="text-sm font-medium text-foreground">Link Your BANXX Account</p>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Connect your account so tester credits sync to your BANXX wallet automatically.
        </p>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="Enter your account email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 text-sm"
          />
          <Button 
            onClick={handleLinkAccount} 
            disabled={loading}
            size="sm"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Link"
            )}
          </Button>
        </div>
      </div>

      {/* Create Account Prompt */}
      <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl p-4">
        <p className="text-sm font-medium text-foreground mb-1">
          🚀 Don't have a BANXX account yet?
        </p>
        <p className="text-xs text-muted-foreground mb-3">
          Complete your free Lite Assessment to create your account and unlock credit syncing. 
          It only takes a few minutes!
        </p>
        <Button 
          variant="outline"
          size="sm"
          className="border-amber-500/30 hover:bg-amber-500/10"
          onClick={() => window.open("/assessment/lite", "_blank")}
        >
          Start Lite Assessment →
        </Button>
      </div>
    </div>
  );
};
