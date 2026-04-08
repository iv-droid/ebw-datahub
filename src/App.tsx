import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTrackAppNavigation } from "@/hooks/useSafeBackNavigation";
import { AuthProvider } from "@/hooks/useAuth";
import { AgentProvider } from "@/contexts/AgentContext";
import { CFOOutputProvider } from "@/contexts/CFOOutputContext";
import { CreditProvider } from "@/hooks/useCredits";
import { UpgradePrompt } from "@/components/wallet/UpgradePrompt";
import { SurpriseCreditProvider } from "@/hooks/useSurpriseCreditClaim";
import { GlobalBackButton } from "@/components/GlobalBackButton";
import { CookieConsent } from "@/components/CookieConsent";
import { SitePasswordGate } from "@/components/SitePasswordGate";
import { GlobalErrorBoundary } from "@/components/GlobalErrorBoundary";
import PublicProfile from "./pages/PublicProfile";
import ExecutiveStyleLab from "./pages/ExecutiveStyleLab";
import PatPearsonProfile from "./pages/PatPearsonProfile";
import ContactProfile from "./pages/ContactProfile";
import Index from "./pages/Index";
import IndexHybrid from "./pages/IndexHybrid";
import IndexOptionA from "./pages/IndexOptionA";
import IndexOptionB from "./pages/IndexOptionB";
import IndexSimplified from "./pages/IndexSimplified";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Assessment from "./pages/Assessment";
import Wallet from "./pages/Wallet";
import Join from "./pages/Join";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import NetworkMembers from "./pages/NetworkMembers";
import CreditCalculator from "./pages/CreditCalculator";
import GrowthProjections from "./pages/GrowthProjections";
import PricingAnalytics from "./pages/PricingAnalytics";
import AdminFinancials from "./pages/AdminFinancials";
import Admin from "./pages/Admin";
import SatelliteStatus from "./pages/SatelliteStatus";
import Builder from "./pages/Builder";
import University from "./pages/University";
import OneBoard from "./pages/OneBoard";
import Earn from "./pages/Earn";
import EarnPreview from "./pages/EarnPreview";
import Gallery from "./pages/Gallery";
import GalleryHimForHer2020 from "./pages/GalleryHimForHer2020";
import GalleryBillionaireWeekend2020 from "./pages/GalleryBillionaireWeekend2020";
import GallerySavannahMastermind2025 from "./pages/GallerySavannahMastermind2025";
import GallerySummerMastermind2025 from "./pages/GallerySummerMastermind2025";
import BookingSuccess from "./pages/BookingSuccess";
import InvestorSuitePage from "./pages/InvestorSuitePage";
import NotFound from "./pages/NotFound";
import Feedback from "./pages/Feedback";
import AdminFeedback from "./pages/AdminFeedback";
import About from "./pages/About";
import FoundHers from "./pages/FoundHers";
import FundHers from "./pages/FundHers";
import Enterprise from "./pages/Enterprise";
import Pricing from "./pages/Pricing";
import PricingLegacy from "./pages/PricingLegacy";
import Community from "./pages/Community";
import GetStarted from "./pages/GetStarted";
import Promise from "./pages/Promise";
import EventsHidden from "./pages/EventsHidden";
import OneTvSchedule from "./pages/OneTvSchedule";
import RsvpPage from "./pages/RsvpPage";
import Events from "./pages/Events";
import Ambassadors from "./pages/Ambassadors";
import Solutions from "./pages/Solutions";
import AboutUs from "./pages/AboutUs";
import Creators from "./pages/Creators";
import Investors from "./pages/Investors";
import Governments from "./pages/Governments";
import Fortune2000 from "./pages/Fortune2000";
import Philanthropists from "./pages/Philanthropists";
import Networks from "./pages/Networks";
import CommunityBuilders from "./pages/CommunityBuilders";
import SampleDashboard from "./pages/SampleDashboard";
import Blueprint from "./pages/Blueprint";
import AssessmentPrep from "./pages/AssessmentPrep";
import AccountabilityPartner from "./pages/AccountabilityPartner";
import Terms from "./pages/Terms";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import DataSecurity from "./pages/DataSecurity";
import DataPrivacy from "./pages/DataPrivacy";
import PrivacySettings from "./pages/PrivacySettings";
import AssessmentSuccess from "./pages/AssessmentSuccess";
import Banxx from "./pages/Banxx";
import WeeklySpark from "./pages/WeeklySpark";
import GiftCardSuccess from "./pages/GiftCardSuccess";
import RedeemGiftCard from "./pages/RedeemGiftCard";
import SponsorSuccess from "./pages/SponsorSuccess";
import PurchaseSuccess from "./pages/PurchaseSuccess";
import Benefits from "./pages/Benefits";
import TesterPortal from "./pages/TesterPortal";
import TesterWelcome from "./pages/TesterWelcome";
import TesterDashboard from "./pages/TesterDashboard";
import TesterChecklist from "./pages/TesterChecklist";
import AdminTesterSessions from "./pages/AdminTesterSessions";
import TesterAdmin from "./pages/TesterAdmin";
import FeedbackAnalyzer from "./pages/FeedbackAnalyzer";
import CEODashboard from "./pages/CEODashboard";
import NetworkImpact from "./pages/NetworkImpact";
import Discover from "./pages/Discover";
import WorldOfOnePage from "./pages/WorldOfOnePage";
import IVOnePage from "./pages/IVOnePage";
import ProjectsInDevelopment from "./pages/ProjectsInDevelopment";
import MeetOurFounder from "./pages/MeetOurFounder";
import Agents from "./pages/Agents";
import InvestorDiscovery from "./pages/InvestorDiscovery";
import SupplyChain from "./pages/SupplyChain";
import FinancialDashboardPage from "./pages/FinancialDashboardPage";
import AdminFinancialAgentQA from "./pages/AdminFinancialAgentQA";
import ScaleTranslationTest from "./pages/admin/ScaleTranslationTest";
import OpsControlPanel from "./pages/admin/OpsControlPanel";
import Journey from "./pages/Journey";
import ForYou from "./pages/ForYou";
import ABridgeJourneyPage from "./pages/ABridgeJourneyPage";
import Whitepapers from "./pages/Whitepapers";
import MobileShowcase from "./pages/MobileShowcase";
import CustomizedPlan from "./pages/CustomizedPlan";
import HowItWorks from "./pages/HowItWorks";
import Signals from "./pages/Signals";
import DemoIntake from "./pages/DemoIntake";
import DemoResults from "./pages/DemoResults";
import OSN from "./pages/OSN";
import WomenHelpingWomen from "./pages/WomenHelpingWomen";
import PublicAssessment from "./pages/PublicAssessment";
import Product from "./pages/Product";
import NetworkLive from "./pages/NetworkLive";

