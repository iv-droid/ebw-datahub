import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, Share2, Twitter, Linkedin, Mail, MousePointerClick } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface ShareReferralLinkProps {
  userId: string;
}

export const ShareReferralLink = ({ userId }: ShareReferralLinkProps) => {
  const [copied, setCopied] = useState(false);
  
  // Generate a short referral code from userId
  const referralCode = userId.slice(0, 8).toUpperCase();
  
  // Use tracking URL that goes through our edge function
  const trackingBaseUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/track-referral-click`;
  const directLink = `https://one.ebwnetworks.com?ref=${referralCode}`;
  
  // Tracked links for different sources
  const getTrackedLink = (source: string) => 
    `${trackingBaseUrl}?ref=${referralCode}&source=${source}&redirect=${encodeURIComponent('https://one.ebwnetworks.com')}`;

  // Fetch click stats
  const { data: clickStats } = useQuery({
    queryKey: ["referral-clicks", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referral_clicks")
        .select("id, source, created_at")
        .eq("referrer_id", userId);
      
      if (error) throw error;
      return data || [];
    },
  });

  const totalClicks = clickStats?.length || 0;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(directLink);
      setCopied(true);
      toast.success("Referral link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const shareToTwitter = () => {
    const text = encodeURIComponent("Join me on The ONE Network - a community for women building and growing businesses! 🚀");
    const url = encodeURIComponent(getTrackedLink("twitter"));
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
  };

  const shareToLinkedIn = () => {
    const url = encodeURIComponent(getTrackedLink("linkedin"));
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank");
  };

  const shareByEmail = () => {
    const subject = encodeURIComponent("Join me on The ONE Network!");
    const body = encodeURIComponent(`Hey!\n\nI wanted to share this amazing community with you - The ONE Network helps women build and grow their businesses.\n\nJoin using my link: ${getTrackedLink("email")}\n\nSee you there!`);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  return (
    <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/20">
                <Share2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Share First, Capture More</h3>
                <p className="text-sm text-muted-foreground">
                  Earn <span className="font-bold text-primary">20% commission</span> on membership purchases, <span className="font-bold text-primary">2% lifetime</span> (mailbox money!) + <span className="font-bold text-primary">10 credits</span> per sign-up
                </p>
              </div>
            </div>

            {totalClicks > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-sm">
                <MousePointerClick className="h-4 w-4" />
                <span className="font-medium">{totalClicks} clicks</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Input
                value={directLink}
                readOnly
                className="pr-20 bg-background blur-sm select-none"
              />
              <Button
                size="sm"
                variant="ghost"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 opacity-50 cursor-not-allowed"
                disabled
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                size="icon"
                variant="outline"
                onClick={shareToTwitter}
                className="shrink-0"
                title="Share on Twitter (tracked)"
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={shareToLinkedIn}
                className="shrink-0"
                title="Share on LinkedIn (tracked)"
              >
                <Linkedin className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={shareByEmail}
                className="shrink-0"
                title="Share via Email (tracked)"
              >
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            💡 Every unique click earns you <span className="text-primary font-medium">1 credit</span> — share on LinkedIn, Facebook, email, anywhere!
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
