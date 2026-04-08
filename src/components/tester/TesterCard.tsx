import { Check, Clock, Award, Link2, LinkIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface TesterSession {
  step_received: boolean;
  step_created_zoom: boolean;
  step_recorded: boolean;
  step_uploaded: boolean;
  step_submitted: boolean;
  credits_awarded: number;
}

interface TesterCardProps {
  tester: {
    id: string;
    name: string;
    email: string;
    avatar_url: string | null;
    total_credits_earned: number;
    user_id?: string | null;
  };
  session: TesterSession | null;
  index: number;
  isOwnProfile?: boolean;
}

export const TesterCard = ({ tester, session, index, isOwnProfile = false }: TesterCardProps) => {
  const navigate = useNavigate();

  const completedSteps = session
    ? [
        session.step_received,
        session.step_created_zoom,
        session.step_recorded,
        session.step_uploaded,
        session.step_submitted,
      ].filter(Boolean).length
    : 0;

  const isComplete = session?.step_submitted === true;
  const isLinked = !!tester.user_id;
  const initials = tester.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleClick = () => {
    if (isOwnProfile) {
      navigate(`/tester-portal/tester/${tester.id}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        bg-card border rounded-xl p-4 transition-all
        ${isOwnProfile ? "cursor-pointer hover:shadow-lg" : "cursor-default opacity-75"}
        ${isComplete ? "border-primary/30 bg-primary/5" : "border-border"}
        ${isOwnProfile && !isComplete ? "hover:border-primary/30" : ""}
      `}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="relative">
          <Avatar className="w-12 h-12">
            <AvatarImage src={tester.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div 
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${
                    isLinked 
                      ? "bg-emerald-500 text-white" 
                      : "bg-muted border border-border text-muted-foreground"
                  }`}
                >
                  <Link2 className="w-3 h-3" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {isLinked ? "BANXX account linked" : "No BANXX account"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate">{tester.name}</h3>
          <p className="text-sm text-muted-foreground truncate">{tester.email}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        {isComplete ? (
          <div className="flex items-center gap-1.5 text-primary text-sm font-medium">
            <Check className="w-4 h-4" />
            Complete
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <Clock className="w-4 h-4" />
            {completedSteps}/5 steps
          </div>
        )}

        {(session?.credits_awarded || 0) > 0 && (
          <div className="flex items-center gap-1 text-primary text-sm font-medium">
            <Award className="w-4 h-4" />
            +{session?.credits_awarded}
          </div>
        )}
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5 mt-3">
        {[
          session?.step_received,
          session?.step_created_zoom,
          session?.step_recorded,
          session?.step_uploaded,
          session?.step_submitted,
        ].map((done, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              done ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