import Onboarding from "./pages/Onboarding";
import BuildWithIV from "./pages/BuildWithIV";
import MyChecklist from "./pages/MyChecklist";
import MyAssessment from "./pages/MyAssessment";

import { queryClient } from "@/lib/queryClient";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/home-option-a" element={<IndexOptionA />} />
      <Route path="/home-option-b" element={<IndexOptionB />} />
      <Route path="/home-simplified" element={<IndexSimplified />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/assessment" element={<Assessment assessmentType="lite" />} />
      <Route path="/assessment/lite" element={<Assessment assessmentType="lite" />} />
      <Route path="/assessment/full" element={<Assessment assessmentType="full" />} />
      <Route path="/assessment/prep" element={<AssessmentPrep />} />
      <Route path="/wallet" element={<Wallet />} />
      <Route path="/network" element={<NetworkMembers />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/u/executivestylelab" element={<ExecutiveStyleLab />} />
      <Route path="/u/pat-pearson" element={<PatPearsonProfile />} />
      <Route path="/u/:username" element={<PublicProfile />} />
      <Route path="/assess/:slug" element={<PublicAssessment />} />
      <Route path="/c/:id" element={<ContactProfile />} />
      <Route path="/join" element={<Join />} />
      <Route path="/credit-calculator" element={<CreditCalculator />} />
      <Route path="/growth-projections" element={<GrowthProjections />} />
      <Route path="/pricing-analytics" element={<PricingAnalytics />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/financials" element={<AdminFinancials />} />
      <Route path="/admin/satellites" element={<SatelliteStatus />} />
      <Route path="/admin/tester-sessions" element={<AdminTesterSessions />} />
      <Route path="/admin/financial-agent-qa" element={<AdminFinancialAgentQA />} />
      <Route path="/admin/scale-test" element={<ScaleTranslationTest />} />
      <Route path="/admin/ops" element={<OpsControlPanel />} />
      <Route path="/admin/ceo" element={<CEODashboard />} />
      <Route path="/admin/feedback" element={<AdminFeedback />} />
      <Route path="/feedback" element={<Feedback />} />
      <Route path="/financial-dashboard" element={<FinancialDashboardPage />} />
      <Route path="/builder" element={<Builder />} />
      <Route path="/build" element={<BuildWithIV />} />
      <Route path="/build/:actionId" element={<BuildWithIV />} />
      <Route path="/my-checklist" element={<MyChecklist />} />
      <Route path="/my-assessment" element={<MyAssessment />} />
      <Route path="/university" element={<University />} />
      <Route path="/university/:collegeId" element={<University />} />
      <Route path="/one-board" element={<OneBoard />} />
      <Route path="/earn" element={<Earn />} />
      <Route path="/earn-preview" element={<EarnPreview />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/gallery/him-for-her-2020" element={<GalleryHimForHer2020 />} />
      <Route path="/gallery/billionaire-weekend-2020" element={<GalleryBillionaireWeekend2020 />} />
      <Route path="/gallery/savannah-mastermind-2025" element={<GallerySavannahMastermind2025 />} />
      <Route path="/gallery/summer-mastermind-2025" element={<GallerySummerMastermind2025 />} />
      <Route path="/booking-success" element={<BookingSuccess />} />
      {/* New canonical pages */}
      <Route path="/for-you" element={<ForYou />} />
      <Route path="/about" element={<About />} />
      <Route path="/about-us" element={<AboutUs />} />
      <Route path="/product" element={<Product />} />
      <Route path="/solutions/foundhers" element={<FoundHers />} />
      <Route path="/solutions/fundhers" element={<FundHers />} />
      <Route path="/enterprise" element={<Enterprise />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/plans" element={<Pricing />} />
      <Route path="/pricing-legacy" element={<PricingLegacy />} />
      <Route path="/community" element={<Community />} />
      <Route path="/get-started" element={<GetStarted />} />
      <Route path="/promise" element={<Promise />} />
      <Route path="/events-hidden" element={<EventsHidden />} />
      <Route path="/events" element={<Community />} />
      <Route path="/osn" element={<OSN />} />
      <Route path="/onetv-schedule" element={<OneTvSchedule />} />
      <Route path="/onetv-oneboard" element={<Navigate to="/osn" replace />} />
      <Route path="/rsvp" element={<RsvpPage />} />
      <Route path="/women-helping-women" element={<WomenHelpingWomen />} />
      <Route path="/ambassadors" element={<Ambassadors />} />
      <Route path="/solutions" element={<Solutions />} />
      <Route path="/solutions/investors" element={<Investors />} />
      <Route path="/solutions/philanthropists" element={<Philanthropists />} />
      <Route path="/solutions/community-builders" element={<CommunityBuilders />} />
      <Route path="/your-path" element={<Creators />} />
      <Route path="/creators" element={<Creators />} />
      <Route path="/investors" element={<Investors />} />
      <Route path="/governments" element={<Governments />} />
      <Route path="/fortune-2000" element={<Fortune2000 />} />
      <Route path="/enterprise/fortune-2000" element={<Fortune2000 />} />
      <Route path="/enterprise/governments" element={<Governments />} />
      <Route path="/enterprise/networks" element={<Networks />} />
      <Route path="/philanthropists" element={<Philanthropists />} />
      <Route path="/community-builders" element={<CommunityBuilders />} />
      <Route path="/networks" element={<Networks />} />
      <Route path="/network-impact" element={<NetworkImpact />} />
      <Route path="/network-live" element={<NetworkLive />} />
      <Route path="/discover" element={<Discover />} />
      <Route path="/world-of-one" element={<WorldOfOnePage />} />
      <Route path="/ivone" element={<IVOnePage />} />
      <Route path="/agents" element={<Agents />} />
      <Route path="/contracts-capital" element={<InvestorDiscovery />} />
      <Route path="/investor-discovery" element={<InvestorDiscovery />} />
      <Route path="/investor-suite" element={<InvestorSuitePage />} />
      <Route path="/projects-in-development" element={<ProjectsInDevelopment />} />
      <Route path="/meet-our-founder" element={<MeetOurFounder />} />
      <Route path="/supply-chain" element={<SupplyChain />} />
      <Route path="/journey" element={<Journey />} />
      <Route path="/a-bridge" element={<ABridgeJourneyPage />} />
      <Route path="/customized-plan" element={<CustomizedPlan />} />
      <Route path="/sampledashboard" element={<SampleDashboard />} />
      <Route path="/sample-dashboard" element={<SampleDashboard />} />
      <Route path="/blueprint" element={<Blueprint />} />
      <Route path="/accountability" element={<AccountabilityPartner />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/data-security" element={<DataSecurity />} />
      <Route path="/data-privacy" element={<DataPrivacy />} />
      <Route path="/privacy-settings" element={<PrivacySettings />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/whitepapers" element={<Whitepapers />} />
      <Route path="/mobile-showcase" element={<MobileShowcase />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/signals" element={<Signals />} />
      <Route path="/demo-intake" element={<Assessment assessmentType="lite" />} />
      <Route path="/light-assessment" element={<Assessment assessmentType="lite" />} />
      <Route path="/demo-results" element={<DemoResults />} />
      <Route path="/assessment-success" element={<AssessmentSuccess />} />
      <Route path="/banxx" element={<Banxx />} />
      <Route path="/weekly-spark" element={<WeeklySpark />} />
      <Route path="/gift-card-success" element={<GiftCardSuccess />} />
      <Route path="/redeem-gift-card" element={<RedeemGiftCard />} />
      <Route path="/redeem" element={<RedeemGiftCard />} />
      <Route path="/sponsor-success" element={<SponsorSuccess />} />
      <Route path="/purchase-success" element={<PurchaseSuccess />} />
      <Route path="/benefits" element={<Benefits />} />
      {/* Tester Portal Routes */}
      <Route path="/tester-portal" element={<TesterPortal />} />
      <Route path="/tester-portal/welcome" element={<TesterWelcome />} />
      <Route path="/tester-portal/dashboard" element={<TesterDashboard />} />
      <Route path="/tester-portal/tester/:testerId" element={<TesterChecklist />} />
      <Route path="/tester-portal/admin" element={<TesterAdmin />} />
      <Route path="/feedback-analyzer" element={<FeedbackAnalyzer />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function ScrollToTopOnNav() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useTrackAppNavigation();
  return null;
}

function App() {
  return (
    <GlobalErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <BrowserRouter>
          <ScrollToTopOnNav />
          <SitePasswordGate>
            <AuthProvider>
              <AgentProvider>
                <CFOOutputProvider>
                  <CreditProvider>
                    <SurpriseCreditProvider>
                      <Toaster />
                      <Sonner />
                      <CookieConsent />
                      <GlobalBackButton />
                      <UpgradePrompt />
                      <AppRoutes />
                    </SurpriseCreditProvider>
                  </CreditProvider>
                </CFOOutputProvider>
              </AgentProvider>
            </AuthProvider>
          </SitePasswordGate>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </GlobalErrorBoundary>
  );
}

export default App;