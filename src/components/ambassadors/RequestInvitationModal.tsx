import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Award, Send, Loader2, CheckCircle, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Ambassador {
  id: string;
  name: string;
  title?: string;
  company?: string;
  image_url?: string;
}

interface RequestInvitationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ambassador: Ambassador | null;
}

export const RequestInvitationModal = ({ 
  open, 
  onOpenChange, 
  ambassador 
}: RequestInvitationModalProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!ambassador || !name.trim() || !email.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-ambassador-invitation", {
        body: {
          requesterEmail: email.trim(),
          requesterName: name.trim(),
          ambassadorId: ambassador.id,
          ambassadorName: ambassador.name,
        },
      });

      if (error) throw error;

      setIsSuccess(true);
      toast.success("Invitation sent! Check your email.");
    } catch (error: any) {
      console.error("Error requesting invitation:", error);
      toast.error("Failed to send invitation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setName("");
    setEmail("");
    setIsSuccess(false);
    onOpenChange(false);
  };

  if (!ambassador) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            {isSuccess ? "Invitation Sent!" : "Request an Invitation"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {isSuccess 
              ? "Check your inbox for your personal invitation code." 
              : `Get your personal invitation from ${ambassador.name}`
            }
          </DialogDescription>
        </DialogHeader>

        {/* Ambassador Info */}
        <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
          <Avatar className="w-16 h-16 ring-2 ring-orange-200">
            <AvatarImage src={ambassador.image_url || undefined} alt={ambassador.name} />
            <AvatarFallback className="bg-orange-100 text-orange-700 text-lg font-bold">
              {getInitials(ambassador.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{ambassador.name}</h3>
            {ambassador.title && (
              <p className="text-sm text-muted-foreground">{ambassador.title}</p>
            )}
            {ambassador.company && (
              <p className="text-xs text-primary font-medium">{ambassador.company}</p>
            )}
            <Badge className="mt-2 bg-orange-500 text-white text-[10px]">
              <Award className="w-3 h-3 mr-1" />
              Ambassador
            </Badge>
          </div>
        </div>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                We've sent your personal invitation code from <strong>{ambassador.name}</strong> to:
              </p>
              <p className="font-medium flex items-center justify-center gap-2">
                <Mail className="w-4 h-4 text-orange-500" />
                {email}
              </p>
            </div>
            <Button onClick={handleClose} className="w-full bg-orange-500 hover:bg-orange-600">
              Got it!
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Your Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-orange-500 hover:bg-orange-600 gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Request Invitation from {ambassador.name.split(" ")[0]}
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              You'll receive an email with your personal invitation code and a link to join EBW.ONE.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
