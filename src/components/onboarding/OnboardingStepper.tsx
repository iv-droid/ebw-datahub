import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface OnboardingStepperProps {
  currentStep: 1 | 2 | 3;
  steps?: string[];
}

const DEFAULT_STEPS = ['Your Site', 'BANXX Wallet', 'Profile'];

export function OnboardingStepper({ currentStep, steps = DEFAULT_STEPS }: OnboardingStepperProps) {
  return (
    <div className="flex items-center justify-center gap-2 py-6">
      {steps.map((label, i) => {
        const stepNum = i + 1;
        const isComplete = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;

        return (
          <div key={label} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                  isComplete
                    ? 'bg-primary text-primary-foreground'
                    : isCurrent
                    ? 'bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2 ring-offset-background'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {isComplete ? <Check className="w-4 h-4" /> : stepNum}
              </motion.div>
              <span className={`text-[10px] font-medium ${
                isCurrent ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-12 h-px mb-5 ${
                isComplete ? 'bg-primary' : 'bg-border'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
