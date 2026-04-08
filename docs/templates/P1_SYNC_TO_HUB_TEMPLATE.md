# P1 (Lite Assessment) - Sync to HUB Integration Guide

This template shows how to integrate P1 with the ONE Network Data Hub.

## Required Secrets (Add in P1 Project)

Add these secrets to P1's Supabase/Cloud configuration:

| Secret Name | Value | Description |
|-------------|-------|-------------|
| `HUB_SYNC_API_KEY` | `<obtain from HUB secrets manager>` | API key for authenticating with sync-profile |
| `HUB_SUPABASE_URL` | `<obtain from HUB project settings>` | HUB's backend URL |
| `HUB_ANON_KEY` | `<obtain from HUB project settings>` | HUB's anon key for reads |

> ⚠️ **SECURITY:** Never commit actual values. Get them from the HUB project's Lovable Cloud settings.

---

## Option 1: Direct API Call (Recommended)

After P1 assessment completion, call the HUB's sync-profile endpoint directly:

```typescript
// In P1's assessment completion handler
const syncToHub = async (assessmentResult: LiteAssessmentResult) => {
  const HUB_URL = Deno.env.get('HUB_SUPABASE_URL');
  const HUB_SYNC_KEY = Deno.env.get('HUB_SYNC_API_KEY');

  const response = await fetch(`${HUB_URL}/functions/v1/sync-profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-key': HUB_SYNC_KEY,
    },
    body: JSON.stringify({
      action: 'upsert_profile',
      email: assessmentResult.email,
      full_name: assessmentResult.name,
      user_type: mapToUserType(assessmentResult.userType),
      belt_color: mapToBeltColor(assessmentResult.revenueLevel),
      prior_experience_level: assessmentResult.priorExperienceLevel,
      prior_experience_type: assessmentResult.priorExperienceType,
      industry: assessmentResult.industry,
      location: assessmentResult.location,
      country: assessmentResult.country,
      looking_for: assessmentResult.lookingFor,
      can_offer: assessmentResult.canOffer,
      interests: assessmentResult.interests,
      business_name: assessmentResult.businessName,
      source: 'lite_assessment',
      credits: 25, // Award for completing lite assessment
    }),
  });

  return response.json();
};
```

---

## Option 2: Edge Function Wrapper

Create this edge function in P1 to wrap the HUB sync call:

### File: `supabase/functions/sync-to-hub/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const HUB_URL = Deno.env.get('HUB_SUPABASE_URL');
    const HUB_SYNC_KEY = Deno.env.get('HUB_SYNC_API_KEY');

    if (!HUB_URL || !HUB_SYNC_KEY) {
      throw new Error('Missing HUB configuration');
    }

    const payload = await req.json();
    
    console.log('Syncing to HUB:', { action: payload.action, email: payload.email });

    // Forward to HUB's sync-profile endpoint
    const hubResponse = await fetch(`${HUB_URL}/functions/v1/sync-profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-sync-key': HUB_SYNC_KEY,
      },
      body: JSON.stringify(payload),
    });

    const result = await hubResponse.json();

    if (!hubResponse.ok) {
      console.error('HUB sync failed:', result);
      return new Response(JSON.stringify(result), {
        status: hubResponse.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('HUB sync success:', result);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('sync-to-hub error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
```

### Add to P1's `supabase/config.toml`:

```toml
[functions.sync-to-hub]
verify_jwt = false
```

---

## Available HUB Actions

### `upsert_profile`
Creates or updates a user's network profile.

```json
{
  "action": "upsert_profile",
  "email": "user@example.com",
  "full_name": "John Doe",
  "user_type": "entrepreneur_first_time",
  "belt_color": "yellow",
  "industry": ["Technology", "Healthcare"],
  "looking_for": ["Mentorship", "Funding"],
  "source": "lite_assessment",
  "credits": 25
}
```

### `certify_profile`
Marks a profile as certified after full assessment.

```json
{
  "action": "certify_profile",
  "email": "user@example.com"
}
```

### `activate_badge`
Activates a user's badge (sets belt to orange minimum).

```json
{
  "action": "activate_badge",
  "email": "user@example.com"
}
```

### `store_mtip`
Stores MTIP (My Transformative Impact Plan) data.

```json
{
  "action": "store_mtip",
  "email": "user@example.com",
  "what_would_you_do": ["Start a business", "Create jobs"],
  "who_would_you_become": ["Industry leader", "Mentor"],
  "how_far_would_you_go": ["National scale", "Global impact"],
  "persona_classification": "visionary_builder"
}
```

### `get_profile`
Retrieves full profile data including wallet and referral stats.

```json
{
  "action": "get_profile",
  "email": "user@example.com"
}
```

---

## User Type Mapping

Map P1's user types to HUB's enum:

```typescript
const userTypeMap: Record<string, string> = {
  'first_time': 'entrepreneur_first_time',
  'serial': 'entrepreneur_serial',
  'proven': 'entrepreneur_proven',
  'executive': 'entrepreneur_executive',
  'investor': 'investor',
  'mentor': 'mentor_advisor',
  'service_provider': 'service_provider',
  'government': 'government',
  'corporate': 'corporate_leader',
};
```

## Belt Color Mapping

Map revenue levels to belt colors:

```typescript
const beltColorMap: Record<number, string> = {
  0: 'white',    // Pre-revenue / Idea stage
  1: 'yellow',   // $0-$100K
  2: 'orange',   // $100K-$500K
  3: 'green',    // $500K-$1M
  4: 'blue',     // $1M-$5M
  5: 'purple',   // $5M-$10M
  6: 'black',    // $10M+
};
```

---

## Testing

Test the integration by calling the HUB directly:

```bash
curl -X POST https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/sync-profile \
  -H "Content-Type: application/json" \
  -H "x-sync-key: YOUR_SYNC_API_KEY" \
  -d '{
    "action": "upsert_profile",
    "email": "test@example.com",
    "full_name": "Test User",
    "user_type": "entrepreneur_first_time",
    "belt_color": "yellow",
    "source": "p1_test"
  }'
```
