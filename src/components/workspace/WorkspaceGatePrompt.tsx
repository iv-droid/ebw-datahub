/**
 * WorkspaceGatePrompt
 * 
 * Prompts users to enable their EBW AI Gateway when entering Financials/Analyzer sections.
 * Non-blocking: users can dismiss and still use features with limited persistence.
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Database,
  Brain,
  Sparkles,
  X,
  AlertTriangle,
} from "lucide-react";
import { useWorkspace } from "@/contexts/WorkspaceContext";

interface WorkspaceGatePromptProps {
  onDismiss?: () => void;
  variant?: "banner" | "card";
}

export function WorkspaceGatePrompt({ onDismiss, variant = "banner" }: WorkspaceGatePromptProps) {
  const { workspaceState, enableWorkspace, dismissPrompt } = useWorkspace();
  const [dismissed, setDismissed] = useState(false);
  const [isEnabling, setIsEnabling] = useState(false);
  const [hasSeenPrompt, setHasSeenPrompt] = useState(false);

  useEffect(() => {
    // Check if user has dismissed this session
    const sessionDismissed = sessionStorage.getItem("workspace_prompt_dismissed");
    if (sessionDismissed === "true") {
      setDismissed(true);
    }
  }, []);

  // Don't show if workspace already enabled or dismissed
  if (workspaceState.isEnabled || workspaceState.isLoading || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("workspace_prompt_dismissed", "true");
    dismissPrompt();
    onDismiss?.();
  };

  const handleEnable = async () => {
    setIsEnabling(true);
    try {
      await enableWorkspace();
    } finally {
      setIsEnabling(false);
    }
  };

  if (variant === "card") {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/20">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm mb-1">
                    Enable Your EBW AI Gateway
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Your files, artifacts, and intelligence system will be stored 
                    privately for your business. Storage + database + AI models 
                    out of the box.
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge variant="secondary" className="text-xs gap-1">
                      <Database className="h-3 w-3" /> Private Storage
                    </Badge>
                    <Badge variant="secondary" className="text-xs gap-1">
                      <Brain className="h-3 w-3" /> AI Memory
                    </Badge>
                    <Badge variant="secondary" className="text-xs gap-1">
                      <Sparkles className="h-3 w-3" /> Free to Start
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={handleEnable}
                      disabled={isEnabling}
                      className="text-xs"
                    >
                      {isEnabling ? "Enabling..." : "Enable My Workspace"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDismiss}
                      className="text-xs text-muted-foreground"
                    >
                      Not Yet
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Note: This can't be undone once enabled.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0"
                  onClick={handleDismiss}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Banner variant (default)
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="border-b border-primary/20 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5"
      >
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Shield className="h-5 w-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                Enable your EBW AI Gateway for private storage & AI
              </p>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Free to start, pay as you scale. Storage + database + AI models out of the box.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              onClick={handleEnable}
              disabled={isEnabling}
              className="text-xs"
            >
              {isEnabling ? "Enabling..." : "Enable"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="text-xs"
            >
              Not Yet
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
