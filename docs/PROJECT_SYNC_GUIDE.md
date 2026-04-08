# Multi-Project Sync Guide

## Architecture Overview

**IMPORTANT:** Each project keeps its OWN backend. The HUB is NOT a replacement database.

```
                              ┌─────────────────┐
                              │   P4: GATEWAY   │
                              │ 1-EBW.ONE       │
                              │ Landing Page    │
                              └────────┬────────┘
                                       │ Entry point
                                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  P1: LITE       │     │  P2: FULL       │     │  P3: COMMUNITY  │
│  2-Create ONE   │     │  3-Full Assess  │     │  1-ALTERNATIVE  │
│  Signal: LITE   │     │  Profile Site   │     │  Community      │
│  Assessment     │◀────│  Builder        │────▶│  (1st node)     │
│                 │     │                 │     │                 │
│ LOCAL TABLES:   │     │ LOCAL TABLES:   │     │ LOCAL TABLES:   │
│ • signals       │     │ • templates     │     │ • lessons       │
│ • ambassadors   │     │ • user_sites    │     │ • progress      │
│ • rewards       │     │ • projects      │     │ • gamification  │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         │    sync-to-hub        │    sync-to-hub        │    sync-to-hub
         │    (edge function)    │    (edge function)    │    (edge function)
         │                       │                       │
         │     ┌─────────────────┼─────────────────┐     │
         │     │                 │                 │     │
         ▼     ▼                 ▼                 ▼     ▼
┌─────────────────────────────────────────────────────────────────────┐
│                              HUB                                     │
│                     (Central Data Store)                             │
│                                                                      │
│  UNIFIED TABLES:                                                     │
│  • profiles (from all projects)                                      │
│  • network_profiles (belt, badge, user_type)                         │
│  • wallet_balances (BANXX)                                           │
│  • wallet_transactions                                               │
│  • referrals                                                         │
│  • SSO auth (future)                                                 │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         │                        │                        │
         ▼                        ▼                        ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  P5: RESEARCH   │     │  P6: DASHBOARD  │     │  Future         │
│  FEEDER to ONE  │     │  1- Daily       │     │  Projects...    │
│  Massive        │     │  Dashboard &    │     │                 │
│  Research       │     │  Build          │     │                 │
│                 │     │                 │     │                 │
│ LOCAL TABLES:   │     │ LOCAL TABLES:   │     │                 │
│ • research_data │     │ • daily_tasks   │     │                 │
│ • investor_info │     │ • site_builds   │     │                 │
│ • funding_intel │     │ • user_prefs    │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## What Lives Where?

### HUB (Central - this project)
- `profiles` - basic user info
- `network_profiles` - belt color, badge level, user type, Stripe status
- `wallet_balances` - BANXX credits/cash
- `wallet_transactions` - transaction history
- `referrals` / `referral_clicks` - referral tracking
- `user_roles` - admin roles
- Stripe webhook handling

### Each Satellite Project (keeps own backend)
- Project-specific tables (signals, templates, lessons, etc.)
- Project-specific logic, triggers, RLS
- `sync-to-hub` edge function to push profile updates TO the HUB

---

## Hybrid Connection Approach

**SECURITY + SPEED:** Use edge functions for writes, direct connection for reads.

```
┌─────────────────────────────────────────────────────────────────┐
│                     SATELLITE PROJECT                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  WRITES (Secure)                    READS (Fast)                │
│  ──────────────────                 ─────────────               │
│  Profile sync      ─┐               BANXX balance ──┐          │
│  Assessment results ├──▶ Edge Fn    Wallet history  ├──▶ Direct│
│  Earn credits       ─┘   + API key  Real-time updates─┘   Query│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
         │                                      │
         ▼                                      ▼
   sync-profile                          Supabase Client
   (HUB edge fn)                         (anon key + RLS)
         │                                      │
         └──────────────┬───────────────────────┘
                        ▼
              ┌──────────────────┐
              │       HUB        │
              │ wallet_balances  │
              │ wallet_transactions│
              │ network_profiles │
              └──────────────────┘
