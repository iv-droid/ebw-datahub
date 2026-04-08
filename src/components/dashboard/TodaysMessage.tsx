import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Sparkles, UserCircle, Heart, ChevronDown, ChevronUp, ExternalLink, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import claireAvatar from '@/assets/claire-avatar.jpg';

interface Message {
  id: string;
  persona: 'iv' | 'mentor_iv' | 'pam';
  subject: string;
  content: string;
  frequency: string;
  sent_at: string;
  read_at: string | null;
}

const PERSONA_CONFIG = {
  iv: {
    name: 'IV',
    role: 'Your Partner',
    icon: UserCircle,
    gradient: 'from-[hsl(173,80%,45%)] to-[hsl(173,60%,35%)]',
    bgColor: 'bg-[hsl(173,80%,45%)]/10',
    textColor: 'text-[hsl(173,80%,45%)]',
  },
  mentor_iv: {
    name: 'Mentor IV',
    role: 'Your Mentor, Guide & Accountability Partner',
    icon: Sparkles,
    gradient: 'from-[hsl(24,95%,53%)] to-[hsl(24,80%,45%)]',
    bgColor: 'bg-[hsl(24,95%,53%)]/10',
    textColor: 'text-[hsl(24,95%,53%)]',
  },
  pam: {
    name: 'Pam',
    role: 'Your EA',
    icon: Heart,
    gradient: 'from-[hsl(350,60%,55%)] to-[hsl(350,50%,45%)]',
    bgColor: 'bg-[hsl(350,60%,55%)]/10',
    textColor: 'text-[hsl(350,60%,55%)]',
  },
};

interface TodaysMessageProps {
  userId: string;
}

export function TodaysMessage({ userId }: TodaysMessageProps) {
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTodaysMessage();
  }, [userId]);

  const fetchTodaysMessage = async () => {
    try {
      // Get the most recent message from today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { data, error } = await supabase
        .from('accountability_messages')
        .select('*')
        .eq('user_id', userId)
        .gte('sent_at', today.toISOString())
        .order('sent_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setMessage(data as unknown as Message);
        
        // Mark as read if not already
        if (!data.read_at) {
          await supabase
            .from('accountability_messages')
            .update({ read_at: new Date().toISOString() })
            .eq('id', data.id);
        }
      }
    } catch (error) {
      console.error('Error fetching message:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm animate-pulse">
        <CardContent className="p-5">
          <div className="h-20 bg-gray-200 rounded" />
        </CardContent>
      </Card>
    );
  }

  if (!message) {
    // Active daily check-in with Claire
    return (
      <Card className="bg-gradient-to-br from-[hsl(280,50%,97%)] to-white border border-[hsl(280,40%,90%)] shadow-sm overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-4 h-4 text-[hsl(280,60%,55%)]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(280,60%,55%)]">
                  Daily Check-In · 3–5 Minute Quick Review
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                I'm here with you all the way to stay aligned with your goals, build momentum, and help follow through on what matters most.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button 
                  size="sm" 
                  onClick={() => navigate('/accountability')}
                  className="bg-[hsl(280,60%,55%)] hover:bg-[hsl(280,60%,48%)] text-white gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Check In with Claire
                </Button>
              </div>
            </div>
            <img 
              src={claireAvatar} 
              alt="Claire — Your Accountability Partner" 
              className="w-16 h-16 rounded-full object-cover border-2 border-[hsl(280,40%,85%)] shadow-sm flex-shrink-0 hidden sm:block"
            />
          </div>
        </CardContent>
      </Card>
    );
  }

  const persona = PERSONA_CONFIG[message.persona];
  const Icon = persona.icon;
  
  // Truncate content for collapsed view
  const truncatedContent = message.content.length > 200 
    ? message.content.substring(0, 200) + '...' 
    : message.content;

  return (
    <Card className={`bg-white/90 backdrop-blur-sm border-0 shadow-sm overflow-hidden`}>
      <CardContent className="p-0">
        {/* Header with gradient */}
        <div className={`bg-gradient-to-r ${persona.gradient} px-5 py-3 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5 text-white" />
            <span className="text-white font-medium">{persona.name}</span>
            <span className="text-white/70 text-sm">• {persona.role}</span>
          </div>
          <span className="text-white/70 text-xs">
            {new Date(message.sent_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </span>
        </div>
        
        {/* Content */}
        <div className="p-5">
          <h4 className="font-semibold text-gray-900 mb-2">{message.subject}</h4>
          <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
            {expanded ? message.content : truncatedContent}
          </div>
          
          {message.content.length > 200 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-gray-500 hover:text-gray-700 p-0 h-auto"
            >
              {expanded ? (
                <>Show less <ChevronUp className="w-4 h-4 ml-1" /></>
              ) : (
                <>Read more <ChevronDown className="w-4 h-4 ml-1" /></>
              )}
            </Button>
          )}
        </div>
        
        {/* Footer */}
        <div className="px-5 pb-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/accountability')}
            className="text-xs text-gray-500 hover:text-gray-700 p-0 h-auto"
          >
            <ExternalLink className="w-3 h-3 mr-1" />
            Manage preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
