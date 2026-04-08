import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayDetailDialog } from "./DayDetailDialog";

const eventColors = {
  workshop: "bg-amber-500",
  masterclass: "bg-rose-500",
  meetup: "bg-emerald-500",
  chapter: "bg-blue-500",
  live: "bg-purple-500",
  tv: "bg-orange-500",
  special: "bg-gradient-to-r from-primary to-accent",
};

// WEEKLY events (every week starting March 16)
const weeklyEvents = [
  { dayOfWeek: 1, title: "Interfaith Prayer Call – Emra Smith", time: "9AM CST", color: eventColors.tv },
  { dayOfWeek: 3, title: "Tech with Anna", time: "3PM CST", color: eventColors.tv },
  { dayOfWeek: 4, title: "5-Figure Accelerator – Shirley Hogsett", time: "11AM CST", color: eventColors.tv },
];

const specialEvents: { [key: string]: { title: string; color: string; fullDay?: boolean }[] } = {
  "2026-01-12": [{ title: "Virtual Kick-off", color: eventColors.live }],
  "2026-01-15": [{ title: "Investor Pitch", color: eventColors.special }],
  "2026-01-26": [{ title: "Kazakhstan LIVE", color: eventColors.live, fullDay: true }],
  "2026-01-27": [{ title: "Kazakhstan LIVE", color: eventColors.live, fullDay: true }],
  "2026-01-28": [{ title: "Kazakhstan LIVE", color: eventColors.live, fullDay: true }],
  "2026-01-29": [{ title: "Kazakhstan LIVE", color: eventColors.live, fullDay: true }],
  "2026-01-30": [{ title: "Kazakhstan LIVE", color: eventColors.live, fullDay: true }],
  "2026-01-19": [{ title: "✊ MLK Day", color: eventColors.special }],
  "2026-03-06": [{ title: "IV Speaking in Austin", color: eventColors.live }],
  "2026-03-08": [{ title: "❤️ Int'l Women's Day ❤️", color: eventColors.special }],
  "2026-03-12": [{ title: "🎉 EBW Launch Celebration!", color: eventColors.special, fullDay: true }],
  "2026-03-13": [{ title: "🎉 EBW Launch Celebration!", color: eventColors.special, fullDay: true }],
  "2026-03-17": [{ title: "☘️ St. Patrick's Day", color: eventColors.special }],
  "2026-04-05": [{ title: "🐣 Easter Sunday", color: eventColors.special }],
  "2026-05-10": [{ title: "💐 Mother's Day", color: eventColors.special }],
  "2026-06-21": [{ title: "👔 Father's Day", color: eventColors.special }],
  "2026-11-07": [{ title: "❤️ EBW Day", color: eventColors.special }],
  "2026-11-26": [{ title: "🦃 Thanksgiving", color: eventColors.special }],
  "2026-12-25": [{ title: "🎄 Christmas Day", color: eventColors.special }],
  "2026-12-31": [{ title: "🎆 New Year's Eve", color: eventColors.special }],
};

// Generate onboarding banner events for Feb 9 through Mar 7
const generateOnboardingEvents = () => {
  const events: { [key: string]: { title: string; color: string; fullDay?: boolean }[] } = {};
  const start = new Date(2026, 1, 9); // Feb 9
  const end = new Date(2026, 2, 7); // Mar 7
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    events[key] = [{ title: "Early birds onboarding for Int'l Women's Day!", color: eventColors.meetup }];
  }
  return events;
};

const onboardingEvents = generateOnboardingEvents();

// Recurring classes only start from March 16, 2026
const recurringStartDate = new Date(2026, 3, 7);

const getDayEmoji = (year: number, month: number, day: number): string | null => {
  // month is 0-indexed
  if (year === 2026 && month === 0 && day === 19) return "✊"; // MLK Day 2026
  if (year === 2026 && month === 1 && day === 14) return "❤️"; // Valentine's
  if (year === 2026 && month === 2 && day === 8) return "❤️"; // IWD
  if (year === 2026 && month === 2 && day === 12) return "🎉"; // Launch
  if (year === 2026 && month === 2 && day === 13) return "🎉"; // Launch
  if (year === 2026 && month === 2 && day === 17) return "☘️"; // St Patrick's
  if (year === 2026 && month === 3 && day === 5) return "🐣"; // Easter 2026
  if (year === 2026 && month === 4 && day === 10) return "💐"; // Mother's Day 2026
  if (year === 2026 && month === 5 && day === 21) return "👔"; // Father's Day 2026
  if (year === 2026 && month === 10 && day === 7) return "❤️"; // EBW Day
  if (year === 2026 && month === 10 && day === 26) return "🦃"; // Thanksgiving 2026
  if (year === 2026 && month === 11 && day === 25) return "🎄"; // Christmas
  if (year === 2026 && month === 11 && day === 31) return "🎆"; // NYE
  if (year === 2027 && month === 0 && day === 1) return "🎆"; // NY Day
  return null;
};