```

---

## Setup Checklist (Per Project)

### Step 1: Add Environment Variables (for BANXX reads - safe, anon key)
```env
VITE_SUPABASE_URL=<obtain from HUB project settings>
VITE_SUPABASE_PUBLISHABLE_KEY=<obtain from HUB project settings>
VITE_SUPABASE_PROJECT_ID=<obtain from HUB project settings>
```

> ⚠️ **SECURITY:** Obtain actual values from the HUB project's Lovable Cloud settings.

### Step 2: Add Secrets (for secure writes to HUB)
```
HUB_SYNC_API_KEY = [your SYNC_API_KEY value from HUB]
```

### Step 3: Create Supabase Client for HUB Reads
Copy or create a client that connects to HUB for reading BANXX data:
```typescript
// src/integrations/hub/client.ts
import { createClient } from '@supabase/supabase-js';

const HUB_URL = import.meta.env.VITE_SUPABASE_URL;
const HUB_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const hubClient = createClient(HUB_URL, HUB_ANON_KEY);
```

### Step 4: Update sync-to-hub Edge Function
The function should call HUB's endpoint (not direct DB):
```typescript
// POST to HUB's sync-profile function
const response = await fetch(
  'https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/sync-profile',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-key': Deno.env.get('HUB_SYNC_API_KEY')
    },
    body: JSON.stringify({
      action: 'upsert_profile',
      data: { user_id, belt_color, badge_level, assessment_score, ... }
    })
  }
);
```

### Step 5: Verify Connection
- [ ] BANXX wallet displays correctly (reads working)
- [ ] Assessment completion triggers credit in HUB (writes working)
- [ ] User sees updated balance across projects

---

## Data Inventory (All Tables)

### 🔐 Authentication & Users

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `profiles` | Basic user info (auto-created on signup) | `id`, `email`, `full_name`, `organization_id` |
| `user_roles` | Role assignments (hub_admin, org_admin, org_member) | `user_id`, `role` |

### 👤 Network Profiles

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `network_profiles` | Detailed member profiles | `user_id`, `user_type`, `belt_color`, `badge_level`, `assessment_score`, `stripe_customer_id`, `subscription_status` |
| `profile_privacy` | Privacy settings per user | `user_id`, `visibility_level`, `show_email`, `safety_mode` |

### 📊 Assessments

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `assessments` | Assessment templates | `id`, `title`, `questions`, `is_active` |
| `assessment_responses` | User responses to assessments | `user_id`, `assessment_id`, `responses`, `score` |

### 💰 Wallet & Referrals

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `wallet_balances` | User credit/cash balances | `user_id`, `credits`, `cash_balance`, `lifetime_earnings` |
| `wallet_transactions` | Transaction history | `user_id`, `type`, `amount`, `credits`, `description` |
| `referrals` | Referral tracking | `referrer_id`, `referred_user_id`, `status`, `commission_rate` |
| `referral_clicks` | Link click tracking | `referrer_id`, `referral_code`, `source` |

### 🤝 Connections

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `connection_requests` | Member-to-member requests | `sender_id`, `receiver_id`, `status`, `message` |
| `ebw_facilitation_queue` | Escalated connections for review | `connection_request_id`, `priority`, `resolved` |

### 🏢 Organizations

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `organizations` | Partner organizations | `id`, `name`, `slug`, `api_key` |

---

## User Types (network_user_type enum)

- `entrepreneur_first_time`
- `entrepreneur_serial`
- `entrepreneur_proven`
- `entrepreneur_executive`
- `investor`
- `government`
- `corporate_leader`
- `mentor_advisor`
- `service_provider`

## Belt Colors (progression)

`white` → `yellow` → `orange` → `green` → `blue` → `purple` → `black`

## Badge Levels

`emerging` → `rising` → `established` → `leading` → `visionary` → `pioneer` → `trailblazer`

---

## Project Names Reference

| # | Lovable Project Name | Purpose |
|---|---------------------|---------|
| HUB | *(this project)* | Admin, sync, payments, central data |
| 1 | 2-Create ONE Signal: LITE Assessment | Quick assessments for new users |
| 2 | 3-Full Assessment, Profile Site Builder | WORKSPACE - reads assessment data, creates template sites, users build projects here |
| 3 | 1-ALTERNATIVE- Community (1st node- new financial ecosystem) | Community hub - lessons, gamification, Mighty Networks replacement |
| 4 | 1-EBW.ONE Landing Page | Entry point - submit invite code, request invite, Meet the Ambassadors, FoundHers50, portal |
| 5 | FEEDER to ONE- Massive Research_Funnel_Builder | "OpenEvidence for women founders" - funding research, investor data, drives users to ONE |
| 6 | 1- Daily Dashboard & Build | User dashboard - daily view, site builder page, personal workspace |

---

## The Flywheel: How They Connect

```
                         ┌─────────────────────────────────────┐
                         │   FEEDER to ONE (P5)                │
                         │   Massive Research_Funnel_Builder   │
                         │                                     │
                         │ • "Who invests in X?"               │
                         │ • "What's a green belt?"            │
                         │ • Pulls from: public data +         │
                         │   private data + ONE profiles       │
                         │                                     │
                         │ 💡 "This investor wants green+      │
                         │    companies. Get YOUR badge →"     │
                         └───────────────┬─────────────────────┘
                                         │
         ┌───────────────────────────────┼───────────────────────────────┐
         ▼                               ▼                               ▼
