import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Award, Sparkles, PartyPopper, Check } from "lucide-react";

interface CreditClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  creditsAmount: number;
  testerName: string;
  onClaimCredits: () => Promise<void>;
}

// Confetti particle component
const ConfettiParticle = ({ delay, x }: { delay: number; x: number }) => {
  const colors = ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  return (
    <motion.div
      className="absolute w-3 h-3 rounded-sm"
      style={{ 
        backgroundColor: color,
        left: `${x}%`,
        top: -10,
      }}
      initial={{ y: 0, opacity: 1, rotate: 0 }}
      animate={{ 
        y: 400, 
        opacity: 0, 
        rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
        x: (Math.random() - 0.5) * 200,
      }}
      transition={{ 
        duration: 2 + Math.random(), 
        delay,
        ease: "easeOut",
      }}
    />
  );
};

export const CreditClaimModal = ({
  isOpen,
  onClose,
  creditsAmount,
  testerName,
  onClaimCredits,
}: CreditClaimModalProps) => {
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [confettiParticles, setConfettiParticles] = useState<{ id: number; delay: number; x: number }[]>([]);

  useEffect(() => {
    if (isOpen && !claimed) {
      // Generate confetti particles
      const particles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        delay: Math.random() * 0.5,
        x: Math.random() * 100,
      }));
      setConfettiParticles(particles);
    }
  }, [isOpen, claimed]);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await onClaimCredits();
      setClaimed(true);
      // Generate more confetti on claim
      const particles = Array.from({ length: 80 }, (_, i) => ({
        id: i + 100,
        delay: Math.random() * 0.3,
        x: Math.random() * 100,
      }));
      setConfettiParticles(particles);
    } catch (error) {
      console.error("Failed to claim credits:", error);
    } finally {
      setClaiming(false);
    }
  };

  const handleClose = () => {
    setClaimed(false);
    setConfettiParticles([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md border-none bg-gradient-to-br from-primary/20 via-background to-accent/20 overflow-hidden">
        {/* Confetti container */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <AnimatePresence>
            {confettiParticles.map((particle) => (
              <ConfettiParticle key={particle.id} delay={particle.delay} x={particle.x} />
            ))}
          </AnimatePresence>
        </div>

        <div className="relative z-10 text-center py-6">
          {!claimed ? (
            <>
              {/* Celebration Icon */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", duration: 0.8, bounce: 0.5 }}
                className="mx-auto mb-6"
              >
                <div className="relative">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/30">
                    <PartyPopper className="w-12 h-12 text-white" />
                  </div>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="absolute -inset-2"
                  >
                    <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-yellow-400" />
                    <Sparkles className="absolute -bottom-1 -left-1 w-5 h-5 text-amber-400" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Congratulations Text */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  🎉 Congratulations, {testerName.split(" ")[0]}!
                </h2>
                <p className="text-muted-foreground mb-6">
                  You've completed all testing steps!
                </p>
              </motion.div>

              {/* Credits Display */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-gradient-to-r from-primary/20 to-accent/20 rounded-2xl p-6 mb-6 border border-primary/30"
              >
                <div className="flex items-center justify-center gap-3">
                  <Award className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">You've earned</p>
                    <motion.p
                      initial={{ scale: 1 }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 0.5, delay: 0.8, repeat: 2 }}
                      className="text-4xl font-bold text-primary"
                    >
                      {creditsAmount} BANXX
                    </motion.p>
                    <p className="text-xs text-muted-foreground">credits</p>
                  </div>
                </div>
              </motion.div>

              {/* Claim Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Button
                  onClick={handleClaim}
                  disabled={claiming}
                  size="lg"
                  className="w-full gap-2 text-lg py-6 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/30"
                >
                  {claiming ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="w-5 h-5" />
                      </motion.div>
                      Claiming...
                    </>
                  ) : (
                    <>
                      <Award className="w-5 h-5" />
                      Claim Your Credits!
                    </>
                  )}
                </Button>
              </motion.div>
            </>
          ) : (
            /* Claimed State */
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", duration: 0.6 }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5, bounce: 0.6 }}
                className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30"
              >
                <Check className="w-12 h-12 text-white" />
              </motion.div>

              <h2 className="text-2xl font-bold text-foreground mb-2">
                Credits Claimed! 🚀
              </h2>
              <p className="text-muted-foreground mb-4">
                <span className="text-primary font-bold">{creditsAmount} BANXX</span> credits have been added to your account!
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                Thank you for helping us improve our platform!
              </p>

              <Button onClick={handleClose} variant="outline" size="lg" className="w-full">
                Done
              </Button>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
