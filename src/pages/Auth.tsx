import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePasskey, isPlatformAuthenticatorAvailable, isWebAuthnSupported } from '@/hooks/usePasskey';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Database, Shield, Users, ArrowLeft, Mail, CheckCircle, Fingerprint, Eye, EyeOff, Bug, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

// Auth Debug Panel Component
const AuthDebugPanel = ({ 
  lastError,
  lastProvider 
}: { 
  lastError: string | null;
  lastProvider: string | null;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [authState, setAuthState] = useState<{
    session: boolean;
    user: string | null;
    provider: string | null;
  }>({ session: false, user: null, provider: null });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAuthState({
        session: !!data.session,
        user: data.session?.user?.email || null,
        provider: data.session?.user?.app_metadata?.provider || null,
      });
    });
  }, []);

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID || 'ggymfztavwgwitnqbkcd';
  const callbackUrl = `https://${projectId}.supabase.co/auth/v1/callback`;
  const currentOrigin = window.location.origin;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 bg-yellow-500/90 text-yellow-950 px-3 py-2 rounded-lg text-xs font-mono shadow-lg hover:bg-yellow-500 transition-colors"
      >
        <Bug className="w-4 h-4" />
        Auth Debug
        {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
      </button>

      {isExpanded && (
        <div className="mt-2 bg-background border border-border rounded-lg p-3 shadow-xl text-xs font-mono space-y-2 max-h-80 overflow-y-auto">
          <div className="font-semibold text-foreground border-b border-border pb-1 mb-2">
            Debug Info
          </div>

          <div className="space-y-1">
            <div className="text-muted-foreground">Session Active:</div>
            <div className={authState.session ? 'text-green-500' : 'text-red-500'}>
              {authState.session ? 'Yes' : 'No'}
            </div>
          </div>

          {authState.user && (
            <div className="space-y-1">
              <div className="text-muted-foreground">Logged In User:</div>
              <div className="text-foreground break-all">{authState.user}</div>
            </div>
          )}

          <div className="space-y-1">
            <div className="text-muted-foreground">Last Provider Used:</div>
            <div className="text-foreground">{lastProvider || authState.provider || 'None'}</div>
          </div>

          <div className="space-y-1">
            <div className="text-muted-foreground">Expected Callback URL:</div>
            <div className="text-blue-400 break-all text-[10px]">{callbackUrl}</div>
          </div>

          <div className="space-y-1">
            <div className="text-muted-foreground">Current Origin:</div>
            <div className="text-foreground break-all text-[10px]">{currentOrigin}</div>
          </div>

          {lastError && (
            <div className="space-y-1 border-t border-destructive/30 pt-2 mt-2">
              <div className="text-destructive font-semibold">Last Error:</div>
              <div className="text-destructive/80 break-all">{lastError}</div>
            </div>
          )}

          <div className="border-t border-border pt-2 mt-2 text-[10px] text-muted-foreground">
            <p>Verify in Google Cloud Console:</p>
            <ul className="list-disc pl-4 mt-1 space-y-0.5">
              <li>Authorized JS origins includes: {currentOrigin}</li>
              <li>Authorized redirect URIs includes callback URL above</li>
              <li>OAuth consent screen is set to "In production" or your email is in "Test users"</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [showEmailReminder, setShowEmailReminder] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [passkeyAvailable, setPasskeyAvailable] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [lastAuthError, setLastAuthError] = useState<string | null>(null);
  const [lastAuthProvider, setLastAuthProvider] = useState<string | null>(null);
  const { signIn, signUp, user } = useAuth();
  const { authenticateWithPasskey, hasAnyPasskeys, loading: passkeyLoading } = usePasskey();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const redirectTo = searchParams.get('redirect') || '/dashboard';
  const ssoToken = searchParams.get('token');
  const [ssoLoading, setSsoLoading] = useState(!!ssoToken);

  // Handle Builder SSO token exchange
  useEffect(() => {
    if (!ssoToken) return;
    
    const exchangeToken = async () => {
      setSsoLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('builder-sso-exchange', {
          body: { token: ssoToken },
        });

        if (error || !data?.token_hash) {
          throw new Error(error?.message || data?.error || 'SSO exchange failed');
        }

        const { error: otpError } = await supabase.auth.verifyOtp({
          token_hash: data.token_hash,
          type: 'magiclink',
        });

        if (otpError) throw otpError;

        toast({ title: 'Welcome!', description: 'Signed in from Builder.' });
        navigate('/dashboard');
      } catch (err: any) {
        console.error('[SSO] Exchange failed:', err);
        toast({
          title: 'SSO Sign-in Failed',
          description: err.message || 'Please sign in manually.',
          variant: 'destructive',
        });
        setSsoLoading(false);
        // Remove token from URL so normal login shows
        const params = new URLSearchParams(searchParams);
        params.delete('token');
        navigate(`/auth?${params.toString()}`, { replace: true });
      }
    };

    exchangeToken();
  }, [ssoToken]);

  // Capture referral code from URL and store it
  const refCode = searchParams.get('ref');
  
  useEffect(() => {
    // Store ref code in sessionStorage if present (persists through signup flow)
    if (refCode) {
      sessionStorage.setItem('referral_code', refCode);
    }
  }, [refCode]);
  
  // Get the referral code (from URL or stored)
  const getReferralCode = () => {
    return refCode || sessionStorage.getItem('referral_code') || undefined;
  };

  // Check if passkey is available on this device
  useEffect(() => {
    isPlatformAuthenticatorAvailable().then(setPasskeyAvailable);
  }, []);

  useEffect(() => {
    // Check if this is a password reset callback - redirect to dedicated page
    const isReset = searchParams.get('reset') === 'true';
    const code = searchParams.get('code');
    const type = searchParams.get('type');
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const hashType = hashParams.get('type');

    if (isReset || type === 'recovery' || hashType === 'recovery') {
      // Redirect to the dedicated reset password page with all params
      const params = new URLSearchParams();
      if (code) params.set('code', code);
      if (type) params.set('type', type);
      navigate(`/reset-password?${params.toString()}${window.location.hash}`);
      return;
    }

    if (user) {
      const isPopup = searchParams.get('popup') === '1';
      if (!isPopup) {
        navigate(redirectTo);
      }
    }
  }, [user, navigate, redirectTo, searchParams]);

  // Handle popup SSO redirect back to Builder
  useEffect(() => {
    if (!user) return;
    const isPopup = searchParams.get('popup') === '1';
    const externalRedirect = searchParams.get('redirect');
    if (!isPopup || !externalRedirect) return;

    const handlePopupRedirect = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('generate-builder-token');
        if (error || !data?.token) {
          console.error('[SSO Popup] Token generation failed:', error);
          return;
        }
        const callbackUrl = new URL(externalRedirect);
        callbackUrl.searchParams.set('token', data.token);
        window.location.href = callbackUrl.toString();
      } catch (err) {
        console.error('[SSO Popup] Redirect failed:', err);
      }
    };

    handlePopupRedirect();
  }, [user, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLastAuthProvider('email');

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) throw error;
        setLastAuthError(null);
        toast({ title: 'Welcome back!', description: 'Successfully signed in.' });
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name');
        }
        const referralCode = getReferralCode();
        const { error } = await signUp(email, password, fullName, referralCode);
        if (error) throw error;
        // Clear stored referral code after successful signup
        sessionStorage.removeItem('referral_code');
        setLastAuthError(null);
        setShowEmailReminder(true);
        toast({ title: 'Account created!', description: 'Check your email to confirm your account.' });
      }
    } catch (error: any) {
      const errorMsg = error.message || 'An error occurred';
      setLastAuthError(errorMsg);
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setLastAuthProvider('passkey');
    const result = await authenticateWithPasskey();
    
    if (result?.userId) {
      setLastAuthError(null);
      // Passkey authenticated - we need to restore the session
      // For now, we'll prompt the user that passkey was verified
      // In a full implementation, you'd call a backend to issue a session
      toast({
        title: 'Passkey Verified',
        description: 'Please also enter your password to complete sign in.',
      });
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setLastAuthProvider('google');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${redirectTo}`,
        },
      });
      if (error) throw error;
      setLastAuthError(null);
    } catch (error: any) {
      const errorMsg = error.message || 'Failed to sign in with Google';
      setLastAuthError(errorMsg);
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password?type=recovery`,
      });
      if (error) throw error;
      toast({
        title: 'Check your email',
        description: 'We sent you a password reset link. Check your spam folder if you don\'t see it.',
      });
      setIsForgotPassword(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'An error occurred',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const showPasskeyButton = passkeyAvailable && isLogin && hasAnyPasskeys();

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary to-background p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10">
          <h1 className="font-display text-4xl font-bold gradient-text">BANXX</h1>
          <p className="text-muted-foreground mt-2">Your Wallet. Your Badge. Your Network.</p>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 text-primary">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">Earn Credits</h3>
              <p className="text-muted-foreground text-sm">Get rewarded for building your network</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-accent/10 text-accent">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">Your Badge</h3>
              <p className="text-muted-foreground text-sm">Showcase your verified credentials</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 text-primary">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">Grow Together</h3>
              <p className="text-muted-foreground text-sm">20% commissions on assessments, memberships & sponsorships</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-muted-foreground">
          Powered by EBW Networks
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {ssoLoading ? (
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground">
                  Signing you in from Builder...
                </h2>
                <p className="text-muted-foreground mt-2">Please wait while we set up your session.</p>
              </div>
            </div>
          ) : showEmailReminder ? (
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-3xl font-bold text-foreground">
                  Check your email
                </h2>
                <p className="text-muted-foreground mt-2">
                  We've sent a confirmation link to <span className="font-medium text-foreground">{email}</span>
                </p>
              </div>
              
              <div className="bg-secondary/50 rounded-lg p-4 text-left space-y-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    Click the link in the email to confirm your account
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    <strong>Check your spam/junk folder</strong> if you don't see it in your inbox
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    The link expires in 24 hours
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setShowEmailReminder(false);
                  setIsLogin(true);
                }}
              >
                Back to Sign In
              </Button>
            </div>
          ) : isForgotPassword ? (
            <>
              <div className="text-center lg:text-left">
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to sign in
                </button>
                <h2 className="font-display text-3xl font-bold text-foreground">
                  Reset your password
                </h2>
                <p className="text-muted-foreground mt-2">
                  Enter your email and we'll send you a reset link
                </p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="bg-secondary/50"
                    required
                  />
                </div>

                <Button type="submit" variant="glow" size="lg" className="w-full" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </Button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center lg:text-left">
                <h2 className="font-display text-3xl font-bold text-foreground">
                  {isLogin ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {isLogin ? 'Sign in to your Command Center' : 'Get your page, BANXX credits, and intelligence dashboard'}
                </p>
              </div>

              {/* Passkey Login Button */}
              {showPasskeyButton && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full flex items-center justify-center gap-3 border-primary/30 hover:border-primary hover:bg-primary/5"
                  onClick={handlePasskeyLogin}
                  disabled={passkeyLoading}
                >
                  <Fingerprint className="w-5 h-5" />
                  {passkeyLoading ? 'Authenticating...' : 'Sign in with Passkey'}
                </Button>
              )}

              {/* Google Login Button */}
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full flex items-center justify-center gap-3"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>

              {(showPasskeyButton || true) && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                      className="bg-secondary/50"
                      required={!isLogin}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="bg-secondary/50"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-primary hover:underline text-sm"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-secondary/50 pr-10"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" variant="glow" size="lg" className="w-full" disabled={loading}>
                  {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                </Button>
              </form>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary hover:underline text-sm"
                >
                  {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Auth Debug Panel */}
      {/* Debug panel hidden for production */}
    </div>
  );
}
