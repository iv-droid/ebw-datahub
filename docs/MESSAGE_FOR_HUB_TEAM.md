# Message for Hub Team

## EA Panel (Profile Builder) → Hub Integration

We're finalizing the sync between the EA Panel (profile builder) and the Hub's `experts` table.

### Schema Requirements

The `experts` table stores these fields:

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| email | TEXT | ✅ | Primary identifier for upsert |
| name | TEXT | ✅ | Display name |
| title | TEXT | ✅ | Headline (e.g., "Founder + CEO") |
| bio | TEXT | ✅ | Professional bio |
| hourly_rate | INTEGER | ✅ | **15-minute rate** (e.g., 500 = $500/15min) |
| rate_currency | TEXT | ⚪ | Currency code (default: 'USD') |
| expertise | TEXT[] | ✅ | Array of keywords |
| credentials | TEXT | ✅ | Degrees/certs (e.g., "M.Arch, MBA") |
| primary_role | TEXT | ✅ | Role label (e.g., "DealMaker") |
| website_url | TEXT | ⚪ | User's website URL |
| image_url | TEXT | ⚪ | Profile photo (Hub storage URL) |
| badge_level | TEXT | ✅ | e.g., "established", "black" |
| belt_color | TEXT | ✅ | e.g., "blue", "teal" |
| badge_image_url | TEXT | ⚪ | Full URL to badge image |
| location | TEXT | ⚪ | City, State |
| is_available | BOOLEAN | ⚪ | Booking availability |
| linkedin_url | TEXT | ⚪ | Social link |
| twitter_url | TEXT | ⚪ | Social link |
| instagram_url | TEXT | ⚪ | Social link |
| facebook_url | TEXT | ⚪ | Social link |
| youtube_url | TEXT | ⚪ | Social link |
| updated_at | TIMESTAMP | ✅ | Auto-update on change |

### Important Notes

1. **Pricing is 15-minute increments** — The `hourly_rate` field stores the 15-min rate (e.g., 500 means $500/15min, which is $2000/hr). This matches the ONE Board booking model.

2. **Don't overwrite on sync** — When EA Panel sends a profile update, the Hub preserves existing values for fields that come through as null/empty. Only fields with actual data get updated.

3. **Expertise is an array** — Stored as `TEXT[]`, not a comma-separated string.

4. **Credentials is a string** — Stored as `TEXT`, not an array (e.g., "M.Arch, MBA").

5. **Centralized image storage** — Profile images are uploaded to Hub's `profile-images` bucket. The `image_url` field contains the full public URL.

### Sync Payload Format

EA Panel sends this structure to `sync-profile`:

```json
{
  "action": "upsert_expert",
  "data": {
    "name": "Ingrid Vanderveldt",
    "email": "ingrid@example.com",
    "title": "Founder + CEO",
    "bio": "Award-winning entrepreneur...",
    "hourly_rate": 500,
    "expertise": ["Global Speaker", "Executive Strategy", "Investment"],
    "credentials": "M.Arch, MBA",
    "primary_role": "DealMaker",
    "website_url": "https://vanderveldt.co",
    "image_url": "https://[hub].supabase.co/storage/v1/object/public/profile-images/ingrid.jpg",
    "badge_level": "established",
    "belt_color": "blue",
    "badge_image_url": "https://[hub].supabase.co/storage/v1/object/public/badges/blue.png",
    "location": "Austin, TX",
    "is_available": true,
    "linkedin_url": "https://linkedin.com/in/ingrid",
    "twitter_url": "https://twitter.com/ingrid"
  }
}
```

### Architecture Summary

```
EA Panel (Satellite) ──► Hub (Central Database) ◄── ONE Board (Marketplace)
     WRITES                    STORES                    READS
```

The Hub is the single source of truth. EA Panel writes profiles; ONE Board reads and displays them to customers.

### Bundles & Currency

- **Bundles** → Managed on ONE Board (marketplace side), not here. Builder just sets base 15-min rate.
- **Currency localization** → Hub stores canonical USD rate. ONE Board converts at display time based on viewer's locale.

---

*Last updated: 2025-01-01*
