/**
 * TestModeBanner
 * 
 * Visible indicator when Test Mode is active, showing target user
 * and providing one-click disable.
 */

import { AlertTriangle, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TestModeBannerProps {
  isEnabled: boolean;
  targetUserName: string | null;
  targetUserId: string | null;
  onDisable: () => void;
}

export function TestModeBanner({ 
  isEnabled, 
  targetUserName, 
  targetUserId,
  onDisable 
}: TestModeBannerProps) {
  if (!isEnabled) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-amber-500 text-amber-950 px-4 py-2 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5" />
        <span className="font-semibold">TEST MODE</span>
        <Badge variant="secondary" className="bg-amber-100 text-amber-900 gap-1">
          <User className="h-3 w-3" />
          Writing to: {targetUserName || targetUserId?.slice(0, 8)}
        </Badge>
        <span className="text-sm opacity-80">
          All artifacts will be saved to this user's profile
        </span>
      </div>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={onDisable}
        className="text-amber-950 hover:bg-amber-400 gap-1"
      >
        <X className="h-4 w-4" />
        Disable
      </Button>
    </div>
  );
}
