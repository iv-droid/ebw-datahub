import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gift, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface GiftCardRedemptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GiftCardRedemptionModal = ({ open, onOpenChange }: GiftCardRedemptionModalProps) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    credits_added?: number;
    pack_name?: string;
    sender_name?: string;
    message?: string;
    error?: string;
  } | null>(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleRedeem = async () => {
    if (!code.trim()) {
      toast.error("Please enter a gift card code");
      return;
    }

    if (!user) {
      toast.error("Please log in to redeem your gift card");
      onOpenChange(false);
      navigate("/auth");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("redeem-gift-card", {
        body: { code: code.trim() }
      });

      if (error) {
        setResult({ success: false, error: error.message });
        return;
      }

      if (data.error) {
        setResult({ success: false, error: data.error });
        return;
      }

      setResult({
        success: true,
        credits_added: data.credits,
        pack_name: data.packName,
        sender_name: data.senderName,
        message: data.message
      });

      // Invalidate wallet queries so balance updates immediately
      queryClient.invalidateQueries({ queryKey: ['wallet-balance'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });

      toast.success(`🎉 ${data.credits} BANXX credits added to your wallet!`);
    } catch (err: any) {
      setResult({ success: false, error: err.message || "Failed to redeem gift card" });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCode("");
    setResult(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            Redeem BANXX Gift Card
          </DialogTitle>
          <DialogDescription>
            Enter your gift card code to add BANXX credits to your wallet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!result ? (
            <>
              {!user && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                  <AlertCircle className="w-4 h-4 inline mr-2" />
                  You'll need to log in or create an account to redeem your gift card.
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="gift-code">Gift Card Code</Label>
                <Input
                  id="gift-code"
                  placeholder="Enter your code (e.g., BANXX-XXXX-XXXX)"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="font-mono text-center tracking-wider"
                  disabled={loading}
                />
              </div>

              <Button 
                onClick={handleRedeem} 
                className="w-full"
                disabled={loading || !code.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Redeeming...
                  </>
                ) : (
                  <>
                    <Gift className="w-4 h-4 mr-2" />
                    Redeem Gift Card
                  </>
                )}
              </Button>
            </>
          ) : result.success ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  🎉 {result.credits_added} BANXX Credits Added!
                </h3>
                <p className="text-muted-foreground mt-1">
                  {result.pack_name} from {result.sender_name}
                </p>
              </div>
              {result.message && (
                <div className="bg-muted/50 rounded-lg p-4 text-left italic">
                  "{result.message}"
                </div>
              )}
              <Button onClick={handleClose} className="w-full">
                Done
              </Button>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  Redemption Failed
                </h3>
                <p className="text-muted-foreground mt-1">
                  {result.error}
                </p>
              </div>
              <Button onClick={() => setResult(null)} variant="outline" className="w-full">
                Try Again
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
