# Message for ONE Board Team

## 🚨 CRITICAL: ExpertCard Display Fixes Required

**Date:** January 1, 2026  
**Priority:** HIGH  
**Issue:** ONE Board ExpertCard is displaying incorrect/incomplete data

---

## Problems Identified

| Field | Hub Data | ONE Board Shows | Fix Required |
|-------|----------|-----------------|--------------|
| `is_ambassador` | `true` | "Member" badge | ❌ Show "Ambassador" |
| `credentials` | `["M.Arch", "MBA"]` | Nothing | ❌ Display after name |
| `expertise` | 11 items | Only 3 | ❌ Show ALL tags |
| `rating` | `null` | "4.5" | ❌ Hide if null |
| `badge_level` | `"established"` | Not shown | ❌ Display in title |

---

## Fix 1: Ambassador Badge (CRITICAL)

```tsx
// ❌ WRONG - Hardcoded "Member"
<Badge>Member</Badge>

// ✅ CORRECT - Check is_ambassador field
{expert.is_ambassador ? (
  <Badge className="bg-purple-600 text-white">Ambassador</Badge>
) : (
  <Badge variant="outline">Member</Badge>
)}
```

---

## Fix 2: Credentials After Name

```tsx
<h3 className="font-semibold text-lg">
  {expert.name}
  {expert.credentials?.length > 0 && (
    <span className="text-muted-foreground font-normal ml-1">
      , {Array.isArray(expert.credentials) 
          ? expert.credentials.join(', ') 
          : expert.credentials}
    </span>
  )}
</h3>
// Result: "Ingrid Vanderveldt, M.Arch, MBA"
```

---

## Fix 3: Show ALL Expertise Tags

```tsx
// ❌ WRONG - Limiting display
{expert.expertise?.slice(0, 3).map(...)}

// ✅ CORRECT - Show all with wrap
<div className="flex flex-wrap gap-1.5">
  {expert.expertise?.map((skill, i) => (
    <Badge key={i} variant="secondary" className="text-xs">
      {skill}
    </Badge>
  ))}
</div>
```

---

## Fix 4: Rating - Only Show If Exists

```tsx
// ❌ WRONG - Default value shown
<div>⭐ 4.5 (0)</div>

// ✅ CORRECT - Conditional render
{expert.rating != null && (
  <div className="flex items-center gap-1">
    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
    <span>{expert.rating.toFixed(1)}</span>
    <span className="text-muted-foreground">
      ({expert.sessions_completed || 0})
    </span>
  </div>
)}
```

---

## Fix 5: Respect show_pricing Flag

```tsx
{expert.show_pricing !== false && expert.hourly_rate && (
  <div className="flex items-center gap-1 text-sm">
    <Clock className="h-4 w-4" />
    <span>${expert.hourly_rate}/15min</span>
  </div>
)}
```

---

## Complete ExpertCard Reference

