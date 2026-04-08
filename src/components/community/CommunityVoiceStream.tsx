import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageCircle, Send, Heart, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface CommunityMessage {
  id: string;
  display_name: string | null;
  message: string;
  category: string;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
}

const CATEGORIES = [
  { value: 'challenge', label: '🔧 Challenge I\'m facing' },
  { value: 'question', label: '❓ Question' },
  { value: 'idea', label: '💡 Idea or suggestion' },
  { value: 'win', label: '🎉 Win to share' },
  { value: 'support', label: '💜 Need support' },
];

export default function CommunityVoiceStream() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [category, setCategory] = useState('challenge');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchMessages();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('community_voices')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'community_voices',
          filter: 'is_approved=eq.true'
        },
        (payload) => {
          setMessages(prev => [payload.new as CommunityMessage, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('community_voices')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error && data) {
      setMessages(data);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase
      .from('community_voices')
      .insert({
        user_id: user?.id || null,
        display_name: displayName.trim() || 'Community Member',
        message: newMessage.trim(),
        category,
        is_approved: true // Auto-approve for faster community connection
      });

    if (error) {
      console.error('Submit error:', error);
      toast.error('Unable to submit. Please try again.');
    } else {
      toast.success('Your voice has been shared! 💜');
      setNewMessage('');
      setShowForm(false);
    }

    setIsSubmitting(false);
  };

  const getCategoryEmoji = (cat: string) => {
    const found = CATEGORIES.find(c => c.value === cat);
    return found?.label.split(' ')[0] || '💬';
  };

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-950/20 dark:to-pink-950/20">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
              <MessageCircle className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Community Voice</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Share your wins, ideas, challenges — or just need support. 💜
              </p>
            </div>
          </div>
          {!showForm && (
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-primary hover:bg-primary/90"
            >
              Share Your Voice
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Submit Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-background/80 rounded-lg border">
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Name (optional)</label>
              <Input
                placeholder="How should we address you?"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">What type of message?</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                      category === cat.value 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Message</label>
              <Textarea
                placeholder="What's on your mind? What are you working through? How can we help?"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                rows={4}
              />
            </div>
            
            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                <Send className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Message Stream */}
        <ScrollArea className="h-[400px] pr-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <Heart className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                Be the first to share your voice with the community.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`p-4 rounded-lg border bg-background/60 ${
                    msg.is_featured ? 'border-primary/40 bg-primary/5' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs bg-primary/10">
                        {(msg.display_name || 'CM').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">
                          {msg.display_name || 'Community Member'}
                        </span>
                        <span className="text-lg">{getCategoryEmoji(msg.category)}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(msg.created_at), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-foreground/90 whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
