import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMembershipTier } from '@/hooks/useMembershipTier';
import { Button } from '@/components/ui/button';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';

interface MembershipGateProps {
  children: ReactNode;
  /** 
   * Optional preview content to show non-members. 
   * If not provided, shows a full-page gate with CTA.
   */
  previewContent?: ReactNode;
  /** 
   * Whether to show the standard header above the gate.
   * Defaults to true.
   */
  showHeader?: boolean;
  /**
   * Title to show on the gate page
   */
  gateTitle?: string;
  /**
   * Description to show on the gate page
   */
  gateDescription?: string;
  /**
   * Feature name for display (e.g., "Investor Network", "BANXX Wallet")
   */
  featureName?: string;
}

/**
 * MembershipGate Component
 * 
 * Wraps premium content and shows either:
 * 1. Full content for paid members (gold, rose, black)
 * 2. Preview with overlay for free/public users
 * 3. Full-page gate if no preview is provided
 * 
 * Usage:
 * <MembershipGate featureName="Investor Network">
 *   <PremiumContent />
 * </MembershipGate>
 * 
 * With preview:
 * <MembershipGate 
 *   featureName="BANXX Wallet"
 *   previewContent={<WalletPreview />}
 * >
 *   <WalletDashboard />
 * </MembershipGate>
 */
export function MembershipGate({ 
  children, 
  previewContent,
  showHeader = true,
  gateTitle,
  gateDescription,
  featureName = "this feature"
}: MembershipGateProps) {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { tier, loading: tierLoading } = useMembershipTier();
  
  const isPaidMember = tier && ['gold', 'rose', 'black'].includes(tier);
  const isLoading = authLoading || tierLoading;

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Paid members get full access
  if (isPaidMember) {
    return <>{children}</>;
  }

  // Non-paid users: show preview with overlay or full gate page
  if (previewContent) {
    // Show preview content with hover overlay
    return (
      <>
        {showHeader && <UniversalNavbar />}
        <div className="relative">
          {/* Preview content (blurred) */}
          <div className="filter blur-[2px] pointer-events-none select-none">
            {previewContent}
          </div>
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center">
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 max-w-md mx-4 text-center shadow-xl border border-gray-200">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(173,80%,45%)] flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {gateTitle || `Unlock ${featureName}`}
              </h2>
              <p className="text-gray-600 mb-6">
                {gateDescription || `Upgrade to a paid membership to access ${featureName} and all premium features.`}
              </p>
              <div className="flex flex-col gap-3">
                <Button 
                  className="w-full bg-gradient-to-r from-[hsl(24,95%,53%)] to-[hsl(173,80%,45%)] hover:opacity-90 text-white"
                  onClick={() => navigate('/pricing')}
                >
                  View Membership Options
                </Button>
                {!user && (
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/auth')}
                  >
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Full gate page (no preview available)
  return (
    <>
      {showHeader && <UniversalNavbar />}
      <div className="h-16" /> {/* Header spacer */}
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-orange-50/30 px-4">
        <div className="text-center max-w-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(173,80%,45%)] flex items-center justify-center mx-auto mb-6">
            <Lock className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            {gateTitle || `Unlock ${featureName}`}
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            {gateDescription || `This feature is available to Gold, Rose, and Black members. Upgrade your membership to access ${featureName} and all premium features.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              className="bg-gradient-to-r from-[hsl(24,95%,53%)] to-[hsl(173,80%,45%)] hover:opacity-90 text-white"
              onClick={() => navigate('/pricing')}
            >
              View Membership Options
            </Button>
            {!user && (
              <Button 
                size="lg"
                variant="outline"
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
            )}
          </div>
          <p className="mt-8 text-sm text-gray-500">
            Already a member?{' '}
            <button 
              className="text-[hsl(173,80%,45%)] hover:underline font-medium"
              onClick={() => navigate('/auth')}
            >
              Sign in to your account
            </button>
          </p>
        </div>
      </div>
    </>
  );
}

/**
 * MembershipOverlay Component
 * 
 * A simpler overlay for individual cards/sections.
 * Use this to wrap individual premium elements within a page.
 * 
 * Usage:
 * <MembershipOverlay>
 *   <PremiumCard />
 * </MembershipOverlay>
 */
interface MembershipOverlayProps {
  children: ReactNode;
  /** Custom class for the container */
  className?: string;
  /** Whether the overlay should be visible (for conditional use) */
  showOverlay?: boolean;
}

export function MembershipOverlay({ 
  children, 
  className = "",
  showOverlay = true 
}: MembershipOverlayProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tier } = useMembershipTier();
  
  const isPaidMember = tier && ['gold', 'rose', 'black'].includes(tier);

  // Paid members see content normally
  if (isPaidMember || !showOverlay) {
    return <>{children}</>;
  }

  // Non-paid users see overlay on hover
  return (
    <div className={`relative group ${className}`}>
      {children}
      {/* Blur overlay - shows on hover */}
      <div 
        className="absolute inset-0 backdrop-blur-[2px] bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg cursor-pointer"
        onClick={() => navigate(user ? '/pricing' : '/auth')}
      >
        <div className="flex items-center gap-2 bg-white/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
          <Lock className="w-4 h-4" />
          Unlock with Membership
        </div>
      </div>
    </div>
  );
}

/**
 * Hook to check if current user is a paid member
 */
export function useIsPaidMember(): { isPaidMember: boolean; loading: boolean } {
  const { loading: authLoading } = useAuth();
  const { tier, loading: tierLoading } = useMembershipTier();
  
  const isPaidMember = tier && ['gold', 'rose', 'black'].includes(tier);
  const loading = authLoading || tierLoading;
  
  return { isPaidMember, loading };
}
