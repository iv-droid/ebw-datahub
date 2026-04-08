import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Mail, ExternalLink, Sparkles, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";

const ASSESSMENT_URL = "https://ebwworldwide.brilliantassessments.com/Home/Index/?responseCode=ztF4wrDslAshrkpL0uSNRWrBhpGHTFj4ymq6KmYJ38uBbMsrLbiUOok9HypJRNYz64wrDslAshNcG4wrDslAshvJOELI4rHBtCBTcA498RFMpjpNDTEzMjEzNTIeQu0aLs";

const AssessmentSuccess = () => {
  const [countdown, setCountdown] = useState(8);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Redirect to the actual assessment
          window.location.href = ASSESSMENT_URL;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <UniversalNavbar />
      
      <main className="flex-1 flex items-center justify-center py-16 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <Card className="border-0 shadow-2xl bg-card overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
            
            <CardContent className="p-8 text-center">
              {/* Success Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6"
              >
                <CheckCircle className="w-12 h-12 text-green-600" />
              </motion.div>

              {/* Thank You Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  Payment Successful!
                </h1>
                <p className="text-muted-foreground mb-6">
                  Your Full Assessment & ONEBlueprint is now unlocked. Let's get started!
                </p>
              </motion.div>

              {/* Redirect Notice */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-muted/50 border border-border rounded-xl p-5 mb-6"
              >
                <div className="flex items-center justify-center gap-3 mb-3">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  <span className="text-muted-foreground">
                    Redirecting to your assessment in <strong className="text-foreground">{countdown}</strong> seconds...
                  </span>
                </div>
              </motion.div>

              {/* What to Expect */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-orange-50 border border-orange-100 rounded-xl p-5 mb-6 text-left"
              >
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Before You Begin
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Set aside 1-2 hours for the best experience</li>
                  <li>• You can save progress and return later</li>
                  <li>• <strong className="text-foreground">Remember to manually save</strong> before exiting</li>
                  <li>• Your personalized 40+ page ONEBlueprint will be delivered upon completion</li>
                </ul>
              </motion.div>

              {/* Email Notice */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6"
              >
                <div className="flex items-center justify-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-amber-600" />
                  <span className="text-amber-800">
                    A confirmation email has been sent to your inbox.
                  </span>
                </div>
              </motion.div>

              {/* CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Button
                  asChild
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg"
                >
                  <a href={ASSESSMENT_URL}>
                    Start My Assessment Now
                    <ExternalLink className="ml-2 w-5 h-5" />
                  </a>
                </Button>
                
                <p className="text-xs text-muted-foreground mt-3">
                  If you're not redirected automatically, click the button above.
                </p>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default AssessmentSuccess;
