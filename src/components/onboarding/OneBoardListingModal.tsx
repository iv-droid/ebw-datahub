/**
 * OneBoardListingModal — Quick 3-field modal for listing on The ONE Board.
 * Auto-populates from WOW profile; user only sets rate, duration, and availability.
 */

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, DollarSign, Clock, ToggleRight } from 'lucide-react';

interface OneBoardListingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (result: { expert_id: string; banxx_awarded: boolean; banxx_amount: number }) => void;
}

export function OneBoardListingModal({ open, onOpenChange, onSuccess }: OneBoardListingModalProps) {
  const [hourlyRate, setHourlyRate] = useState<string>('');
  const [sessionDuration, setSessionDuration] = useState<string>('15');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke('list-on-oneboard', {
        body: {
          hourly_rate: hourlyRate ? parseInt(hourlyRate, 10) : null,
          session_duration_minutes: parseInt(sessionDuration, 10),
          is_available: isAvailable,
        },
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Failed to list');

      toast({
        title: data.message || "You're listed on The ONE Board! 🎉",
        description: data.banxx_awarded
          ? `+${data.banxx_amount} BANXX credited to your wallet`
          : 'Your listing is now live',
      });

      onSuccess?.({
        expert_id: data.expert_id,
        banxx_awarded: data.banxx_awarded,
        banxx_amount: data.banxx_amount,
      });
      onOpenChange(false);
    } catch (err) {
      console.error('Listing error:', err);
      toast({
        title: 'Could not create listing',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            List on The ONE Board
          </DialogTitle>
          <DialogDescription>
            Your WOW profile will be used automatically. Just set your availability and pricing below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Rate */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              Rate per 15-min session (USD)
            </Label>
            <Input
              type="number"
              placeholder="e.g. 50 (leave blank for free)"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              min={0}
            />
            <p className="text-xs text-muted-foreground">
              Leave blank if you want to offer free sessions or set pricing later.
            </p>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Clock className="w-4 h-4 text-muted-foreground" />
              Default session length
            </Label>
            <Select value={sessionDuration} onValueChange={setSessionDuration}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="45">45 minutes</SelectItem>
                <SelectItem value="60">60 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Availability */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <Label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <ToggleRight className="w-4 h-4 text-muted-foreground" />
              Available for bookings
            </Label>
            <Switch checked={isAvailable} onCheckedChange={setIsAvailable} />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Maybe Later
          </Button>
          <Button
            className="flex-1 gap-2"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isSubmitting ? 'Listing...' : 'List Me'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