┌─────────────────┐           ┌─────────────────┐            ┌─────────────────┐
│ 1-EBW.ONE       │           │ 2-Create ONE    │            │ 1-ALTERNATIVE   │
│ Landing Page    │           │ Signal: LITE    │            │ Community       │
│ (P4 GATEWAY)    │           │ Assessment (P1) │            │ (P3 COMMUNITY)  │
│                 │           │                 │            │                 │
│ • Invite codes  │──────────▶│ • Lite quiz     │───────────▶│ • Lessons       │
│ • Request invite│           │ • Get belt color│            │ • Gamification  │
│ • Ambassadors   │           │ • Get badge     │            │ • Level up      │
│ • FoundHers50   │           │ • User type     │            │ • Payments      │
└─────────────────┘           └────────┬────────┘            └─────────────────┘
                                       │
                                       ▼
                            ┌──────────────────────┐
                            │ 3-Full Assessment,   │
                            │ Profile Site Builder │
                            │    (P2 WORKSPACE)    │
                            │                      │
                            │ • Build your site    │
                            │ • Template from      │
                            │   assessment data    │
                            │ • Multiple projects  │
                            └──────────┬───────────┘
                                       │
                                       ▼
                            ┌──────────────────────┐
                            │        HUB           │
                            │ (CENTRAL DATABASE)   │
                            │                      │
                            │ • All profiles ◀─────┼── FEEDER reads
                            │ • All wallets/BANXX  │
                            │ • Stripe payments    │
                            │ • Belt/badge logic   │◀── Source of truth
                            └──────────────────────┘
```

---

## Data Flow: FEEDER to ONE Integration

```
User asks: "Which investors fund green belt founders?"
                    │
                    ▼
         ┌──────────────────┐
         │ FEEDER to ONE    │
         │ Query Engine     │
         └────────┬─────────┘
                  │
    ┌─────────────┼─────────────┐
    ▼             ▼             ▼
