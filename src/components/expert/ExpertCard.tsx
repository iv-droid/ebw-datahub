import { Badge } from '@/components/ui/badge';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { getBadgeLabel } from '@/lib/badgeUtils';
import { MapPin, Clock, Star } from 'lucide-react';
import type { BeltColor } from '@/types/assessment';

type NetworkUserType = 'entrepreneur_first_time' | 'entrepreneur_serial' | 'entrepreneur_proven' | 'entrepreneur_executive' | 'investor' | 'government' | 'corporate_leader' | 'mentor_advisor' | 'service_provider';

/**
 * ExpertCardData - The canonical data structure for displaying an expert.
 * This should be used by both Profile Builder preview and ONE Board marketplace.
 * All fields match the Hub's `experts` + `network_profiles` tables.
 */
export interface ExpertCardData {
  // Core identity
  name: string;
  title?: string | null;
  image_url?: string | null;
  
  // Badge system
  primary_role?: string | null; // e.g., "DealMaker"
  badge_level?: string | null;
  belt_color?: BeltColor | null;
  prior_experience_level?: BeltColor | null;
  user_type?: NetworkUserType;
  
  // Location & pricing
  location?: string | null;
  hourly_rate?: number | null;
  rate_currency?: string;
  show_pricing?: boolean; // Respect privacy toggle
  
  // BANXX acceptance
  accepts_banxx?: boolean;
  max_banxx_credits?: number | null;
  banxx_only_rate?: number | null;
  
  // Expertise & credentials
  expertise?: string[] | null;
  credentials?: string[] | null;
  
  // Availability & ratings
  is_available?: boolean;
  is_ambassador?: boolean; // Ambassador status
  rating?: number | null;
  sessions_completed?: number;
  
  // Display options
  certification_status?: string; // 'general' | 'certified' | 'verified'
}

interface ExpertCardProps {
  expert: ExpertCardData;
  variant?: 'card' | 'compact' | 'full';
  onClick?: () => void;
  showBadgeOverlay?: boolean;
}

// Map user types to entrepreneur types for badge display
const userTypeToEntrepreneur = (userType?: NetworkUserType): 'First Time' | 'Serial' | 'Proven' | 'Executive Turned' => {
  switch (userType) {
    case 'entrepreneur_first_time': return 'First Time';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_executive': return 'Executive Turned';
    case 'investor': return 'Proven';
    case 'corporate_leader': return 'Executive Turned';
    default: return 'First Time';
  }
};

/**
 * ExpertCard - Unified card component for expert display.
 * 
 * Used in:
 * - Profile Builder (preview panel)
 * - ONE Board Marketplace (browse/search results)
 * - Hub Network Directory
 * 
 * Data flows:
 * - Profile Builder: Local state → sync-profile → Hub
 * - ONE Board: fetch-expert-profile → Hub → Display
 */
export function ExpertCard({ 
  expert, 
  variant = 'card',
  onClick,
  showBadgeOverlay = true 
}: ExpertCardProps) {
  const formatRate = (rate?: number | null, currency = 'USD') => {
    if (!rate) return null;
    const symbol = currency === 'USD' ? '$' : currency;
    return `${symbol}${rate}/15min`;
  };

  const renderCredentials = () => {
    if (!expert.credentials || expert.credentials.length === 0) return null;
    return `, ${expert.credentials.join(', ')}`;
  };

  if (variant === 'compact') {
    return (
      <div 
        className="flex items-center gap-3 p-3 rounded-lg bg-card hover:bg-accent/5 transition-colors cursor-pointer"
        onClick={onClick}
      >
        {expert.image_url ? (
          <img 
            src={expert.image_url} 
            alt={expert.name}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-lg font-semibold">
            {expert.name?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{expert.name}</p>
          <p className="text-sm text-muted-foreground truncate">
            {expert.primary_role || expert.title}
          </p>
        </div>
        {expert.is_available && (
          <span className="flex items-center gap-1 text-xs text-green-600">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            Available
          </span>
        )}
      </div>
    );
  }

  return (
    <div 
      className="group relative overflow-hidden rounded-xl bg-card border border-border hover:border-primary/30 transition-all cursor-pointer shadow-sm hover:shadow-md"
      onClick={onClick}
    >
      {/* Image Section */}
      <div className="relative aspect-[4/5] overflow-hidden">
        {expert.image_url ? (
          <img 
            src={expert.image_url} 
            alt={expert.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <span className="text-6xl font-display font-bold text-muted-foreground/30">
              {expert.name?.[0]?.toUpperCase() || '?'}
            </span>
          </div>
        )}
        
        {/* Availability Badge */}
        {expert.is_available && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-green-500 hover:bg-green-600 text-white gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Available
            </Badge>
          </div>
        )}
        
        {/* Gradient Overlay with Name */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-16 pb-4 px-4">
          {/* Primary Role Badge */}
          {expert.primary_role && (
            <Badge className="mb-2 bg-primary/90 hover:bg-primary text-primary-foreground">
              {expert.primary_role}
            </Badge>
          )}
          
          <h3 className="text-white font-display font-bold text-xl leading-tight">
            {expert.name}
            {renderCredentials() && (
              <span className="font-normal text-white/80 text-base ml-1">
                {renderCredentials()}
              </span>
            )}
          </h3>
          
          <p className="text-white/70 text-sm mt-0.5">
            {expert.primary_role || expert.title || 'Expert'}
          </p>
        </div>
        
        {/* Badge Overlay */}
        {showBadgeOverlay && expert.belt_color && (
          <div className="absolute bottom-3 right-3">
            <BadgeDisplay
              entrepreneurType={userTypeToEntrepreneur(expert.user_type)}
              currentLevel={expert.belt_color}
              pastHighestLevel={expert.prior_experience_level}
              size="sm"
            />
          </div>
        )}
      </div>
      
      {/* Details Section */}
      <div className="p-4 space-y-3">
        {/* Ambassador/Member Badge & Rating */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {expert.is_ambassador ? (
              <Badge className="bg-purple-600 hover:bg-purple-700 text-white text-xs">
                Ambassador
              </Badge>
            ) : (expert.certification_status === 'verified' || expert.certification_status === 'certified') ? (
              <Badge variant="outline" className="text-xs">
                {expert.certification_status === 'verified' ? 'Verified' : 'Certified'}
              </Badge>
            ) : (
              <Badge variant="secondary" className="text-xs">
                Member
              </Badge>
            )}
          </div>
          
          {/* Only show rating if it exists - don't hardcode 4.5! */}
          {expert.rating != null && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{expert.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({expert.sessions_completed || 0})</span>
            </div>
          )}
        </div>
        
        {/* Location, Rate & BANXX - respect show_pricing */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          {expert.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {expert.location}
            </span>
          )}
          {expert.show_pricing !== false && expert.hourly_rate && (
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatRate(expert.hourly_rate, expert.rate_currency)}
            </span>
          )}
          {/* BANXX acceptance indicator */}
          {expert.accepts_banxx && (
            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <span className="text-xs font-semibold px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 rounded">
                BANXX
              </span>
            </span>
          )}
        </div>
        
        {/* Expertise Tags - show ALL */}
        {expert.expertise && expert.expertise.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {expert.expertise.map((skill, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs font-normal">
                {skill}
              </Badge>
            ))}
          </div>
        )}
        
        {/* Belt Badge Label */}
        {expert.belt_color && (
          <div className="pt-1">
            <Badge 
              variant="outline" 
              className="text-xs border-primary/30 text-primary"
            >
              {getBadgeLabel(expert.belt_color, expert.prior_experience_level)}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExpertCard;
