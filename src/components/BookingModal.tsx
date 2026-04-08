import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Clock, Check, ChevronLeft, ChevronRight, Loader2, Package, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency, supportedCurrencies } from "@/lib/hubDisplayMappings";

interface Bundle {
  id: string;
  name: string;
  description?: string;
  session_count: number;
  duration_minutes: number;
  total_price: number;
  currency: string;
  discount_percent?: number;
  is_active: boolean;
}

interface BookingExpert {
  name: string;
  email?: string;
  imageUrl?: string;
  hourlyRate: number;
  rateCurrency?: string;
  stripeConnectAccountId?: string;
}

interface BookingModalProps {
  expert: BookingExpert;
  onClose: () => void;
}

type BookingType = "single" | "bundle";

const timeSlots = [
  "9:00 AM", "9:15 AM", "9:30 AM", "9:45 AM",
  "10:00 AM", "10:15 AM", "10:30 AM", "10:45 AM",
  "11:00 AM", "11:15 AM", "11:30 AM", "11:45 AM",
  "1:00 PM", "1:15 PM", "1:30 PM", "1:45 PM",
  "2:00 PM", "2:15 PM", "2:30 PM", "2:45 PM",
  "3:00 PM", "3:15 PM", "3:30 PM", "3:45 PM",
  "4:00 PM", "4:15 PM", "4:30 PM", "4:45 PM",
];

const durationOptions = [
  { minutes: 15, label: "15 min", segments: 1 },
  { minutes: 30, label: "30 min", segments: 2 },
  { minutes: 60, label: "60 min", segments: 4 },
];

