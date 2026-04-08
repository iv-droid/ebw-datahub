import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Gift, Sparkles, Star } from "lucide-react";

interface SurpriseCreditClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  credits: number;
  action: string;
  onClaim: () => Promise<void>;
}

const ConfettiParticle = ({ delay }: { delay: number }) => {
  const colors = ["#FFD700", "#FF6B6B", "#4ECDC4", "#A78BFA", "#F472B6"];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const randomX = Math.random() * 100;
  const randomDuration = 2 + Math.random() * 2;

  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full"
      style={{ backgroundColor: randomColor, left: `${randomX}%`, top: -10 }}
      initial={{ y: 0, opacity: 1, rotate: 0 }}
      animate={{
        y: 400,
        opacity: 0,
        rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
      }}
      transition={{
        duration: randomDuration,
        delay,
        ease: "easeOut",
      }}
    />
  );
};

export const SurpriseCreditClaimModal = ({
  isOpen,
  onClose,
  credits,
  action,
  onClaim,
}: SurpriseCreditClaimModalProps) => {
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [particles, setParticles] = useState<number[]>([]);

  useEffect(() => {
    if (isOpen) {
      setParticles(Array.from({ length: 30 }, (_, i) => i));
      setClaimed(false);
      setClaiming(false);
    }
  }, [isOpen]);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await onClaim();
      setClaimed(true);
      setParticles(Array.from({ length: 50 }, (_, i) => i));
    } finally {
      setClaiming(false);
    }
  };

  const handleClose = () => {
    setClaimed(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md border-0 bg-gradient-to-br from-amber-50 via-white to-rose-50 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((i) => (
            <ConfettiParticle key={i} delay={i * 0.05} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {!claimed ? (
            <motion.div
              key="surprise"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="text-center py-6 relative z-10"
            >
              <motion.div
                animate={{
                  rotate: [0, -10, 10, -10, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                className="inline-block mb-4"
              >
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center shadow-lg">
                  <Gift className="w-10 h-10 text-white" />
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  Surprise!
                  <Sparkles className="w-5 h-5 text-amber-500" />
                </h2>
                <p className="text-muted-foreground mb-4">
                  You've earned BANXX credits for {action}!
                </p>
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="mb-6"
              >
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-100 to-rose-100 px-6 py-3 rounded-full">
                  <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                  <span className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-rose-600 bg-clip-text text-transparent">
                    +{credits}
                  </span>
                  <span className="text-lg font-semibold text-muted-foreground">
                    BANXX
                  </span>
                </div>
              </motion.div>

              <Button
                onClick={handleClaim}
                disabled={claiming}
                className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white px-8 py-3 text-lg font-semibold shadow-lg"
              >
                {claiming ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                ) : (
                  "Claim Now!"
                )}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="claimed"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-6 relative z-10"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5 }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-lg"
              >
                <Star className="w-10 h-10 text-white fill-white" />
              </motion.div>

              <h2 className="text-2xl font-bold text-foreground mb-2">
                Credits Claimed!
              </h2>
              <p className="text-muted-foreground mb-6">
                Your BANXX wallet has been updated
              </p>

              <Button onClick={handleClose} variant="outline" className="px-8">
                Continue
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};
