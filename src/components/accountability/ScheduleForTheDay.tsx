import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  Video, 
  ExternalLink, 
  Mail, 
  Heart, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Sun,
  CheckCircle2
} from 'lucide-react';

interface Message {
  id: string;
  persona: 'iv' | 'mentor_iv' | 'pam';
  subject: string;
  content: string;
  sent_at: string;
  read_at: string | null;
}

interface ShowRsvp {
  id: string;
  show_id: string;
  show_title: string;
  show_day: string;
  show_time: string;
  zoom_link: string | null;
}

interface ScheduleForTheDayProps {
  userId: string;
  preferences: {
    receive_from_iv: boolean;
    receive_from_mentor_iv: boolean;
    receive_from_pam: boolean;
    email_frequency: string;
    is_active: boolean;
  };
}

const PERSONA_CONFIG = {
  iv: {
    name: 'IV',
    role: 'Partner & Colleague',
    gradient: 'from-[hsl(173,80%,45%)] to-[hsl(173,80%,35%)]',
    icon: Heart,
  },
  mentor_iv: {
    name: 'Mentor IV',
    role: 'Mentor & Guide',
    gradient: 'from-[hsl(24,95%,53%)] to-[hsl(24,95%,43%)]',
    icon: Sparkles,
  },
  pam: {
    name: 'Pam',
    role: 'Executive EA',
    gradient: 'from-[hsl(350,60%,55%)] to-[hsl(350,60%,45%)]',
    icon: Mail,
  },
};

export default function ScheduleForTheDay({ userId, preferences }: ScheduleForTheDayProps) {
  const navigate = useNavigate();
  const [todaysMessage, setTodaysMessage] = useState<Message | null>(null);
  const [upcomingRsvps, setUpcomingRsvps] = useState<ShowRsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [messageExpanded, setMessageExpanded] = useState(false);

  useEffect(() => {
    fetchScheduleData();
  }, [userId]);

  const fetchScheduleData = async () => {
    setLoading(true);
    try {
      // Fetch today's message
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { data: messageData } = await supabase
        .from('accountability_messages')
        .select('*')
        .eq('user_id', userId)
        .gte('sent_at', today.toISOString())
        .order('sent_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (messageData) {
        setTodaysMessage(messageData as unknown as Message);
        
        // Mark as read if not already
        if (!messageData.read_at) {
          await supabase
            .from('accountability_messages')
            .update({ read_at: new Date().toISOString() })
            .eq('id', messageData.id);
        }
      }

      // Fetch upcoming RSVPs (today and future, limit 5)
      const { data: rsvpData } = await supabase
        .from('show_rsvps')
        .select('*')
        .eq('user_id', userId)
        .is('cancelled_at', null)
        .order('created_at', { ascending: false })
        .limit(5);

      if (rsvpData) {
        setUpcomingRsvps(rsvpData as ShowRsvp[]);
      }
    } catch (error) {
      console.error('Error fetching schedule data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getActivePersonas = () => {
    const personas = [];
    if (preferences.receive_from_iv) personas.push('IV');
    if (preferences.receive_from_mentor_iv) personas.push('Mentor IV');
    if (preferences.receive_from_pam) personas.push('Pam');
    return personas;
  };

  if (loading) {
    return (
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg animate-pulse">
        <CardContent className="p-8">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting & Status Card */}
      <Card className="bg-gradient-to-br from-[hsl(173,80%,45%)]/10 via-white to-[hsl(24,95%,53%)]/10 border-0 shadow-lg overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-gradient-to-br from-[hsl(173,80%,45%)] to-[hsl(24,95%,53%)]">
              <Sun className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                {getGreeting()}!
              </h2>
              <p className="text-gray-600 mb-3">
                Here's your schedule and what's been prepared for you today.
              </p>
              
              {/* Active Partners */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-gray-500">Active partners:</span>
                {getActivePersonas().length > 0 ? (
                  getActivePersonas().map((persona) => (
                    <Badge key={persona} variant="secondary" className="bg-white/80">
                      {persona}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">None selected</span>
                )}
                <Badge variant="outline" className="ml-2">
                  {preferences.email_frequency}
                </Badge>
                {preferences.is_active && (
                  <Badge className="bg-green-100 text-green-700 border-0">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Message */}
      {todaysMessage ? (
        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg overflow-hidden">
          <div className={`bg-gradient-to-r ${PERSONA_CONFIG[todaysMessage.persona].gradient} px-5 py-3 flex items-center justify-between`}>
            <div className="flex items-center gap-2">
              {(() => {
                const Icon = PERSONA_CONFIG[todaysMessage.persona].icon;
                return <Icon className="w-5 h-5 text-white" />;
              })()}
              <span className="text-white font-medium">{PERSONA_CONFIG[todaysMessage.persona].name}</span>
              <span className="text-white/70 text-sm">• {PERSONA_CONFIG[todaysMessage.persona].role}</span>
            </div>
            <span className="text-white/70 text-xs">
              {new Date(todaysMessage.sent_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </span>
          </div>
          <CardContent className="p-5">
            <h4 className="font-semibold text-gray-900 mb-2">{todaysMessage.subject}</h4>
            <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {messageExpanded ? todaysMessage.content : todaysMessage.content.slice(0, 200) + (todaysMessage.content.length > 200 ? '...' : '')}
            </div>
            {todaysMessage.content.length > 200 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMessageExpanded(!messageExpanded)}
                className="mt-2 text-gray-500 hover:text-gray-700 p-0 h-auto"
              >
                {messageExpanded ? (
                  <>Show less <ChevronUp className="w-4 h-4 ml-1" /></>
                ) : (
                  <>Read more <ChevronDown className="w-4 h-4 ml-1" /></>
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-white/80 border-dashed border-2 border-gray-200">
          <CardContent className="p-6 text-center">
            <Mail className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No message yet today.</p>
            <p className="text-sm text-gray-400 mt-1">
              {preferences.is_active 
                ? `Your ${preferences.email_frequency} message will arrive soon!`
                : 'Enable emails below to receive personalized messages.'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Upcoming RSVPs */}
      <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-[hsl(24,95%,53%)]" />
            Upcoming Sessions
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {upcomingRsvps.length > 0 ? (
            <div className="space-y-3">
              {upcomingRsvps.map((rsvp) => (
                <div 
                  key={rsvp.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-green-50 to-transparent border border-green-200"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{rsvp.show_title}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {rsvp.show_day}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {rsvp.show_time}
                      </span>
                    </div>
                  </div>
                  {rsvp.zoom_link && (
                    <a
                      href={rsvp.zoom_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium shrink-0"
                    >
                      <Video className="h-4 w-4" />
                      Join
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/onetv-schedule')}
                className="w-full text-gray-500 hover:text-gray-700"
              >
                View full schedule →
              </Button>
            </div>
          ) : (
            <div className="text-center py-4">
              <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No upcoming sessions</p>
              <Button 
                variant="link" 
                size="sm" 
                onClick={() => navigate('/onetv-schedule')}
                className="mt-1"
              >
                Browse schedule →
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
