import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface OptionCardProps {
  label: string;
  description?: string;
  selected?: boolean;
  onClick: () => void;
  multiSelect?: boolean;
}

export const OptionCard = ({ 
  label, 
  description, 
  selected = false, 
  onClick,
  multiSelect = false 
}: OptionCardProps) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left p-4 rounded-xl border-2 transition-all duration-200",
        "hover:border-primary/50 hover:bg-primary/5",
        selected 
          ? "border-primary bg-primary/10" 
          : "border-border bg-card"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0",
          multiSelect ? "rounded-md" : "rounded-full",
          selected 
            ? "border-primary bg-primary text-primary-foreground" 
            : "border-muted-foreground"
        )}>
          {selected && <Check className="w-3 h-3" />}
        </div>
        <div className="flex-1">
          <p className={cn(
            "font-medium",
            selected ? "text-primary" : "text-foreground"
          )}>
            {label}
          </p>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">
              {description}
            </p>
          )}
        </div>
      </div>
    </button>
  );
};
