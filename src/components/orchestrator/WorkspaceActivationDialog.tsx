/**
 * WorkspaceActivationDialog
 * 
 * The moment of agency transfer - from "exploring" to "this is mine."
 * This is NOT a sales upsell. It's a capability unlock moment.
 * 
 * Language matters. Trust matters. Consent matters.
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Shield, Database, Brain, Sparkles, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

interface WorkspaceActivationDialogProps {
  open: boolean;
  onClose: () => void;
  onEnable: () => Promise<boolean>;
  triggerType?: 'artifact_created' | 'storage_requested' | 'memory_requested' | 'continuity_requested';
}

export function WorkspaceActivationDialog({
  open,
  onClose,
  onEnable,
  triggerType,
}: WorkspaceActivationDialogProps) {
  const [understood, setUnderstood] = useState(false);
  const [isEnabling, setIsEnabling] = useState(false);

  const handleEnable = async () => {
    if (!understood) return;
    
    setIsEnabling(true);
    try {
      const success = await onEnable();
      if (success) {
        // Dialog will close automatically on success
      }
    } finally {
      setIsEnabling(false);
    }
  };

  const features = [
    {
      icon: Database,
      title: "Private Database",
      description: "Your data, stored securely and privately for your business",
    },
    {
      icon: Shield,
      title: "Secure Storage",
      description: "Upload documents and files that stay within your workspace",
    },
    {
      icon: Brain,
      title: "AI Memory",
      description: "Your AI learns and remembers context over time",
    },
    {
      icon: Sparkles,
      title: "Dedicated Models",
      description: "AI models that grow smarter with your business",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Shield className="h-5 w-5 text-primary" />
            Activate Your EBW AI Gateway
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed pt-2">
            You're at the point where it makes sense to activate your own AI workspace.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Context message */}
          <p className="text-sm text-muted-foreground">
            Right now, you're working inside EBW.ONE's shared environment.
            If you'd like, we can activate your own backend and AI workspace, 
            so everything you build, upload, and decide is stored privately for 
            your business and grows smarter over time.
          </p>

          {/* Feature grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border/50"
              >
                <feature.icon className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-medium text-sm">{feature.title}</div>
                  <div className="text-xs text-muted-foreground">{feature.description}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Free start message */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm">
              <strong>Start free</strong> and scale when you're ready.
            </span>
          </div>

          {/* Irreversibility warning */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-amber-900 dark:text-amber-200">
              <strong>This becomes your foundation.</strong> Once enabled, your workspace 
              is permanent and can't be undone. Your data will belong to you.
            </div>
          </div>

          {/* Consent checkbox */}
          <div className="flex items-start gap-3 pt-2">
            <Checkbox 
              id="consent" 
              checked={understood}
              onCheckedChange={(checked) => setUnderstood(checked === true)}
            />
            <Label 
              htmlFor="consent" 
              className="text-sm leading-relaxed cursor-pointer"
            >
              I understand that enabling my workspace is permanent and that my 
              data will be stored privately for my business.
            </Label>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isEnabling}
            className="w-full sm:w-auto"
          >
            Not Yet — Keep Exploring
          </Button>
          <Button
            onClick={handleEnable}
            disabled={!understood || isEnabling}
            className="w-full sm:w-auto"
          >
            {isEnabling ? "Enabling..." : "Enable My Workspace"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
