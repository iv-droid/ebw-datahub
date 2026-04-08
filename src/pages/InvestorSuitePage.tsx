/**
 * InvestorSuitePage
 * 
 * Main page for the Investor Suite of Tools.
 * Includes the Investment Readiness Checklist with Warren guidance.
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Target, TrendingUp, FileText, Users, Compass, UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { InnerPageHeader } from "@/components/layout/InnerPageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvestorReadinessChecklist } from "@/components/investor/InvestorReadinessChecklist";
import { useInvestorReadiness } from "@/hooks/useInvestorReadiness";
import { useGroundMe } from "@/hooks/useGroundMe";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function InvestorSuitePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("checklist");
  const [groundMeOpen, setGroundMeOpen] = useState(false);
  const [warrenReviewOpen, setWarrenReviewOpen] = useState(false);
  
  const { getSummary, gaps } = useInvestorReadiness();
  const { getGroundMeText, canGroundMe, isLoading } = useGroundMe();

  const handleGroundMe = () => {
    setGroundMeOpen(true);
  };

  const handleReviewWithWarren = () => {
    setWarrenReviewOpen(true);
  };

  const handleRequestWarren = () => {
    handleReviewWithWarren();
  };

  // Generate Warren's review content
  const getWarrenReviewText = () => {
    if (!canGroundMe) {
      return "I can't see your Investor Suite state yet—open Investor Suite once to initialize your checklist.";
    }

    let text = `**📋 Warren's Investment Readiness Review**\n\n`;
    text += `${getSummary()}\n\n`;
    text += `**Top 10 Gaps to Address:**\n\n`;
    
    gaps.slice(0, 10).forEach((gap, i) => {
      text += `${i + 1}. [ ] **${gap.label}**\n   Section: ${gap.sectionTitle}\n\n`;
    });

    if (gaps.length > 10) {
      text += `\n*...and ${gaps.length - 10} more items to complete.*\n`;
    }

    text += `\n---\n\n*Warren is your Investment Readiness Guide. He walks you through this checklist step-by-step, explains why each item matters to investors, and flags gaps without ever selling. Purely diligence, discipline, and clarity.*`;

    return text;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <InnerPageHeader 
        title="Investor Suite" 
        subtitle="Your path to investor readiness" 
        icon={<Target className="w-4 h-4 text-primary" />}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleGroundMe}
              disabled={isLoading}
              className="gap-2 hidden sm:inline-flex"
            >
              <Compass className="w-4 h-4" />
              Ground Me
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleReviewWithWarren}
              disabled={isLoading}
              className="gap-2 hidden sm:inline-flex"
            >
              <UserCheck className="w-4 h-4" />
              Review with Warren
            </Button>
          </>
        }
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="checklist" className="gap-2">
                <FileText className="w-4 h-4" />
                Readiness Checklist
              </TabsTrigger>
              <TabsTrigger value="tools" className="gap-2" disabled>
                <TrendingUp className="w-4 h-4" />
                Tools (Coming Soon)
              </TabsTrigger>
              <TabsTrigger value="network" className="gap-2" disabled>
                <Users className="w-4 h-4" />
                Network (Coming Soon)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="checklist">
              <InvestorReadinessChecklist onRequestWarren={handleRequestWarren} />
            </TabsContent>

            <TabsContent value="tools">
              <div className="text-center py-12 text-muted-foreground">
                Investor tools coming soon...
              </div>
            </TabsContent>

            <TabsContent value="network">
              <div className="text-center py-12 text-muted-foreground">
                Investor network coming soon...
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>

      {/* Ground Me Dialog */}
      <Dialog open={groundMeOpen} onOpenChange={setGroundMeOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-primary" />
              IV: Ground Me
            </DialogTitle>
            <DialogDescription>
              Your current investor readiness status
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
              {getGroundMeText()}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Warren Review Dialog */}
      <Dialog open={warrenReviewOpen} onOpenChange={setWarrenReviewOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" />
              Review with Warren
            </DialogTitle>
            <DialogDescription>
              Investment Readiness Guide — diligence, discipline, clarity
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
              {getWarrenReviewText()}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
