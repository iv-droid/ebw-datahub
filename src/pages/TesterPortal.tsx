import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { Lock, ArrowRight, TestTube } from "lucide-react";

const TesterPortal = () => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: queryError } = await supabase
        .from("tester_access_codes")
        .select("id, tester_id")
        .eq("code", code.trim())
        .eq("is_active", true)
        .maybeSingle();

      if (queryError) throw queryError;

      if (data && data.tester_id) {
        localStorage.setItem("tester_authenticated", "true");
        localStorage.setItem("tester_access_code_id", data.id);
        localStorage.setItem("tester_id", data.tester_id);
        navigate("/tester-portal/welcome");
      } else if (data && !data.tester_id) {
        setError("Access code is not linked to a tester profile. Please contact support.");
      } else {
        setError("Invalid access code. Please try again.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl p-8 shadow-xl animate-fade-in">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <TestTube className="w-8 h-8 text-primary" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center text-foreground mb-2">
            Tester Portal
          </h1>
          <p className="text-muted-foreground text-center mb-8">
            Enter your access code to continue
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Access Code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-12 pl-10 text-center text-lg tracking-widest"
                autoFocus
              />
            </div>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <Button 
              type="submit" 
              className="w-full h-12" 
              disabled={loading || !code.trim()}
            >
              {loading ? (
                "Verifying..."
              ) : (
                <>
                  Continue
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Access code provided by your team lead
          </p>
        </div>
      </div>
    </div>
  );
};

export default TesterPortal;
