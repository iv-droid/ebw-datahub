import { useState } from "react";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";

const FloatingBanxxPill = () => {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);

  // Only show on home page
  if (dismissed || location.pathname !== "/") {
    return null;
  }

  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("open-gift-card-modal"));
  };

  return (
    <div className="fixed top-[72px] left-6 z-40 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="relative">
        <button
          onClick={() => setDismissed(true)}
          className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-background rounded-full shadow-md flex items-center justify-center hover:bg-muted transition-colors z-10 border border-border"
          aria-label="Dismiss"
        >
          <X className="w-2.5 h-2.5 text-muted-foreground" />
        </button>
        <button
          onClick={handleClick}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/30 bg-primary/5 backdrop-blur-sm text-primary shadow-lg hover:bg-primary/10 hover:border-primary/50 active:scale-[0.97] transition-all duration-200"
        >
          <span className="font-montserrat font-semibold text-[10px] uppercase tracking-[0.2em] whitespace-nowrap">
            BANXX Accepted Inside EBW Worldwide. Learn More.
          </span>
        </button>
      </div>
    </div>
  );
};

export default FloatingBanxxPill;
