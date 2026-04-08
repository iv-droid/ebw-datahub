import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MessageCircle, ClipboardList, ArrowRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import IVCoffeeChat from "./IVCoffeeChat";

interface GetStartedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function GetStartedModal({ open, onOpenChange }: GetStartedModalProps) {
  const [mode, setMode] = useState<"choose" | "chat">("choose");

  const handleOpenChange = (val: boolean) => {
    if (!val) setMode("choose");
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl w-[95vw] p-0 gap-0 overflow-hidden max-h-[90vh]">
        {mode === "choose" ? (
          <div className="p-8 sm:p-10 text-center">
            <p className="text-[10px] tracking-[0.3em] uppercase text-primary/70 font-semibold mb-3">
              Welcome to The ONE Ecosystem
            </p>
            <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-foreground mb-2">
              How Would You Like to Get Started?
            </h2>
            <p className="text-sm text-muted-foreground mb-10">
              Choose the path that feels right for you
            </p>

            <div className="grid sm:grid-cols-2 gap-5 max-w-lg mx-auto">
              {/* Chat with IV */}
              <button
                onClick={() => setMode("chat")}
                className="group flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-primary/20 bg-primary/5 hover:border-primary/50 hover:bg-primary/10 transition-all duration-300 text-left"
              >
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <MessageCircle className="w-7 h-7 text-primary" />
                </div>
                <div className="text-center">
                  <p className="font-montserrat font-bold text-foreground text-sm mb-1">
                    Talk with IV ☕
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Have a conversation — tell me about your vision and I'll guide you from there
                  </p>
                </div>
                <span className="text-xs text-primary font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                  Start chatting <ArrowRight className="w-3 h-3" />
                </span>
              </button>

              {/* Quick Assessment */}
              <Link
                to="/assessment/lite"
                onClick={() => handleOpenChange(false)}
                className="group flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-border hover:border-primary/30 hover:bg-muted/50 transition-all duration-300 text-left"
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <ClipboardList className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="text-center">
                  <p className="font-montserrat font-bold text-foreground text-sm mb-1">
                    Quick Click-Through
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Answer a few quick questions and get your ONE Signal Badge in under 10 minutes
                  </p>
                </div>
                <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1 group-hover:gap-2 group-hover:text-primary transition-all">
                  Start assessment <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            <p className="mt-8 text-[11px] text-muted-foreground">
              Both paths are <span className="font-semibold text-foreground">completely free</span> — choose whichever feels right
            </p>
          </div>
        ) : (
          <div className="flex flex-col h-[80vh]">
            <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card">
              <button
                onClick={() => setMode("choose")}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                ← Back to options
              </button>
              <p className="text-xs font-semibold text-foreground">☕ Virtual Coffee with IV</p>
              <button onClick={() => handleOpenChange(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <IVCoffeeChat />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
