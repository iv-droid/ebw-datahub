import { useState, lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";

const IndexOneSignal = lazy(() => import("./IndexOneSignal"));
const IndexOptionB = lazy(() => import("./IndexOptionB"));

const Index = () => { // rebuild trigger
  const [view, setView] = useState<"A" | "B">("B");

  return (
    <div className="relative">
      {/* Floating toggle for Founders 50 to compare */}
      <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 bg-card border border-border rounded-full shadow-2xl px-4 py-2">
        <span className="text-xs font-medium text-muted-foreground mr-1">Landing Page:</span>
        <button
          onClick={() => setView("A")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
            view === "A"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Option A
        </button>
        <button
          onClick={() => setView("B")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
            view === "B"
              ? "bg-[hsl(24,85%,58%)] text-white shadow"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Option B
        </button>
      </div>

      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>}>
        {view === "A" ? <IndexOptionB /> : <IndexOneSignal />}
      </Suspense>
    </div>
  );
};

export default Index;
