import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Check } from 'lucide-react';

const STORAGE_KEY = 'ebw_welcome_popup_seen';

export function WelcomePopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if user has already seen the popup
    const hasSeenPopup = localStorage.getItem(STORAGE_KEY);
    if (!hasSeenPopup) {
      // Small delay to let the page load first
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setIsOpen(false);
  };

  const availableFeatures = [
    "IV is the orchestrator and she will guide you",
    "Set up your profile with pricing and links to hire you, links to your business and links to (and/or set up) your Stripe account so you can get paid",
    "Take your Full Assessment if you have upgraded to a paid version",
    "You can set up your BANXX wallet",
    "You can explore the earnings calculator",
    "You can begin to explore ONETV and The ONEBOARD and request to host a show (new programming opens in March)",
    "You can spread the word and invite others in! (Earn BANXX) and so much more..."
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-gradient-to-br from-background to-muted border-2 border-primary/20">
        <DialogHeader>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            <DialogTitle className="text-2xl font-bold text-center text-gradient-gold">
              Welcome!
            </DialogTitle>
            <Sparkles className="w-6 h-6 text-primary animate-pulse" />
          </div>
        </DialogHeader>
        
        <div className="space-y-3 text-foreground/90">
          <p className="text-center font-medium text-sm">
            You are one of the very first leaders to enter the ONE Ecosystem.
          </p>
          
          <p className="text-center text-muted-foreground text-xs">
            Please have fun <span className="font-semibold text-primary">AND</span> do so with care! We are going as fast as possible and from here on out there will continue to be updates.
          </p>
          
          <div className="bg-primary/5 rounded-xl p-3 border border-primary/10">
            <p className="font-semibold text-center mb-2 text-xs">
              Right now— here is what is available to you once you Turn On Your ONE Signal:
            </p>
            
            <ul className="space-y-1.5">
              {availableFeatures.map((feature, index) => (
                <li key={index} className="flex items-start gap-2 text-xs">
                  <Check className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <Button 
            onClick={handleClose} 
            className="w-full mt-4"
            size="lg"
          >
            Let's Go! 🚀
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
