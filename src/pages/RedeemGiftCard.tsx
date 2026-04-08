import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Gift, ArrowRight, Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function RedeemGiftCard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemResult, setRedeemResult] = useState<{
    success: boolean;
    amount?: number;
    credits?: number;
    senderName?: string;
    message?: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleRedeem = async () => {
    if (!code.trim()) {
      toast.error('Please enter a gift card code');
      return;
    }

    if (!user) {
      toast.info('Please sign in to redeem your gift card', {
        description: "You'll be redirected to complete redemption after signing in.",
      });
      navigate(`/auth?redirect=/redeem-gift-card?code=${encodeURIComponent(code)}`);
      return;
    }

    setIsRedeeming(true);
    setRedeemResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('redeem-gift-card', {
        body: { code: code.trim().toUpperCase() },
      });

      if (error) throw error;

      if (data.error) {
        setRedeemResult({ success: false, error: data.error });
      } else {
        setRedeemResult({
          success: true,
          amount: data.amount,
          credits: data.credits,
          senderName: data.senderName,
          message: data.message,
        });
        toast.success('Gift card redeemed! 🎉');
      }
    } catch (error: any) {
      console.error('Redemption error:', error);
      setRedeemResult({ 
        success: false, 
        error: error.message || 'Failed to redeem gift card. Please try again.' 
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  const formatCode = (value: string) => {
    // Auto-format with hyphens for BANXX-XXXX-XXXX pattern
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    return cleaned;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white">
      <UniversalNavbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-xl">
          {/* Hero Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-rose-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-8 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">
                Redeem Your Gift Card
              </h1>
              <p className="text-white/90 text-sm">
                Enter your gift card code to add credits to your BANXX wallet
              </p>
            </div>

            {/* Content */}
            <div className="p-8">
              {!redeemResult?.success ? (
                <>
                  <div className="space-y-4 mb-6">
                    <div className="space-y-2">
                      <Label htmlFor="code">Gift Card Code</Label>
                      <Input
                        id="code"
                        placeholder="BANXX-XXXXXXXX-XXXX"
                        value={code}
                        onChange={(e) => setCode(formatCode(e.target.value))}
                        className="text-center font-mono text-lg tracking-wider uppercase"
                        disabled={isRedeeming}
                      />
                    </div>
                  </div>

                  {redeemResult?.error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{redeemResult.error}</p>
                    </div>
                  )}

                  {authLoading ? (
                    <Button disabled className="w-full">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </Button>
                  ) : !user ? (
                    <div className="space-y-3">
                      <Button 
                        onClick={() => navigate(`/auth?redirect=/redeem-gift-card?code=${encodeURIComponent(code)}`)}
                        className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700"
                      >
                        Sign In to Redeem
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                      <p className="text-xs text-center text-muted-foreground">
                        Don't have an account?{' '}
                        <button 
                          onClick={() => navigate('/auth?mode=signup')}
                          className="text-rose-600 hover:underline"
                        >
                          Sign up for free
                        </button>
                      </p>
                    </div>
                  ) : (
                    <Button 
                      onClick={handleRedeem}
                      disabled={isRedeeming || !code.trim()}
                      className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700"
                    >
                      {isRedeeming ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Redeeming...
                        </>
                      ) : (
                        <>
                          <Gift className="mr-2 h-4 w-4" />
                          Redeem Gift Card
                        </>
                      )}
                    </Button>
                  )}
                </>
              ) : (
                /* Success State */
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Gift Card Redeemed! 🎉
                  </h2>
                  
                  <div className="bg-gradient-to-r from-rose-500 to-pink-600 rounded-xl p-6 text-white my-6">
                    <p className="text-sm opacity-90 mb-1">You received</p>
                    <p className="text-4xl font-bold">{redeemResult.credits} Credits</p>
                    <p className="text-sm opacity-90 mt-1">(${redeemResult.amount} value)</p>
                  </div>

                  {redeemResult.senderName && (
                    <p className="text-muted-foreground mb-2">
                      From: <span className="font-semibold text-foreground">{redeemResult.senderName}</span>
                    </p>
                  )}
                  
                  {redeemResult.message && (
                    <div className="bg-rose-50 rounded-lg p-4 mb-6 text-left">
                      <p className="text-sm text-muted-foreground mb-1">Personal message:</p>
                      <p className="text-foreground italic">"{redeemResult.message}"</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 mt-6">
                    <Button 
                      onClick={() => navigate('/wallet')}
                      className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700"
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      View Your Wallet
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setCode('');
                        setRedeemResult(null);
                      }}
                    >
                      Redeem Another Gift Card
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Help Text */}
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Having trouble? Contact us at{' '}
              <a href="mailto:support@ebw.one" className="text-rose-600 hover:underline">
                support@ebw.one
              </a>
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
