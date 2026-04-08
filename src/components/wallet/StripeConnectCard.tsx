import { useState, useEffect } from "react";
import { CreditCard, ExternalLink, CheckCircle, AlertCircle, Loader2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ConnectStatus {
  connected: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  accountId?: string;
}

type OnboardState = 
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; url: string }
  | { status: 'error'; message: string };

export const StripeConnectCard = () => {
  const [status, setStatus] = useState<ConnectStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [onboard, setOnboard] = useState<OnboardState>({ status: 'idle' });

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect-onboard", {
        body: { action: "status" },
      });
      if (error) throw error;
      setStatus(data);
    } catch (err) {
      console.error("Error checking Connect status:", err);
      setStatus({
        connected: false,
        chargesEnabled: false,
        payoutsEnabled: false,
        detailsSubmitted: false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboard = async () => {
    setOnboard({ status: 'loading' });
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect-onboard", {
        body: { action: "onboard" },
      });
      if (error) throw error;

      if (data?.url) {
        setOnboard({ status: 'ready', url: data.url });
      } else {
        throw new Error("No onboarding URL returned");
      }
    } catch (err) {
      console.error("Onboarding error:", err);
      const message = err instanceof Error ? err.message : "Could not start Stripe onboarding";
      setOnboard({ status: 'error', message });
      toast({
        title: "Onboarding Failed",
        description: message,
        variant: "destructive",
      });
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: "Copied!", description: "Stripe onboarding link copied to clipboard." });
  };

  const handleDashboard = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect-onboard", {
        body: { action: "dashboard" },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      toast({
        title: "Error",
        description: "Could not open Stripe Dashboard",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const isFullyConnected = status?.chargesEnabled && status?.payoutsEnabled;

  // Render the onboarding link when ready
  const renderOnboardingLink = () => {
    if (onboard.status === 'ready') {
      return (
        <div className="space-y-2 mt-3">
          <p className="text-sm font-medium text-foreground">Your setup link is ready:</p>
          <a
            href={onboard.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="h-4 w-4 inline mr-2" />
            Open Stripe Setup
          </a>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => handleCopyUrl(onboard.url)}
          >
            <Copy className="h-3 w-3 mr-2" />
            Copy Link
          </Button>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={isFullyConnected ? "border-green-500/50" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Stripe Payouts</CardTitle>
          </div>
          {isFullyConnected ? (
            <Badge className="bg-green-500/10 text-green-600 border-green-500/30">
              <CheckCircle className="h-3 w-3 mr-1" />
              Connected
            </Badge>
          ) : status?.connected ? (
            <Badge variant="outline" className="text-orange-500 border-orange-500/30">
              <AlertCircle className="h-3 w-3 mr-1" />
              Incomplete
            </Badge>
          ) : (
            <Badge variant="outline">Not Connected</Badge>
          )}
        </div>
        <CardDescription>
          {isFullyConnected
            ? "Your account is set up to receive 80% of session payments automatically."
            : "Connect your Stripe account to receive payments for your sessions."}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {isFullyConnected ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Revenue Split</span>
              <span className="font-medium text-green-600">You keep 80%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Platform Fee</span>
              <span className="font-medium">20%</span>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-2" onClick={handleDashboard}>
              <ExternalLink className="h-4 w-4 mr-2" />
              Open Stripe Dashboard
            </Button>
          </div>
        ) : status?.connected && !status?.detailsSubmitted ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Your Stripe account setup is incomplete. Please finish the onboarding process to start receiving payments.
            </p>
            {onboard.status !== 'ready' && (
              <Button className="w-full" onClick={handleOnboard} disabled={onboard.status === 'loading'}>
                {onboard.status === 'loading' ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : null}
                Complete Setup
              </Button>
            )}
            {renderOnboardingLink()}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-muted/50 rounded-lg p-3 text-sm">
              <p className="font-medium mb-1">Why connect Stripe?</p>
              <ul className="text-muted-foreground space-y-1 text-xs">
                <li>• Receive 80% of each session booking automatically</li>
                <li>• Secure, direct deposits to your bank account</li>
                <li>• Track earnings in your Stripe dashboard</li>
              </ul>
            </div>
            {onboard.status !== 'ready' && (
              <Button className="w-full" onClick={handleOnboard} disabled={onboard.status === 'loading'}>
                {onboard.status === 'loading' ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4 mr-2" />
                )}
                Connect Stripe Account
              </Button>
            )}
            {renderOnboardingLink()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
