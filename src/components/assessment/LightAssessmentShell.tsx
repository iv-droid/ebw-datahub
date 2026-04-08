import type { PropsWithChildren } from "react";

/**
 * Local light-theme wrapper for assessment result/capture screens.
 * Uses the same semantic tokens (HSL) by overriding CSS variables on a subtree.
 */
export function LightAssessmentShell({ children }: PropsWithChildren) {
  return (
    <div
      style={
        {
          // Core surfaces
          "--background": "0 0% 98%",
          "--foreground": "222 47% 10%",
          "--card": "0 0% 100%",
          "--card-foreground": "222 47% 10%",
          "--popover": "0 0% 100%",
          "--popover-foreground": "222 47% 10%",

          // Brand / actions (neutral, like your reference)
          "--primary": "222 15% 14%",
          "--primary-foreground": "0 0% 98%",

          // Supporting
          "--secondary": "0 0% 96%",
          "--secondary-foreground": "222 15% 14%",
          "--muted": "0 0% 95%",
          "--muted-foreground": "222 10% 40%",
          "--accent": "0 0% 92%",
          "--accent-foreground": "222 15% 14%",

          // Form
          "--border": "0 0% 88%",
          "--input": "0 0% 92%",
          "--ring": "222 15% 14%",

          // Keep destructive readable
          "--destructive": "0 72% 51%",
          "--destructive-foreground": "0 0% 98%",
        } as any
      }
      className="min-h-screen bg-background text-foreground"
    >
      {children}
    </div>
  );
}