const BookingModal = ({ expert, onClose }: BookingModalProps) => {
  const [step, setStep] = useState(1);
  const [bookingType, setBookingType] = useState<BookingType>("single");
  const [selectedBundle, setSelectedBundle] = useState<Bundle | null>(null);
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(15);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingBundles, setIsLoadingBundles] = useState(true);

  const currency = expert.rateCurrency || 'USD';

  useEffect(() => {
    const fetchBundles = async () => {
      if (!expert.email) {
        setIsLoadingBundles(false);
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke("manage-bundles", {
          body: { action: "list", expertEmail: expert.email },
        });

        if (!error && data?.success) {
          setBundles(data.data.filter((b: Bundle) => b.is_active));
        }
      } catch (err) {
        console.error("Error fetching bundles:", err);
      } finally {
        setIsLoadingBundles(false);
      }
    };

    fetchBundles();
  }, [expert.email]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const isDateSelectable = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  const calculateTotal = (duration: number) => {
    const segments = Math.ceil(duration / 15);
    return expert.hourlyRate * segments;
  };

  const getBookingPrice = () => {
    if (bookingType === "bundle" && selectedBundle) {
      return selectedBundle.total_price;
    }
    return calculateTotal(selectedDuration);
  };

  const getBookingCurrency = () => {
    if (bookingType === "bundle" && selectedBundle) {
      return selectedBundle.currency;
    }
    return currency;
  };

  const getBookingDescription = () => {
    if (bookingType === "bundle" && selectedBundle) {
      return `${selectedBundle.name} (${selectedBundle.session_count} x ${selectedBundle.duration_minutes}min sessions)`;
    }
    return `${selectedDuration}-min session`;
  };

  const handleBooking = async () => {
    if (!email || !name) return;
    if (bookingType === "single" && (!selectedDate || !selectedTime)) return;

    setIsProcessing(true);

    try {
      const bookingCurrency = getBookingCurrency();
      const bookingPrice = getBookingPrice();

      const { data, error } = await supabase.functions.invoke('create-booking-checkout', {
        body: {
          expertName: expert.name,
          expertEmail: expert.email,
          expertImageUrl: expert.imageUrl,
          stripeConnectAccountId: expert.stripeConnectAccountId,
          rate: bookingPrice,
          currency: bookingCurrency,
          duration: bookingType === "bundle" && selectedBundle 
            ? selectedBundle.duration_minutes * selectedBundle.session_count 
            : selectedDuration,
          customerEmail: email,
          isBundle: bookingType === "bundle",
          bundleId: selectedBundle?.id,
          bundleName: selectedBundle?.name,
          sessionCount: selectedBundle?.session_count,
          successUrl: `${window.location.origin}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: window.location.href,
        },
      });

      if (error) throw error;

      if (data?.url) {
        // Mark that we navigated to Stripe so we can safely recover if the browser restores
        // this page from the back/forward cache (which can freeze the UI in a loading state).
        localStorage.setItem("ebw_stripe_checkout_pending", String(Date.now()));

        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: error instanceof Error ? error.message : "Could not create checkout session",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const hasBundles = bundles.length > 0;

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
      className="bg-card rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          {expert.imageUrl && (
            <img src={expert.imageUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
          )}
          <div>
            <h3 className="font-semibold">Book a Session</h3>
            <p className="text-sm text-muted-foreground">{expert.name}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-2 py-4 px-6">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step >= s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {step > s ? <Check className="h-4 w-4" /> : s}
            </div>
            {s < 3 && (
              <div className={`w-8 h-0.5 ${step > s ? "bg-primary" : "bg-muted"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="p-6">
        {step === 1 && (
          <div className="space-y-6">
            {/* Booking Type Selection */}
            {!isLoadingBundles && hasBundles && (
              <div className="space-y-3">
                <Label>Choose Option</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setBookingType("single");
                      setSelectedBundle(null);
                    }}
                    className={`py-3 px-4 rounded-xl text-center transition-colors border ${
                      bookingType === "single"
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted hover:bg-muted/80 border-transparent"
                    }`}
                  >
                    <Clock className="h-5 w-5 mx-auto mb-1" />
                    <span className="text-sm font-medium">Single Session</span>
                  </button>
                  <button
                    onClick={() => setBookingType("bundle")}
                    className={`py-3 px-4 rounded-xl text-center transition-colors border ${
                      bookingType === "bundle"
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted hover:bg-muted/80 border-transparent"
                    }`}
                  >
                    <Package className="h-5 w-5 mx-auto mb-1" />
                    <span className="text-sm font-medium">Bundle Package</span>
                  </button>
                </div>
              </div>
            )}

            {/* Bundle Selection */}
            {bookingType === "bundle" && (
              <div className="space-y-3">
                <Label>Select Package</Label>
                <div className="space-y-2">
                  {bundles.map((bundle) => (
                    <button
                      key={bundle.id}
                      onClick={() => setSelectedBundle(bundle)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        selectedBundle?.id === bundle.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{bundle.name}</span>
                            {bundle.discount_percent && bundle.discount_percent > 0 && (
                              <Badge variant="secondary" className="text-xs">
                                <Percent className="h-3 w-3 mr-0.5" />
                                {bundle.discount_percent}% off
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {bundle.session_count} sessions × {bundle.duration_minutes} min each
                          </p>
                          {bundle.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {bundle.description}
                            </p>
                          )}
                        </div>
                        <span className="font-semibold text-primary">
                          {formatCurrency(bundle.total_price, bundle.currency)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Duration Selection (Single Session) */}
            {bookingType === "single" && (
              <div className="space-y-3">
                <Label>Select Duration</Label>
                <div className="grid grid-cols-3 gap-3">
                  {durationOptions.map((option) => (
                    <button
                      key={option.minutes}
                      onClick={() => setSelectedDuration(option.minutes)}
                      className={`py-3 px-4 rounded-xl text-center transition-colors border ${
                        selectedDuration === option.minutes
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted hover:bg-muted/80 border-transparent"
                      }`}
                    >
                      <span className="block font-medium">{option.label}</span>
                      <span className="text-xs opacity-80">
                        {formatCurrency(calculateTotal(option.minutes), currency)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Calendar (for single sessions) */}
            {bookingType === "single" && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                    className="p-2 hover:bg-muted rounded-full transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-medium">
                    {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </span>
                  <button
                    onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                    className="p-2 hover:bg-muted rounded-full transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-sm">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="py-2 text-muted-foreground text-xs">
                      {day}
                    </div>
                  ))}
                  {getDaysInMonth(currentMonth).map((date, i) => (
                    <button
                      key={i}
                      disabled={!isDateSelectable(date)}
                      onClick={() => date && setSelectedDate(date)}
                      className={`py-2 rounded-lg transition-colors ${
                        date === null
                          ? ""
                          : !isDateSelectable(date)
                          ? "text-muted-foreground/40 cursor-not-allowed"
                          : selectedDate?.toDateString() === date.toDateString()
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      {date?.getDate()}
                    </button>
                  ))}
                </div>
              </>
            )}

            <Button
              className="w-full"
              disabled={bookingType === "single" && !selectedDate}
              onClick={() => setStep(bookingType === "single" ? 2 : 3)}
            >
              Continue
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h4 className="font-medium text-center">
              Select a Time — {selectedDate && formatDate(selectedDate)}
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`py-2 px-3 rounded-lg text-sm transition-colors ${
                    selectedTime === time
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button className="flex-1" disabled={!selectedTime} onClick={() => setStep(3)}>
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-xl p-4 space-y-2">
              <h4 className="font-medium">Your booking</h4>
              <p className="text-sm text-muted-foreground">{getBookingDescription()}</p>
              {bookingType === "single" && selectedDate && (
                <>
                  <p className="text-sm">{formatDate(selectedDate)}</p>
                  <p className="text-sm font-medium">{selectedTime}</p>
                </>
              )}
              {bookingType === "bundle" && selectedBundle && (
                <p className="text-xs text-muted-foreground">
                  First session will be scheduled after purchase
                </p>
              )}
              <div className="flex justify-between pt-2 border-t border-border mt-2">
                <span className="font-medium">Total</span>
                <span className="font-bold text-primary">
                  {formatCurrency(getBookingPrice(), getBookingCurrency())}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label>Your Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@company.com"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep(bookingType === "single" ? 2 : 1)}
                className="flex-1"
                disabled={isProcessing}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!email || !name || isProcessing}
                onClick={handleBooking}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Pay {formatCurrency(getBookingPrice(), getBookingCurrency())}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default BookingModal;
