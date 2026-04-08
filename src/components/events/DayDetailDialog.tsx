import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Ticket, LogIn, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useShowRsvp, getRandomSeatLimit } from "@/hooks/useShowRsvp";
import { scheduleData } from "@/pages/OneTvSchedule";
import { toast } from "sonner";

interface DayEvent {
  title: string;
  color: string;
  time?: string;
}

interface DayDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  day: number;
  month: number;
  year: number;
  events: DayEvent[];
}

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function DayDetailDialog({ open, onOpenChange, day, month, year, events }: DayDetailDialogProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    hasUserRsvpd,
    rsvp,
    isRsvping,
    getRsvpCount,
  } = useShowRsvp();

  const date = new Date(year, month, day);
  const dayName = dayNames[date.getDay()];

  // Try to match calendar events to schedule data for RSVP
  const findShowMatch = (event: DayEvent) => {
    return scheduleData.find(show => {
      const titleMatch = show.title.toLowerCase().includes(event.title.toLowerCase().split("–")[0].trim()) ||
        event.title.toLowerCase().includes(show.title.toLowerCase().split(" ").slice(0, 2).join(" "));
      return titleMatch;
    });
  };

  const handleRsvp = (show: typeof scheduleData[0]) => {
    if (!user) {
      toast.error("Please sign in to RSVP", {
        action: {
          label: "Sign In",
          onClick: () => navigate('/auth'),
        },
      });
      return;
    }
    rsvp({
      showId: show.id,
      showTitle: show.title,
      showDay: show.day,
      showTime: show.time,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="h-5 w-5 text-primary" />
            {dayName}, {monthNames[month]} {day}, {year}
          </DialogTitle>
        </DialogHeader>

        {events.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No events scheduled for this day.</p>
        ) : (
          <div className="space-y-4 mt-2">
            {events.map((event, idx) => {
              const matchedShow = findShowMatch(event);
              const alreadyRsvpd = matchedShow ? hasUserRsvpd(matchedShow.id) : false;

              return (
                <div key={idx} className="rounded-xl border p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`w-3 h-3 rounded-full ${event.color} shrink-0`} />
                        <h4 className="font-semibold text-base">{event.title}</h4>
                      </div>
                      {event.time && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {event.time}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Show description if matched */}
                  {matchedShow && (
                    <p className="text-sm text-muted-foreground">{matchedShow.description}</p>
                  )}

                  {matchedShow && (
                    <div className="flex flex-wrap items-center gap-2">
                      {matchedShow.host && (
                        <Badge variant="secondary" className="text-xs">
                          Host: {matchedShow.host}
                        </Badge>
                      )}
                      {matchedShow.frequency && (
                        <Badge variant="outline" className="text-xs">
                          {matchedShow.frequency}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* RSVP section */}
                  {matchedShow && (
                    <div className="flex items-center gap-2 pt-1">
                      {!user ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5"
                          onClick={() => navigate('/auth')}
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          Sign in to RSVP
                        </Button>
                      ) : alreadyRsvpd ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200">
                          ✓ You're RSVPd
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleRsvp(matchedShow)}
                          disabled={isRsvping}
                          className="gap-1.5"
                        >
                          <Ticket className="h-3.5 w-3.5" />
                          RSVP Free
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Link to full schedule */}
        <div className="pt-4 border-t mt-4">
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={() => {
              onOpenChange(false);
              navigate('/onetv-schedule');
            }}
          >
            <ExternalLink className="h-4 w-4" />
            View Full Schedule & Manage RSVPs
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}