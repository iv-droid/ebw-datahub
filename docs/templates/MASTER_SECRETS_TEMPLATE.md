# Master Secrets Template for All Satellite Projects

Copy these **3 secrets** to each of the 7 satellite projects in Lovable.

---

## 🔐 SECRETS TO ADD (Same for ALL projects)

> ⚠️ **SECURITY NOTE:** Obtain actual values from the team lead or Lovable Cloud secrets manager.
> Never commit actual secret values to documentation or git history.

### Secret 1: HUB_SYNC_API_KEY
```
<obtain from HUB project secrets manager>
```

### Secret 2: HUB_SUPABASE_URL
```
<obtain from HUB project settings>
```

### Secret 3: HUB_ANON_KEY
```
<obtain from HUB project settings - this is the anon/public key>
```

---

## 📋 PROJECT CHECKLIST

| # | Project | Secrets Added? | Primary Hub Action |
|---|---------|---------------|-------------------|
| 1 | Lite Assessment | ⬜ | `upsert_profile` |
| 2 | Full Assessment | ⬜ | `certify_profile` |
| 3 | Community | ⬜ | SSO + `get_profile` |
| 4 | EBW.ONE (MTIP) | ⬜ | `store_mtip` |
| 5 | OpenFundHers | ⬜ | `upsert_profile` |
| 6 | Daily Dashboard | ⬜ | `get_profile` |
| 7 | Vanderveldt.Co | ⬜ | `upsert_profile` |

---

## 🔧 HOW TO ADD SECRETS IN LOVABLE

1. Open the satellite project in Lovable
2. Ask Lovable: "Add these secrets: HUB_SYNC_API_KEY, HUB_SUPABASE_URL, HUB_ANON_KEY"
3. Lovable will show input fields for each secret
4. Paste the values from above
5. Confirm

---

## 📡 HUB API ENDPOINT

All projects call this endpoint:
```
POST https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/sync-profile
```

### Headers Required:
```
Authorization: Bearer {HUB_ANON_KEY}
Content-Type: application/json
x-sync-api-key: {HUB_SYNC_API_KEY}
```

---

## 🎯 AVAILABLE ACTIONS

### 1. upsert_profile
Creates or updates a user profile.
```json
{
  "action": "upsert_profile",
  "email": "user@example.com",
  "full_name": "User Name",
  "user_type": "entrepreneur_first_time",
  "belt_color": "white"
}
```

### 2. certify_profile
Marks a profile as certified (after Full Assessment).
```json
{
  "action": "certify_profile",
  "email": "user@example.com"
}
```

### 3. activate_badge
Upgrades user to orange belt (minimum).
```json
{
  "action": "activate_badge",
  "email": "user@example.com"
}
```

### 4. store_mtip
Stores MTIP responses from P4.
```json
{
  "action": "store_mtip",
  "email": "user@example.com",
  "what_would_you_do": ["answer1", "answer2"],
  "who_would_you_become": ["answer1"],
  "how_far_would_you_go": ["answer1", "answer2"],
  "persona_classification": "Visionary Leader"
}
```

### 5. get_profile
Retrieves full profile data for a user.
```json
{
  "action": "get_profile",
  "email": "user@example.com"
}
```

### 6. get_stats
Returns network statistics.
```json
{
  "action": "get_stats"
}
```

---

## ✅ QUICK TEST (run from any project's edge function)

```typescript
const response = await fetch(
  `${Deno.env.get('HUB_SUPABASE_URL')}/functions/v1/sync-profile`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('HUB_ANON_KEY')}`,
      'Content-Type': 'application/json',
      'x-sync-api-key': Deno.env.get('HUB_SYNC_API_KEY')!
    },
    body: JSON.stringify({
      action: 'get_stats'
    })
  }
);
const data = await response.json();
console.log('Hub connected:', data);
```

---

## 🔄 DATA FLOW REMINDER

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ P1 Lite     │────▶│             │◀────│ P6 Dashboard│
│ Assessment  │     │             │     │ (reads)     │
└─────────────┘     │             │     └─────────────┘
                    │             │
┌─────────────┐     │   BANXX     │     ┌─────────────┐
│ P2 Full     │────▶│   DATA      │◀────│ P3 Community│
│ Assessment  │     │   HUB       │     │ (SSO)       │
└─────────────┘     │             │     └─────────────┘
                    │             │
┌─────────────┐     │             │     ┌─────────────┐
│ P4 EBW.ONE  │────▶│             │◀────│ P5 & P7     │
│ (MTIP)      │     │             │     │ (feeders)   │
└─────────────┘     └─────────────┘     └─────────────┘
```

All arrows point TO the Hub. The Hub is the single source of truth.
