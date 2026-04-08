import { User } from 'lucide-react';

interface TeamMemberCardProps {
  name: string;
  role: string;
  subtitle?: string | null;
  imageUrl?: string | null;
}

export default function TeamMemberCard({ name, role, subtitle, imageUrl }: TeamMemberCardProps) {
  return (
    <div className="group relative flex flex-col items-center text-center">
      {/* Photo */}
      <div className="relative w-32 h-32 md:w-40 md:h-40 mb-4 rounded-full overflow-hidden border-4 border-primary/20 group-hover:border-primary/40 transition-colors">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <User className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
      </div>
      
      {/* Name, Role & Subtitle */}
      <h3 className="font-montserrat font-semibold text-foreground text-lg">
        {name}
      </h3>
      <p className="text-muted-foreground text-sm mt-1">
        {role}
      </p>
      {subtitle && (
        <p className="text-muted-foreground/70 text-xs mt-0.5 italic">
          {subtitle}
        </p>
      )}
    </div>
  );
}