```tsx
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Clock, Star, Globe, ExternalLink } from "lucide-react";

interface Expert {
  id: string;
  name: string;
  title?: string;
  image_url?: string;
  location?: string;
  hourly_rate?: number;
  rate_currency?: string;
  show_pricing?: boolean;
  expertise?: string[];
  credentials?: string[];
  is_ambassador?: boolean;
  is_available?: boolean;
  badge_level?: string;
  rating?: number | null;
  sessions_completed?: number;
  website_url?: string;
}

export function ExpertCard({ expert }: { expert: Expert }) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image */}
      <div className="relative aspect-[4/3]">
        <img
          src={expert.image_url || '/placeholder.svg'}
          alt={expert.name}
          className="w-full h-full object-cover"
        />
        {expert.is_available && (
          <Badge className="absolute top-3 right-3 bg-green-500">
            Available
          </Badge>
        )}
      </div>

      <CardContent className="p-4 space-y-3">
        {/* Name + Credentials */}
        <div>
          <h3 className="font-semibold text-lg">
            {expert.name}
            {expert.credentials?.length > 0 && (
              <span className="text-muted-foreground font-normal ml-1">
                , {Array.isArray(expert.credentials) 
                    ? expert.credentials.join(', ') 
                    : expert.credentials}
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground capitalize">
            {expert.badge_level || 'member'} | Business Expert
          </p>
        </div>

        {/* Ambassador Badge + Rating */}
        <div className="flex items-center justify-between">
          {expert.is_ambassador ? (
            <Badge className="bg-purple-600 text-white">Ambassador</Badge>
          ) : (
            <Badge variant="outline">Member</Badge>
          )}
          
          {/* ONLY show rating if it exists */}
          {expert.rating != null && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span>{expert.rating.toFixed(1)}</span>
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
              <MapPin className="h-4 w-4" />
              <span>{expert.location}</span>
            </div>
          )}
          {expert.show_pricing !== false && expert.hourly_rate && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>${expert.hourly_rate}/15min</span>
            </div>
          )}
        </div>

        {/* ALL Expertise Tags */}
        {expert.expertise?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {expert.expertise.map((skill, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

---

## Hub → ONE Board Marketplace Integration

The ONE Board Marketplace reads expert profiles from the Hub's central `experts` table.

---

## Currency Support

**Experts set rates in their preferred currency.** The Hub stores:
- `hourly_rate` — The 15-minute session rate (numeric)
- `rate_currency` — ISO currency code (e.g., "USD", "EUR", "GBP") — defaults to "USD"

**ONE Board responsibilities:**
1. **Currency selector for experts** — Let experts choose their currency when setting rates
2. **Sync currency to Hub** — Include `rate_currency` in the sync payload
3. **Visitor rate converter** — Display rates in visitor's preferred currency using live FX rates
4. **Stripe checkout** — Use the expert's `rate_currency` when creating checkout sessions

---

## Field Reference

| Hub Field | Display Purpose | Notes |
|-----------|-----------------|-------|
| name | Expert name | Full display name |
| title | Headline | e.g., "established \| Business Expert" |
| bio | About section | Professional biography |
| image_url | Profile photo | Full HTTPS URL from Hub storage |
| **hourly_rate** | **15-min rate** | Numeric value in `rate_currency` |
| **rate_currency** | **Currency code** | e.g., "USD", "EUR", "GBP" (default: USD) |
| **credentials** | **Qualifications** | Array: ["M.Arch", "MBA"] |
| **expertise** | **Tags/skills** | Array of ALL keywords (show all!) |
| **is_ambassador** | **Ambassador badge** | Boolean - show purple badge if true |
| **show_pricing** | **Rate visibility** | Boolean - hide rate if false |
| primary_role | Role badge | e.g., "DealMaker", "Mentor", "Advisor" |
| badge_level | Achievement level | e.g., "established", "visionary" |
| belt_color | Experience tier | e.g., "blue", "purple", "black" |
| badge_image_url | Badge visual | Full URL to badge image |
| location | Location display | e.g., "Austin, TX" |
| is_available | Booking status | Show/hide booking options |
| **rating** | **Star rating** | Can be NULL - don't show default! |
| **sessions_completed** | **Review count** | Number of completed sessions |
| website_url | External link | Expert's website |
| linkedin_url | Social link | LinkedIn profile |
| twitter_url | Social link | Twitter/X profile |
| instagram_url | Social link | Instagram profile |
| facebook_url | Social link | Facebook profile |
| youtube_url | Social link | YouTube channel |

---

## Fetching Expert Data

```javascript
// Fetch all experts for marketplace
const response = await fetch(`${HUB_URL}/functions/v1/fetch-expert-profile?list=true`, {
  headers: {
    'x-sync-key': HUB_SYNC_API_KEY,
    'apikey': HUB_ANON_KEY,
    'Authorization': `Bearer ${HUB_ANON_KEY}`
  }
});

const { experts } = await response.json();
// experts array has ALL the fields above
```

---

## Architecture Decision

**Keep ONE Board separate from Hub.**

Reasons:
1. **Security** - Marketplace transactions isolated from admin Hub
2. **Stripe Connect** - ONE Board handles checkout with 80/20 splits
3. **Branding** - Can move to external domain without touching Hub
4. **Data Authority** - Hub = source of truth; ONE Board just renders

---

## Checklist Before Deploy

- [ ] Ambassador badge shows for `is_ambassador: true`
- [ ] Credentials display: "Name, M.Arch, MBA"
- [ ] ALL expertise tags shown (not just 3)
- [ ] Rating hidden when `null` (no default 4.5)
- [ ] Pricing respects `show_pricing` flag
- [ ] Badge level shown in title

---

*Last updated: 2026-01-01*