┌────────┐  ┌──────────┐  ┌──────────────┐
│ Public │  │ Private  │  │ ONE Network  │
│ Data   │  │ Data $   │  │ Profiles     │
│ (free) │  │ (paid)   │  │ (HUB DB)     │
└────────┘  └──────────┘  └──────────────┘
                  │
                  ▼
         "3 investors match. Want to 
          get YOUR green belt? →"
                  │
                  ▼
         User enters ONE ecosystem
```

---

## Connection Status

- [ ] **Project 1** (2-Create ONE Signal: LITE Assessment) - LITE Assessment
- [ ] **Project 2** (3-Full Assessment, Profile Site Builder) - WORKSPACE  
- [ ] **Project 3** (1-ALTERNATIVE- Community) - COMMUNITY
- [ ] **Project 4** (1-EBW.ONE Landing Page) - GATEWAY
- [ ] **Project 5** (FEEDER to ONE- Massive Research_Funnel_Builder) - AI RESEARCH
- [ ] **Project 6** (1- Daily Dashboard & Build) - USER DASHBOARD

---

## Stripe Integration (HUB Only)

Stripe webhook is configured in THIS project only. Events handled:
- `checkout.session.completed` → Creates subscription
- `customer.subscription.updated` → Updates status
- `customer.subscription.deleted` → Cancels subscription

All projects read `stripe_customer_id` and `subscription_status` from `network_profiles`.

---

## Edge Functions (HUB)

| Function | Purpose |
|----------|---------|
| `stripe-webhook` | Handles Stripe payment events |
| `sync-profile` | API for syncing profiles (uses SYNC_API_KEY) |
| `sso-validate` | Cross-project SSO authentication (uses SYNC_API_KEY) |
| `submit-assessment` | Process assessment submissions |
| `submit-lite-assessment` | Lightweight assessment processing |
| `assessment-chat` | AI-powered assessment chat |
| `track-referral-click` | Track referral link clicks |
| `get-assessments` | Fetch available assessments |
| `wistia-videos` | Video content integration |

---

## SSO Validation (Cross-Project Authentication)

The `sso-validate` endpoint allows satellite projects to authenticate users against the HUB's auth system, enabling single sign-on across all projects.

### How It Works

```
┌─────────────────────────────────────────────────────────────────────┐
│                     SATELLITE PROJECT (P1-P6)                        │
│                                                                      │
│  User enters email + password                                        │
│           │                                                          │
│           ▼                                                          │
│  Call HUB's sso-validate endpoint                                    │
│           │                                                          │
└───────────┼──────────────────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│                              HUB                                       │
│                                                                        │
│  1. Validate x-sync-key header                                         │
│  2. Attempt signInWithPassword                                         │
│  3. Return user data (id, email, full_name, referral_code, etc.)       │
│                                                                        │
└───────────────────────────────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│                     SATELLITE PROJECT                                  │
│                                                                        │
│  4. Create local session with returned user data                       │
│  5. Sync profile to local DB if needed                                 │
│                                                                        │
└───────────────────────────────────────────────────────────────────────┘
```

### Endpoint Details

**URL:** `https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/sso-validate`

**Method:** `POST`

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `Content-Type` | Yes | `application/json` |
| `x-sync-key` | Yes | Your project's `HUB_SYNC_API_KEY` secret |

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "user-password"
}
```

**Success Response (200) - Login:**
```json
{
  "id": "uuid-of-user",
  "email": "user@example.com",
  "full_name": "Jane Founder",
  "referral_code": "JANE123",
  "referred_by": "MENTOR456",
  "session_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_expires_in": 86400
}
```

**Token Verification Request:**
```json
{
  "action": "verify",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200) - Token Verification:**
```json
{
  "valid": true,
  "user": {
    "id": "uuid-of-user",
    "email": "user@example.com",
    "full_name": "Jane Founder",
    "referral_code": "JANE123"
  }
}
```

**Error Responses:**
| Status | Body | Meaning |
|--------|------|---------|
| 401 | `{ "error": "Unauthorized" }` | Invalid or missing `x-sync-key` |
| 401 | `{ "error": "Invalid credentials" }` | Email/password incorrect |
| 401 | `{ "error": "Invalid or expired token" }` | Token verification failed |
| 400 | `{ "error": "Email and password required" }` | Missing fields |
| 500 | `{ "error": "Validation failed" }` | Server error |

### Implementation Example (Satellite Project)

```typescript
// supabase/functions/sso-login/index.ts (in your satellite project)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const HUB_URL = "https://ggymfztavwgwitnqbkcd.supabase.co";

