# ONE Board ExpertCard - COPY/PASTE CODE

Copy this entire file into ONE Board to fix all display issues.

---

## Step 1: Create/Replace ExpertCard Component

**File:** `src/components/expert/ExpertCard.tsx`

```tsx
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Clock, Star, Globe, ExternalLink } from 'lucide-react';

interface Expert {
  id: string;
  user_id?: string;
  name: string;
  title?: string | null;
  bio?: string | null;
  image_url?: string | null;
  location?: string | null;
  hourly_rate?: number | null;
  rate_currency?: string;
  show_pricing?: boolean;
  expertise?: string[] | null;
  credentials?: string[] | null;
  is_ambassador?: boolean;
  is_available?: boolean;
  badge_level?: string | null;
  belt_color?: string | null;
  rating?: number | null;
  sessions_completed?: number;
  website_url?: string | null;
  primary_role?: string | null;
}

interface ExpertCardProps {
  expert: Expert;
  onClick?: () => void;
}

export function ExpertCard({ expert, onClick }: ExpertCardProps) {
  // Format credentials for display
  const formatCredentials = () => {
    if (!expert.credentials || expert.credentials.length === 0) return null;
    const creds = Array.isArray(expert.credentials) 
      ? expert.credentials.join(', ') 
      : expert.credentials;
    return `, ${creds}`;
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
      onClick={onClick}
    >
      {/* Image Section */}
      <div className="relative aspect-[4/3]">
        <img
          src={expert.image_url || '/placeholder.svg'}
          alt={expert.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Availability Badge */}
        {expert.is_available && (
          <Badge className="absolute top-3 right-3 bg-green-500 hover:bg-green-600 text-white gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Available
          </Badge>
        )}
      </div>

      <CardContent className="p-4 space-y-3">
        {/* Name + Credentials */}
        <div>
          <h3 className="font-semibold text-lg leading-tight">
            {expert.name}
            {formatCredentials() && (
              <span className="text-muted-foreground font-normal text-base">
                {formatCredentials()}
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground capitalize">
            {expert.badge_level || 'member'} | {expert.primary_role || 'Business Expert'}
          </p>
        </div>

        {/* Ambassador/Member Badge + Rating */}
        <div className="flex items-center justify-between">
          {/* CRITICAL: Check is_ambassador field */}
          {expert.is_ambassador ? (
            <Badge className="bg-purple-600 hover:bg-purple-700 text-white">
              Ambassador
            </Badge>
          ) : (
            <Badge variant="outline">Member</Badge>
          )}
          
          {/* CRITICAL: Only show rating if it exists - NO DEFAULT 4.5! */}
          {expert.rating != null && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{expert.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">
                ({expert.sessions_completed || 0})
              </span>
            </div>
          )}
        </div>

        {/* Location & Rate */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {expert.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{expert.location}</span>
            </div>
          )}
          
          {/* CRITICAL: Respect show_pricing flag */}
          {expert.show_pricing !== false && expert.hourly_rate && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>
                {expert.rate_currency === 'USD' ? '$' : expert.rate_currency}
                {expert.hourly_rate}/15min
              </span>
            </div>
          )}
        </div>

        {/* CRITICAL: Show ALL Expertise Tags - not just 3! */}
        {expert.expertise && expert.expertise.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {expert.expertise.map((skill, index) => (
              <Badge 
                key={index} 
                variant="secondary" 
                className="text-xs font-normal"
              >
                {skill}
              </Badge>
            ))}
          </div>
        )}

        {/* Website Link */}
        {expert.website_url && (
          <a 
            href={expert.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-primary hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            <Globe className="w-4 h-4" />
            <span>Website</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </CardContent>
    </Card>
  );
}

export default ExpertCard;
```

---

## Step 2: Fetch Experts from Hub

**File:** `src/hooks/useHubExperts.ts`

```tsx
import { useState, useEffect } from 'react';

const HUB_URL = 'https://ggymfztavwgwitnqbkcd.supabase.co';

interface Expert {
  id: string;
  user_id?: string;
  name: string;
  title?: string | null;
  bio?: string | null;
  image_url?: string | null;
  location?: string | null;
  hourly_rate?: number | null;
  rate_currency?: string;
  show_pricing?: boolean;
  expertise?: string[] | null;
  credentials?: string[] | null;
  is_ambassador?: boolean;
  is_available?: boolean;
  badge_level?: string | null;
  belt_color?: string | null;
  rating?: number | null;
  sessions_completed?: number;
  website_url?: string | null;
  primary_role?: string | null;
}

export function useHubExperts() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExperts = async () => {
      try {
        // Get these from your environment/secrets
        const HUB_SYNC_API_KEY = import.meta.env.VITE_HUB_SYNC_API_KEY;
        const HUB_ANON_KEY = import.meta.env.VITE_HUB_ANON_KEY;

        const response = await fetch(
          `${HUB_URL}/functions/v1/fetch-expert-profile?list=true`,
          {
            headers: {
              'x-sync-key': HUB_SYNC_API_KEY,
              'apikey': HUB_ANON_KEY,
              'Authorization': `Bearer ${HUB_ANON_KEY}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch experts: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success && data.experts) {
          setExperts(data.experts);
        } else {
          throw new Error(data.error || 'Unknown error');
        }
      } catch (err) {
        console.error('Error fetching experts:', err);
        setError(err instanceof Error ? err.message : 'Failed to load experts');
      } finally {
        setLoading(false);
      }
    };

    fetchExperts();
  }, []);

  return { experts, loading, error };
}
```

---

## Step 3: Required Environment Variables

Add these to ONE Board's Lovable Cloud secrets:

```
VITE_HUB_SYNC_API_KEY=<obtain from HUB secrets manager>
VITE_HUB_ANON_KEY=<obtain from HUB project settings>
```

> ⚠️ **SECURITY:** Never commit actual values to documentation.

---

## Step 4: Usage Example

```tsx
import { ExpertCard } from '@/components/expert/ExpertCard';
import { useHubExperts } from '@/hooks/useHubExperts';

export function ExpertMarketplace() {
  const { experts, loading, error } = useHubExperts();

  if (loading) return <div>Loading experts...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {experts.map((expert) => (
        <ExpertCard 
          key={expert.id} 
          expert={expert}
          onClick={() => console.log('View expert:', expert.id)}
        />
      ))}
    </div>
  );
}
```

---

## Checklist After Implementation

- [ ] Ambassador badge shows purple for `is_ambassador: true`
- [ ] Credentials show after name: "Ingrid Vanderveldt, M.Arch, MBA"
- [ ] ALL expertise tags display (not limited to 3)
- [ ] Rating only shows if NOT null (no default 4.5)
- [ ] Pricing respects `show_pricing` flag
- [ ] Badge level shows in subtitle

---

*Generated by Hub on 2026-01-01*
