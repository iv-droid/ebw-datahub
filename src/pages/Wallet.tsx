import { useAuth } from "@/hooks/useAuth";
import { useViewAs } from "@/hooks/useViewAs";
import { ViewAsBanner } from "@/components/admin/ViewAsBanner";
import { WalletDashboard } from "@/components/wallet/WalletDashboard";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const Wallet = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { effectiveUserId, viewAsProfile, isViewingAs, loading: viewAsLoading } = useViewAs();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  if (loading || viewAsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      {isViewingAs && <ViewAsBanner viewAsProfile={viewAsProfile} />}
      <div className={isViewingAs ? 'pt-10' : ''}>
        <WalletDashboard userId={effectiveUserId!} />
      </div>
    </>
  );
};

export default Wallet;
