# Expert Card Data Specification

> **Purpose**: Define the canonical data structure for expert cards across all satellites.
> **Last Updated**: 2025-12-31

---

## Overview

The `ExpertCardData` type is the single source of truth for how experts are displayed across:
- **Profile Builder** (preview panel)
- **ONE Board** (browse/search/detail views)
- **Hub Network Directory**
- **Ambassador Directories**

All satellites MUST use this same data structure to ensure visual consistency.

---

## Data Flow Architecture

```
Profile Builder (Satellite)          Hub (ebw.one)              ONE Board (Satellite)
        │                                    │                              │
        │ ──sync-profile (PUSH)──▶          │                              │
        │                                    │                              │
        │                            [experts table]                        │
        │                            [network_profiles]                     │
        │                                    │                              │
        │                                    │ ◀──fetch-expert-profile──    │
        │                                    │    (PULL)                    │
        │                                    │                              │
        │ ◀──────────Same data───────────▶  │ ◀──────Same data──────────▶ │
```

---

## ExpertCardData Interface

```typescript
interface ExpertCardData {
  // Core identity
  name: string;                    // Required: Display name
  title?: string | null;           // e.g., "Founder & CEO"
  image_url?: string | null;       // Profile image URL
  
  // Badge system
  primary_role?: string | null;    // e.g., "DealMaker", "Mentor", "Speaker"
  badge_level?: string | null;     // e.g., "established", "proven"
  belt_color?: BeltColor | null;   // white|yellow|orange|green|blue|purple|black
  prior_experience_level?: BeltColor | null;
  user_type?: NetworkUserType;     // entrepreneur_first_time, investor, etc.
  
  // Location & pricing
  location?: string | null;        // e.g., "Austin, TX"
  hourly_rate?: number | null;     // Rate per 15-minute session (NOT per hour!)
  rate_currency?: string;          // Default: "USD"
  
  // Expertise & credentials
  expertise?: string[] | null;     // Array of expertise areas
  credentials?: string[] | null;   // Array: ["M.Arch", "MBA", "PhD"]
  
  // Availability & ratings
  is_available?: boolean;          // Show green "Available" badge
  rating?: number | null;          // 1.0 - 5.0
  sessions_completed?: number;     // Total sessions for social proof
  
  // Display options
  certification_status?: string;   // 'general' | 'certified' | 'verified'
}
```

---

## Field Mapping from Hub Tables

| Card Field | Primary Source | Fallback Sources |
|------------|----------------|------------------|
| name | experts.name | profiles.full_name |
| title | experts.title | - |
| image_url | experts.image_url | - |
| primary_role | experts.primary_role | - |
| badge_level | experts.badge_level | network_profiles.badge_level |
| belt_color | experts.belt_color | network_profiles.belt_color |
| location | experts.location | network_profiles.location |
| hourly_rate | experts.hourly_rate | - |
| expertise | experts.expertise | network_profiles.expertise |
| credentials | experts.credentials | - |
| is_available | experts.is_available | Default: true |
| rating | experts.rating | Default: 4.5 |
| sessions_completed | experts.sessions_completed | Default: 0 |

---

## Important Notes

### hourly_rate Field
- This field represents the rate for a **15-minute session**, NOT a full hour
- Display format: `$500/15min`
- This aligns with the ONE Board booking model

### credentials Field
- Stored as `TEXT[]` array in database
- Profile Builder may send as comma-separated string
- sync-profile normalizes to array before storing
- Display after name: "Ingrid Vanderveldt, M.Arch, MBA"

### expertise Field
- Stored as `TEXT[]` array
- Show first 3 tags on card, "+N more" for overflow
- Used for search/filtering on ONE Board

### primary_role Field
- Displayed as badge on card (e.g., "DealMaker")
- Different from title (which is business title)
- Maps to EBW member role categories

---

## Visual Consistency Rules

1. **Badge Overlay**: Always show BadgeDisplay component on image corner
2. **Availability**: Green dot + "Available" badge in top-right
3. **Credentials**: Append after name with comma separator
4. **Expertise Tags**: Max 3 visible, use "+N" overflow
5. **Rating**: Star icon with value and session count

---

## API Endpoints

### For Reading (ONE Board)
```
GET /functions/v1/fetch-expert-profile?email=user@example.com
```

### For Writing (Profile Builder)
```
POST /functions/v1/sync-profile
Body: { action: "upsert_expert", data: { ...ExpertCardData } }
```

### For Public Browsing (No Auth)
```
SELECT * FROM get_public_experts(limit_count, offset_count, search_query)
```

---

## Security Notes

- `email` and `stripe_connect_account_id` are NEVER included in public responses
- Use `get_public_experts()` function for anonymous browsing
- Direct table access requires authentication
