import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Ticket, Clock, Calendar, Tv, X, Users, Flame, ChevronRight, Bell, Video, ExternalLink } from "lucide-react";
import { useShowRsvp, getRandomSeatLimit } from "@/hooks/useShowRsvp";
import { format } from "date-fns";

export function MyShowRsvps() {
  const navigate = useNavigate();
  const { 
    userRsvps, 
    userWaitlist, 
    loadingUserRsvps, 
    loadingWaitlist,
    cancelRsvp,
    isCancellingRsvp,
    leaveWaitlist,
    isLeavingWaitlist,
    getRsvpCount,
  } = useShowRsvp();

  const hasReservations = userRsvps.length > 0 || userWaitlist.length > 0;

  if (loadingUserRsvps || loadingWaitlist) {
    return (
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Tv className="h-5 w-5 text-primary" />
            My Show Reservations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-16 bg-muted rounded-lg" />
            <div className="h-16 bg-muted rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2 min-w-0">
            <Tv className="h-5 w-5 text-primary shrink-0" />
            <span className="truncate">My Show Reservations</span>
          </CardTitle>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-1 text-primary shrink-0 text-xs px-2"
            onClick={() => navigate('/onetv-schedule')}
          >
            <span className="hidden sm:inline">View</span> Schedule
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasReservations ? (
          <div className="text-center py-6">
            <Ticket className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">
              No show reservations yet. Reserve your seat for LIVE Q&A!
            </p>
            <Button onClick={() => navigate('/onetv-schedule')} className="gap-2">
              <Tv className="h-4 w-4" />
              Browse ONE TV Schedule
            </Button>
          </div>
        ) : (
          <>
            {/* Active RSVPs */}
            {userRsvps.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-green-600">
                  <Ticket className="h-4 w-4" />
                  Reserved Seats ({userRsvps.length})
                </div>
                {userRsvps.map((rsvp) => {
                  const seatLimit = getRandomSeatLimit(rsvp.show_id);
                  const currentCount = getRsvpCount(rsvp.show_id);
                  const spotsLeft = seatLimit - currentCount;
                  
                  return (
                    <div 
                      key={rsvp.id}
                      className="bg-white/80 rounded-lg p-3 border border-green-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{rsvp.show_title}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {rsvp.show_day}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {rsvp.show_time}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                              ✓ Confirmed
                            </Badge>
                            {spotsLeft <= 5 && (
                              <span className="flex items-center gap-1 text-xs text-orange-600">
                                <Flame className="h-3 w-3" />
                                {spotsLeft} left
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary/80"
                            onClick={() => {
                              // TODO: Implement reminder functionality
                              alert(`Reminder set for ${rsvp.show_title}!`);
                            }}
                          >
                            <Bell className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => cancelRsvp(rsvp.show_id)}
                            disabled={isCancellingRsvp}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Zoom Link Section */}
                      {rsvp.zoom_link && (
                        <div className="mt-3 pt-3 border-t border-green-100">
                          <a
                            href={rsvp.zoom_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium"
                          >
                            <Video className="h-4 w-4" />
                            Join Zoom Meeting
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Waitlist Entries */}
            {userWaitlist.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-orange-600">
                  <Bell className="h-4 w-4" />
                  On Waitlist ({userWaitlist.length})
                </div>
                {userWaitlist.map((entry) => (
                  <div 
                    key={entry.id}
                    className="flex items-center justify-between bg-white/80 rounded-lg p-3 border border-orange-200"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{entry.show_title}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {entry.show_day}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {entry.show_time}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-xs mt-1 border-orange-300 text-orange-700">
                        <Users className="h-3 w-3 mr-1" />
                        Position #{entry.position}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => leaveWaitlist(entry.show_id)}
                      disabled={isLeavingWaitlist}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}