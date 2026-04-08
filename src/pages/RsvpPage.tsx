import { useNavigate } from 'react-router-dom';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useShowRsvp, getRandomSeatLimit } from '@/hooks/useShowRsvp';
import { scheduleData } from '@/pages/OneTvSchedule';
import {
  Ticket,
  Tv,
  Clock,
  Shield,
  ArrowRight,
  Coins,
  CheckCircle2,
  Users,
  Star,
  LogIn,
  Loader2,
  XCircle,
  ListOrdered,
} from 'lucide-react';

export default function RsvpPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    userRsvps,
    userWaitlist,
    getRsvpCount,
    getGuaranteedCount,
    hasUserRsvpd,
    hasGuaranteedAccess,
    isUserOnWaitlist,
    getWaitlistPosition,
    canAffordRsvp,
    rsvpCreditCost,
    walletBalance,
    rsvp,
    isRsvping,
    joinWaitlist,
    isJoiningWaitlist,
    cancelRsvp,
    isCancellingRsvp,
    leaveWaitlist,
    isLeavingWaitlist,
  } = useShowRsvp();

  // Use only the new shows (starting April 7)
  const shows = scheduleData.filter((s) => s.id.startsWith('new-'));

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <InnerPageHeader
        title="RSVP & Use BANXX"
        subtitle="Secure your spot with credits"
        icon={<Ticket className="w-4 h-4 text-primary" />}
      />

      {/* Hero */}
      <section className="py-12 lg:py-16">
        <div className="container max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Reserve Your Spot</h1>
          <p className="text-muted-foreground text-lg mb-6 max-w-2xl mx-auto">
            RSVP for free or spend <strong>{rsvpCreditCost} BANXX</strong> to guarantee a priority seat with exclusive access.
          </p>

          {user ? (
            <div className="inline-flex items-center gap-3 bg-card border border-border rounded-xl px-6 py-3">
              <Coins className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">{walletBalance} BANXX</span>
              <span className="text-muted-foreground text-sm">available</span>
              <Button size="sm" variant="outline" onClick={() => navigate('/wallet')}>
                Top Up
              </Button>
            </div>
          ) : (
            <Button className="gap-2" onClick={() => navigate('/auth')}>
              <LogIn className="h-4 w-4" />
              Sign In to RSVP
            </Button>
          )}
        </div>
      </section>

      {/* My Reservations Summary */}
      {user && userRsvps.length > 0 && (
        <section className="pb-8">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              My Reservations ({userRsvps.length})
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {userRsvps.map((rsvpItem) => (
                <Card key={rsvpItem.id} className="border-green-200 bg-green-50/50 dark:bg-green-950/20 dark:border-green-800">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{rsvpItem.show_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {rsvpItem.show_day} · {rsvpItem.show_time}
                      </p>
                      {rsvpItem.is_guaranteed && (
                        <Badge className="mt-1 bg-primary/10 text-primary text-[10px]">
                          <Star className="h-3 w-3 mr-1" />
                          Guaranteed
                        </Badge>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive shrink-0"
                      onClick={() => cancelRsvp(rsvpItem.show_id)}
                      disabled={isCancellingRsvp}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Waitlist Summary */}
      {user && userWaitlist.length > 0 && (
        <section className="pb-8">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <ListOrdered className="h-5 w-5 text-amber-500" />
              My Waitlist ({userWaitlist.length})
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {userWaitlist.map((wl) => (
                <Card key={wl.id} className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-800">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{wl.show_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {wl.show_day} · {wl.show_time} · Position #{wl.position}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive shrink-0"
                      onClick={() => leaveWaitlist(wl.show_id)}
                      disabled={isLeavingWaitlist}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Available Shows */}
      <section className="py-8 pb-24">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Tv className="h-5 w-5 text-primary" />
            Upcoming Shows — Starting April 7
          </h2>
          <div className="space-y-4">
            {shows.map((show) => {
              const seatLimit = getRandomSeatLimit(show.id);
              const rsvpCount = getRsvpCount(show.id);
              const guaranteedCount = getGuaranteedCount(show.id);
              const guaranteedLimit = Math.floor(seatLimit * 0.5);
              const spotsLeft = seatLimit - rsvpCount;
              const isRsvpd = user ? hasUserRsvpd(show.id) : false;
              const isGuaranteed = user ? hasGuaranteedAccess(show.id) : false;
              const onWaitlist = user ? isUserOnWaitlist(show.id) : false;
              const waitlistPos = user ? getWaitlistPosition(show.id) : null;
              const isFull = spotsLeft <= 0;

              return (
                <Card key={show.id} className="overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      {/* Show info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground text-lg">{show.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{show.description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {show.day} · {show.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {rsvpCount}/{seatLimit} seats
                          </span>
                          {show.host && (
                            <Badge variant="secondary" className="text-[10px]">
                              Host: {show.host}
                            </Badge>
                          )}
                          {show.frequency && (
                            <Badge variant="outline" className="text-[10px]">
                              {show.frequency}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 shrink-0 sm:w-48">
                        {!user ? (
                          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => navigate('/auth')}>
                            <LogIn className="h-3.5 w-3.5" />
                            Sign in to RSVP
                          </Button>
                        ) : isRsvpd ? (
                          <>
                            <Badge className="bg-green-100 text-green-700 border-green-200 justify-center py-1.5">
                              ✓ Reserved
                            </Badge>
                            {isGuaranteed ? (
                              <Badge className="bg-primary/10 text-primary justify-center py-1.5">
                                <Star className="h-3 w-3 mr-1" />
                                Guaranteed
                              </Badge>
                            ) : canAffordRsvp() && guaranteedCount < guaranteedLimit ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5 text-xs"
                                onClick={() =>
                                  rsvp({
                                    showId: show.id,
                                    showTitle: show.title,
                                    showDay: show.day,
                                    showTime: show.time,
                                    useGuaranteed: true,
                                  })
                                }
                                disabled={isRsvping}
                              >
                                <Shield className="h-3 w-3" />
                                Upgrade ({rsvpCreditCost} BANXX)
                              </Button>
                            ) : null}
                          </>
                        ) : isFull ? (
                          onWaitlist ? (
                            <Badge className="bg-amber-100 text-amber-700 border-amber-200 justify-center py-1.5">
                              Waitlist #{waitlistPos}
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="gap-1.5"
                              onClick={() =>
                                joinWaitlist({
                                  showId: show.id,
                                  showTitle: show.title,
                                  showDay: show.day,
                                  showTime: show.time,
                                })
                              }
                              disabled={isJoiningWaitlist}
                            >
                              {isJoiningWaitlist ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ListOrdered className="h-3.5 w-3.5" />}
                              Join Waitlist
                            </Button>
                          )
                        ) : (
                          <>
                            <Button
                              size="sm"
                              className="gap-1.5"
                              onClick={() =>
                                rsvp({
                                  showId: show.id,
                                  showTitle: show.title,
                                  showDay: show.day,
                                  showTime: show.time,
                                  useGuaranteed: false,
                                })
                              }
                              disabled={isRsvping}
                            >
                              {isRsvping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Ticket className="h-3.5 w-3.5" />}
                              RSVP Free
                            </Button>
                            {canAffordRsvp() && guaranteedCount < guaranteedLimit && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5 text-xs border-primary/30 text-primary"
                                onClick={() =>
                                  rsvp({
                                    showId: show.id,
                                    showTitle: show.title,
                                    showDay: show.day,
                                    showTime: show.time,
                                    useGuaranteed: true,
                                  })
                                }
                                disabled={isRsvping}
                              >
                                <Shield className="h-3 w-3" />
                                Guaranteed ({rsvpCreditCost} BANXX)
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 bg-primary text-primary-foreground">
        <div className="container text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">Want to see the full schedule?</h2>
          <p className="opacity-90 mb-6">Browse all shows, topics, and hosts on the ONE TV Schedule page.</p>
          <Button variant="secondary" size="lg" className="gap-2" onClick={() => navigate('/onetv-schedule')}>
            View Full Schedule
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
