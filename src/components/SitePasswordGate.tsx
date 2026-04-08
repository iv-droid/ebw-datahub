import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock } from "lucide-react";

interface SitePasswordGateProps {
  children: React.ReactNode;
}

const PASSCODE = "RSVPNOW";
const STORAGE_KEY = "ebw_early_access";

export function SitePasswordGate({ children }: SitePasswordGateProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_KEY) === "true") {
      setAuthenticated(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() === PASSCODE) {
      sessionStorage.setItem(STORAGE_KEY, "true");
      setAuthenticated(true);
      setError("");
    } else {
      setError("Invalid access code. Please try again.");
    }
  };

  if (authenticated) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center space-y-8">
        <div className="space-y-3">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Early Access</h1>
          <p className="text-muted-foreground">
            Welcome to the EBW.ONE platform preview. Enter your access code to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            placeholder="Enter access code"
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }}
            className="text-center text-lg tracking-widest uppercase"
            autoFocus
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg">
            Enter
          </Button>
        </form>

        <p className="text-xs text-muted-foreground">
          Confidential: Early Access — Invited Leaders Only
        </p>
      </div>
    </div>
  );
}

export default SitePasswordGate;
