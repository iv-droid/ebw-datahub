import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Check, X, UserCircle } from "lucide-react";
import { toast } from "sonner";

interface HandleEditorProps {
  userId: string;
  currentHandle: string | null;
  onUpdate?: (newHandle: string) => void;
}

export const HandleEditor = ({ userId, currentHandle, onUpdate }: HandleEditorProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newHandle, setNewHandle] = useState(currentHandle || "");
  const queryClient = useQueryClient();

  const updateHandle = useMutation({
    mutationFn: async (handle: string) => {
      const { error } = await supabase
        .from("network_profiles")
        .update({ anonymous_alias: handle })
        .eq("user_id", userId);

      if (error) throw error;
      return handle;
    },
    onSuccess: (handle) => {
      toast.success("Handle updated successfully!");
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["network-profile"] });
      onUpdate?.(handle);
    },
    onError: (error) => {
      toast.error("Failed to update handle: " + error.message);
    },
  });

  const handleSubmit = () => {
    if (newHandle.trim().length < 2) {
      toast.error("Handle must be at least 2 characters");
      return;
    }
    if (newHandle.trim().length > 20) {
      toast.error("Handle must be 20 characters or less");
      return;
    }
    updateHandle.mutate(newHandle.trim());
  };

  const handleCancel = () => {
    setNewHandle(currentHandle || "");
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div className="flex items-center gap-2">
        <UserCircle className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">{currentHandle || "No handle set"}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={() => setIsEditing(true)}
        >
          <Pencil className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Label className="sr-only">Handle</Label>
      <Input
        value={newHandle}
        onChange={(e) => setNewHandle(e.target.value)}
        placeholder="Enter your handle"
        className="h-8 w-40"
        maxLength={20}
        autoFocus
      />
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-100"
        onClick={handleSubmit}
        disabled={updateHandle.isPending}
      >
        <Check className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-100"
        onClick={handleCancel}
        disabled={updateHandle.isPending}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
};