const getMonthlyEvents = (year: number, month: number) => {
  const events: { [key: string]: { title: string; color: string; time?: string }[] } = {};

  let tuesdayCount = 0;
  let thursdayCount = 0;
  for (let day = 1; day <= 31; day++) {
    if (day > new Date(year, month + 1, 0).getDate()) break;
    const date = new Date(year, month, day);
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dow = date.getDay();

    if (dow === 2) {
      tuesdayCount++;
      if (tuesdayCount === 1) {
        // First Tuesday
        if (!events[dateKey]) events[dateKey] = [];
        events[dateKey].push({ title: "Storytelling – Lyn Graft", color: eventColors.masterclass, time: "1PM CST" });
        events[dateKey].push({ title: "Corp Contracts – Jim Fitzpatrick", color: eventColors.masterclass, time: "12PM CST" });
      }
      // Every other Tuesday starting from 2nd Tuesday
      if (tuesdayCount === 2 || tuesdayCount === 4) {
        if (!events[dateKey]) events[dateKey] = [];
        events[dateKey].push({ title: "Fundable Co. – Cassie Omohundro", color: eventColors.workshop, time: "10AM CST" });
      }
    }

    if (dow === 4) {
      thursdayCount++;
      if (thursdayCount === 1) {
        // First Thursday
        if (!events[dateKey]) events[dateKey] = [];
        events[dateKey].push({ title: "Stop Self Sabotage – Pat Pearson", color: eventColors.masterclass, time: "10AM PST" });
      }
    }
  }

  return events;
};

const isLoveMonth = (year: number, month: number) => year === 2026 && month === 1;

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function EventCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 1));
  const [selectedDay, setSelectedDay] = useState<{ day: number; events: { title: string; color: string; time?: string }[] } | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthlyEvents = getMonthlyEvents(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const eventsStartDate = new Date(2026, 3, 7); // Apr 7, 2026

  const getEventsForDay = (day: number) => {
    const date = new Date(year, month, day);
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayOfWeek = date.getDay();

    // Don't show events before Feb 9, 2026
    if (date < eventsStartDate) {
      return [];
    }

    const events: { title: string; color: string; time?: string }[] = [];

    // Onboarding events (Feb 9 - Mar 7)
    if (onboardingEvents[dateKey]) {
      events.push(...onboardingEvents[dateKey]);
    }

    if (specialEvents[dateKey]) {
      events.push(...specialEvents[dateKey]);
    }

    if (monthlyEvents[dateKey]) {
      events.push(...monthlyEvents[dateKey]);
    }

    // Weekly + monthly classes only start March 16
    if (date >= recurringStartDate) {
      weeklyEvents.forEach(event => {
        if (event.dayOfWeek === dayOfWeek) {
          events.push({ title: event.title, color: event.color, time: event.time });
        }
      });
    }

    return events;
  };

  const renderDays = () => {
    const days = [];

    // Empty cells for days before the first day of month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[120px] bg-muted/20 rounded-lg" />);
    }

    // Actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const events = getEventsForDay(day);
      const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

      days.push(
        <div
          key={day}
          onClick={() => setSelectedDay({ day, events })}
          className={`min-h-[120px] p-2 rounded-lg border transition-colors cursor-pointer ${
            isToday ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className={`text-sm font-semibold ${isToday ? 'text-primary' : ''}`}>{day}</span>
            {getDayEmoji(year, month, day) && (
              <span className="text-sm animate-bounce inline-block">{getDayEmoji(year, month, day)}</span>
            )}
          </div>
          <div className="space-y-1">
            {events.slice(0, 3).map((event, idx) => (
              <div
                key={idx}
                className={`${event.color} text-white text-[10px] px-1.5 py-0.5 rounded truncate`}
                title={event.title}
              >
                {event.time && <span className="opacity-80">{event.time} </span>}
                {event.title}
              </div>
            ))}
            {events.length > 3 && (
              <div className="text-[10px] text-muted-foreground">+{events.length - 3} more</div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="bg-card rounded-2xl shadow-lg p-6 border">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="outline" size="icon" onClick={prevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <h3 className="text-2xl font-bold">{months[month]} {year}</h3>
          {isLoveMonth(year, month) && (
            <span className="text-sm text-rose-500 font-medium">💕 LOVE ONE Month</span>
          )}
        </div>
        <Button variant="outline" size="icon" onClick={nextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {renderDays()}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t">
        <p className="text-sm text-muted-foreground mb-3">Event Types:</p>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded ${eventColors.tv}`} />
            <span className="text-xs">ONE TV</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded ${eventColors.masterclass}`} />
            <span className="text-xs">Masterclass</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded ${eventColors.chapter}`} />
            <span className="text-xs">Chapter</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded ${eventColors.live}`} />
            <span className="text-xs">LIVE Event</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded ${eventColors.meetup}`} />
            <span className="text-xs">Meetup</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-gradient-to-r from-primary to-accent" />
            <span className="text-xs">Special</span>
          </div>
        </div>
      </div>

      {/* Day Detail Modal */}
      <DayDetailDialog
        open={!!selectedDay}
        onOpenChange={(open) => !open && setSelectedDay(null)}
        day={selectedDay?.day ?? 1}
        month={month}
        year={year}
        events={selectedDay?.events ?? []}
      />
    </div>
  );
}
