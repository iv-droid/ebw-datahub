import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Video, CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface TestShowRsvpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TEST_SHOW = {
  id: "test-session-iv-feb-5-2026",
  title: "LIVE Updates and Testing Feedback with IV",
  day: "Thursday",
  date: "February 5, 2026",
  time: "11-12PM CST",
  seatLimit: 15,
  zoomLink: "https://us02web.zoom.us/j/1234567890?pwd=TestSession2026",
};

export function TestShowRsvpDialog({ open, onOpenChange }: TestShowRsvpDialogProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleSubmit = async () => {
    if (!user?.id) return;
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('show_rsvps')
        .insert({
          user_id: user.id,
          show_id: TEST_SHOW.id,
          show_title: TEST_SHOW.title,
          show_day: TEST_SHOW.day,
          show_time: TEST_SHOW.time,
          seat_limit: TEST_SHOW.seatLimit,
          zoom_link: TEST_SHOW.zoomLink,
        });

      if (error) {
        if (error.code === '23505') {
          toast.info("You've already registered for this session!");
          onOpenChange(false);
          return;
        }
        throw error;
      }

      setIsConfirmed(true);
      queryClient.invalidateQueries({ queryKey: ['show-rsvps-all'] });
      queryClient.invalidateQueries({ queryKey: ['show-rsvps-user'] });
      
      toast.success("You're registered! Check your dashboard for Zoom details.", {
        duration: 5000,
      });
    } catch (error) {
      console.error("RSVP error:", error);
      toast.error("Failed to register. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isConfirmed) {
      navigate('/dashboard');
    }
    onOpenChange(false);
    setIsConfirmed(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {!isConfirmed ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Confirm Your RSVP
              </DialogTitle>
              <DialogDescription>
                You're about to reserve a seat for this exclusive test session.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <h3 className="font-semibold text-lg">{TEST_SHOW.title}</h3>
                
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {TEST_SHOW.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {TEST_SHOW.time}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <Users className="h-3 w-3" />
                    {TEST_SHOW.seatLimit} spots available
                  </Badge>
                  <Badge className="bg-red-500 text-white animate-pulse">
                    TEST SESSION
                  </Badge>
                </div>
              </div>
              
              <div className="text-sm text-muted-foreground bg-primary/5 border border-primary/20 rounded-lg p-3">
                <p className="font-medium text-foreground mb-1">What happens next:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Your RSVP will be confirmed immediately</li>
                  <li>Zoom link will appear in your dashboard</li>
                  <li>You'll get a reminder before the session</li>
                </ul>
              </div>
            </div>
            
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Submit RSVP
                  </>
                )}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                You're In!
              </DialogTitle>
            </DialogHeader>
            
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-1">{TEST_SHOW.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {TEST_SHOW.date} • {TEST_SHOW.time}
                </p>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-4 text-sm">
                <p className="font-medium mb-2">Your Zoom link is now available!</p>
                <p className="text-muted-foreground">
                  Head to your dashboard to view the meeting details and join the session.
                </p>
              </div>
            </div>
            
            <DialogFooter>
              <Button onClick={handleClose} className="w-full gap-2">
                <Video className="h-4 w-4" />
                Go to Dashboard
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
