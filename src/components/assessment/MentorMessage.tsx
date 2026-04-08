import { cn } from '@/lib/utils';

interface MentorMessageProps {
  message: string;
  speaking?: boolean;
  className?: string;
}

export const MentorMessage = ({ message, speaking = false, className }: MentorMessageProps) => {
  return (
    <div className={cn(
      "bg-primary/10 border border-primary/20 rounded-2xl p-4 md:p-6",
      speaking && "animate-pulse",
      className
    )}>
      <p className="text-foreground/80 text-sm md:text-base leading-relaxed italic">
        "{message}"
      </p>
    </div>
  );
};
