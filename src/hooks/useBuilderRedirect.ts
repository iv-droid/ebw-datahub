import { useCallback, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const BUILDER_URL = "https://signinbuilder.lovable.app";

export function useBuilderRedirect() {
  const [isLoading, setIsLoading] = useState(false);

  const goToBuilder = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-builder-token");

      if (error || !data?.token) {
        console.error("[Builder] Token error:", error || data);
        toast.error("Could not connect to Builder. Please try again.");
        return;
      }

      // Redirect to builder with signed token
      window.location.href = `${BUILDER_URL}/auth?token=${encodeURIComponent(data.token)}`;
    } catch (err) {
      console.error("[Builder] Redirect error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { goToBuilder, isLoading };
}