serve(async (req) => {
  const { email, password } = await req.json();
  
  // Call HUB's SSO endpoint
  const response = await fetch(`${HUB_URL}/functions/v1/sso-validate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-key': Deno.env.get('HUB_SYNC_API_KEY')!
    },
    body: JSON.stringify({ email, password })
  });
  
  if (!response.ok) {
    const error = await response.json();
    return new Response(JSON.stringify(error), { 
      status: response.status,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  const userData = await response.json();
  
  // Store the session_token for future requests
  console.log('User validated:', userData.email);
  console.log('Session token expires in:', userData.token_expires_in, 'seconds');
  
  return new Response(JSON.stringify({
    success: true,
    user: userData,
    session_token: userData.session_token // Pass to frontend for storage
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});
```

### Token Verification Example (Satellite Project)

```typescript
// supabase/functions/verify-session/index.ts (in your satellite project)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const HUB_URL = "https://ggymfztavwgwitnqbkcd.supabase.co";

serve(async (req) => {
  const { token } = await req.json();
  
  // Verify the session token with HUB
  const response = await fetch(`${HUB_URL}/functions/v1/sso-validate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-key': Deno.env.get('HUB_SYNC_API_KEY')!
    },
    body: JSON.stringify({ action: 'verify', token })
  });
  
  if (!response.ok) {
    return new Response(JSON.stringify({ valid: false }), { 
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  const result = await response.json();
  
  return new Response(JSON.stringify(result), {
    headers: { 'Content-Type': 'application/json' }
  });
});
```

### Frontend Usage Example

```typescript
// In your satellite project's login component
const SSO_TOKEN_KEY = 'ebw_sso_token';

const handleLogin = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.functions.invoke('sso-login', {
      body: { email, password }
    });
    
    if (error) throw error;
    
    // Store session token in localStorage for cross-session persistence
    localStorage.setItem(SSO_TOKEN_KEY, data.session_token);
    
    // Store user in local state/context
    setUser(data.user);
    
    // Optionally sync to local profiles table
    await supabase.from('profiles').upsert({
      id: data.user.id,
      email: data.user.email,
      full_name: data.user.full_name
    });
    
    toast.success('Login successful!');
  } catch (err) {
    toast.error('Invalid credentials');
  }
};

// Check for existing session on app load
const checkSession = async () => {
  const token = localStorage.getItem(SSO_TOKEN_KEY);
  if (!token) return null;
  
  try {
    const { data, error } = await supabase.functions.invoke('verify-session', {
      body: { token }
    });
    
    if (error || !data.valid) {
      localStorage.removeItem(SSO_TOKEN_KEY);
      return null;
    }
    
    return data.user;
  } catch {
    localStorage.removeItem(SSO_TOKEN_KEY);
    return null;
  }
};

// Logout - clear the token
const handleLogout = () => {
  localStorage.removeItem(SSO_TOKEN_KEY);
  setUser(null);
};
```

### Required Secrets (Satellite Projects)

Add this secret in each satellite project:
```
HUB_SYNC_API_KEY = [same value as SYNC_API_KEY in HUB]
```

---

## Quick Troubleshooting

**"User can't see data"** → Check RLS policies, ensure user is authenticated

**"Signup not working"** → Verify env variables are correct, check auth settings

**"Stripe not updating"** → Check webhook logs, verify secrets are set

**"Data not syncing"** → All projects must use same Supabase URL/key
