import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Gem, AlertTriangle, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

interface AssessmentConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isGoldPlus?: boolean;
  adjustedPrice?: number;
}

export const AssessmentConfirmDialog = ({
  open,
  onOpenChange,
  onConfirm,
  isGoldPlus = false,
  adjustedPrice = 197,
}: AssessmentConfirmDialogProps) => {
  if (isGoldPlus) {
    // GOLD+ members get the assessment included
    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-500/10 rounded-full p-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <AlertDialogTitle className="text-xl">
                Your ONE Blueprint is Included!
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-left space-y-3">
              <p>
                As a valued GOLD+ member, your Full Assessment & ONE Blueprint 
                is included at no additional charge.
              </p>
              <p className="text-sm text-muted-foreground">
                You'll receive your personalized 40+ page strategy document 
                after completing the assessment.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={onConfirm}
              className="bg-green-600 hover:bg-green-700"
            >
              Start My Assessment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // Non-GOLD+ members see the payment confirmation
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-orange-500/10 rounded-full p-2">
              <Gem className="h-6 w-6 text-orange-600" />
            </div>
            <AlertDialogTitle className="text-xl">
              Confirm Assessment Purchase
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-left space-y-4">
            <p>
              Your card will be charged <strong className="text-foreground">${adjustedPrice}/Annual</strong> for 
              the Full Assessment & ONE Blueprint.
            </p>
            
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800 dark:text-amber-200">
                <strong>Non-Refundable:</strong> This is a digital deliverable. 
                Once you initiate or receive your personalized 40+ page ONE Blueprint, 
                the purchase cannot be refunded.
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              By proceeding, you agree to our{" "}
              <Link to="/terms" className="text-primary hover:underline">
                Terms of Service
              </Link>
              .
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="bg-orange-600 hover:bg-orange-700"
          >
            Confirm & Pay ${adjustedPrice}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
