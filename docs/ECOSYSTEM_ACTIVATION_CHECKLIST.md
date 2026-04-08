# ONE Network Ecosystem Activation Checklist

**Last Updated:** December 24, 2024  
**Status:** All 7 projects connected with Hub secrets ✅

---

## 🎯 CURRENT STATUS SUMMARY

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 1 | Hub Verification | ✅ 95% Complete |
| Phase 2 | Secrets Configuration | ✅ COMPLETE |
| Phase 3 | Edge Function Creation | 🔄 NOW ACTIVE |
| Phase 4 | Integration Testing | ⬜ Not Started |
| Phase 5 | Full Journey Testing | ⬜ Not Started |
| Phase 6 | Ambassador Launch | ⬜ Not Started |

---

## PHASE 1: Hub Verification ✅ COMPLETE (95%)

### Hub Ready Check ✅

| Task | Status | Evidence |
|------|--------|----------|
| SYNC_API_KEY configured | ✅ | 12-char key configured |
| sync-profile API responding | ✅ | Returns 401 (secured) |
| sso-validate API responding | ✅ | Returns 401 (secured) |
| leaderboard API responding | ✅ | Returns 50 entries |
| Wallet auto-creation trigger | ✅ | All users have wallets (125 credits = 50 signup + 75 from activity) |
| Referral tracking trigger | ✅ | 42+ referrals tracked for Ingrid alone |

### Ambassador Preparation ✅

| Task | Status | Evidence |
|------|--------|----------|
| Test Ambassador accounts | ✅ | 5+ active: Ingrid, Emra, Donna, Jana, Jan |
| Referral codes work | ✅ | 679AF336 (Ingrid), 65D61F77 (Emra), etc. |
| Referral tracking | ✅ | Ingrid has 42 referrals, Emra has 10 |
| Leaderboard shows rankings | ✅ | Rankings visible with credits |
| Ambassadors see referrals in Wallet | ⏳ | UI exists but needs live login test |

**Phase 1 Status:** 95% complete. Only pending item is verifying Ambassador dashboard view with a real login.

---

## PHASE 2: Secrets Configuration ✅ COMPLETE (Dec 24, 2024)

All 7 satellite projects now have the Hub secrets configured:

| # | Project | HUB_SYNC_API_KEY | HUB_SUPABASE_URL | HUB_ANON_KEY | Status |
|---|---------|------------------|------------------|--------------|--------|
| 1 | Lite Assessment (P1) | ✅ | ✅ | ✅ | **Ready for edge function** |
| 2 | Full Assessment (P2) | ✅ | ✅ | ✅ | **Ready for edge function** |
| 3 | Community (P3) | ✅ | ✅ | ✅ | **Ready for SSO** |
| 4 | EBW.ONE/MTIP (P4) | ✅ | ✅ | ✅ | **Ready for edge function** |
| 5 | OpenFundHers (P5) | ✅ | ✅ | ✅ | **Ready for CTAs** |
| 6 | Daily Dashboard (P6) | ✅ | ✅ | ✅ | **Ready for data fetch** |
| 7 | Vanderveldt.Co (P7) | ✅ | ✅ | ✅ | **Ready for links** |

### Secret Values Reference
```
HUB_SYNC_API_KEY:   <set in Lovable Cloud secrets manager>
HUB_SUPABASE_URL:   <set in Lovable Cloud secrets manager>
HUB_ANON_KEY:       <set in Lovable Cloud secrets manager>
```

> ⚠️ **SECURITY NOTE:** Never commit actual secret values to documentation. 
> All secrets must be configured via Lovable Cloud → Secrets Manager.

---

## PHASE 3: Edge Function Creation 🔄 NOW ACTIVE

### Priority Order:
1. **P1 Lite Assessment** - Core user entry point
2. **P4 EBW.ONE (MTIP)** - Captures MTIP before Lite
3. **P2 Full Assessment** - Certification upgrade
4. **P3 Community** - SSO integration
5. **P6 Daily Dashboard** - Data display
6. **P5 & P7 Feeders** - Marketing CTAs

---

### Project 1 - Lite Assessment 🎯 START HERE

#### Action Items:
- [ ] Create `sync-to-hub` edge function in P1
- [ ] On assessment completion, call Hub with `action: upsert_profile`
- [ ] On badge award, call Hub with `action: activate_badge`

#### Edge Function Template:
```typescript
// supabase/functions/sync-to-hub/index.ts
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    
    const response = await fetch(
      `${Deno.env.get('HUB_SUPABASE_URL')}/functions/v1/sync-profile`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('HUB_ANON_KEY')}`,
          'Content-Type': 'application/json',
          'x-sync-api-key': Deno.env.get('HUB_SYNC_API_KEY')!
        },
        body: JSON.stringify(payload)
      }
    );
    
    const data = await response.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
```

#### Payloads to send:

**On signup/profile creation:**
```json
{
  "action": "upsert_profile",
  "email": "user@example.com",
  "full_name": "User Name",
  "user_type": "entrepreneur_first_time",
  "belt_color": "white",
  "source": "lite_assessment"
}
```

**On badge activation (Lite Assessment complete):**
```json
{
  "action": "activate_badge",
  "email": "user@example.com"
}
```

#### Testing:
- [ ] Complete a test Lite Assessment
- [ ] Verify user appears in Hub's `network_profiles` table
- [ ] Verify 25 credits awarded in Hub wallet
- [ ] Verify user can see their badge in Hub dashboard

---

### Project 4 - EBW.ONE (MTIP)

#### Action Items:
- [ ] Create edge function to capture MTIP responses
- [ ] Call Hub with `action: store_mtip`
- [ ] Redirect users to Lite Assessment with referral code preserved

#### Payload:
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

#### Testing:
- [ ] Complete MTIP on EBW.ONE
- [ ] Verify MTIP data stored in Hub
- [ ] Verify redirect to Lite Assessment works
- [ ] Verify referral code is preserved in redirect

---

### Project 2 - Full Assessment

#### Action Items:
- [ ] Create `sync-to-hub` edge function in P2
- [ ] On assessment completion, call Hub with `action: certify_profile`

#### Payload:
```json
{
  "action": "certify_profile",
  "email": "user@example.com",
  "belt_color": "green",
  "assessment_score": 85
}
```

#### Testing:
- [ ] Complete a test Full Assessment
- [ ] Verify `certification_status = 'certified'` in Hub
- [ ] Verify 50 credits awarded in Hub wallet
- [ ] Verify badge shows "Certified" status

---

### Project 3 - Community (SSO)

#### Action Items:
- [ ] Create login page that calls Hub's `sso-validate` endpoint
- [ ] On successful login, store session token locally
- [ ] Create session verification on protected routes
- [ ] Implement logout that clears local session

#### SSO Call:
```typescript
const response = await fetch(
  `${Deno.env.get('HUB_SUPABASE_URL')}/functions/v1/sso-validate`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('HUB_ANON_KEY')}`,
      'Content-Type': 'application/json',
      'x-sync-api-key': Deno.env.get('HUB_SYNC_API_KEY')!
    },
    body: JSON.stringify({ email, password })
  }
);
```

#### Testing:
- [ ] Log in to Community using Hub credentials
- [ ] Verify session persists across page refreshes
- [ ] Verify protected routes require authentication
- [ ] Verify logout clears session

---

### Project 6 - Daily Dashboard

#### Action Items:
- [ ] Create `fetch-hub-profile` function to pull data from Hub
- [ ] Call Hub with `action: get_profile` using user's email
- [ ] Display user's badge, credits, and referral stats

#### Payload:
```json
{
  "action": "get_profile",
  "email": "user@example.com"
}
```

#### Response includes:
- Profile data (badge, belt, user_type)
- MTIP data (what/who/how + persona)
- Wallet balance
- Referral count
- Unclaimed transactions

#### Testing:
- [ ] Dashboard displays correct BANXX credits
- [ ] Dashboard displays correct badge/belt
- [ ] Profile Builder generates content using assessment data

---

### Project 5 & 7 - Feeders

#### Project 5 - OpenFundHers:
- [ ] Add "Join ONE Network" CTA buttons
- [ ] CTAs link to EBW.ONE or directly to Lite Assessment
- [ ] Track `source=openfundhers` in referral clicks

#### Project 7 - Vanderveldt.Co:
- [ ] Add BANXX marketing content
- [ ] Link to BANXX wallet/dashboard
- [ ] Track `source=vanderveldt` in referral clicks

---

## PHASE 4: Integration Testing

### Per-Project Tests

| Project | Test | Status |
|---------|------|--------|
| P1 Lite | Complete assessment → profile created in Hub | ⬜ |
| P1 Lite | Badge activated → 25 credits awarded | ⬜ |
| P2 Full | Complete assessment → certification in Hub | ⬜ |
| P2 Full | Certification → 50 credits awarded | ⬜ |
| P3 Community | SSO login with Hub credentials | ⬜ |
| P4 MTIP | Complete MTIP → data stored in Hub | ⬜ |
| P4 MTIP | Redirect to P1 with referral preserved | ⬜ |
| P5 OpenFundHers | CTA click → source tracked | ⬜ |
| P6 Dashboard | Fetch profile → data displayed correctly | ⬜ |
| P7 Vanderveldt | Link click → source tracked | ⬜ |

---

## PHASE 5: Full Journey Testing

### Test Scenario 1: Cold Traffic (No Invite Code)

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | User arrives at EBW.ONE | MTIP page loads | ⬜ |
| 2 | Completes MTIP | MTIP data stored in Hub | ⬜ |
| 3 | Redirected to Lite Assessment | P1 loads correctly | ⬜ |
| 4 | Completes Lite Assessment | Profile + badge in Hub | ⬜ |
| 5 | Views wallet | 75 credits (50 signup + 25 lite) | ⬜ |
| 6 | Gets referral code | Code displayed in wallet | ⬜ |

### Test Scenario 2: Warm Traffic (With Invite Code)

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | User clicks Ambassador referral link | P1 loads with `ref=` param | ⬜ |
| 2 | Completes Lite Assessment | Profile created in Hub | ⬜ |
| 3 | Views wallet | 75 credits | ⬜ |
| 4 | Ambassador wallet | +10 referral credits | ⬜ |
| 5 | Leaderboard | New user appears | ⬜ |

### Test Scenario 3: Full Journey

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | User completes Lite → Full | Both assessments complete | ⬜ |
| 2 | Views wallet | 125 credits (50+25+50) | ⬜ |
| 3 | Profile status | "Certified" with colored badge | ⬜ |
| 4 | Daily Dashboard access | Dashboard loads with data | ⬜ |
| 5 | AI Profile Builder | Generates content from assessment | ⬜ |
| 6 | Shares referral code | Code works for new signups | ⬜ |
| 7 | Referral converts | Credits appear in wallet | ⬜ |

---

## PHASE 6: Ambassador Launch

### Pre-Launch Checklist
- [ ] All 7 projects connected and tested
- [ ] 10+ internal test runs completed successfully
- [ ] Ambassador onboarding documentation ready
- [ ] Support process defined for issues
- [ ] Email domain finalized (ebwnetworks.com)

### Launch Sequence

#### Wave 1: Founders 50
- [ ] Send invites to Founders 50 with exclusive referral codes
- [ ] Ambassadors complete their own assessments
- [ ] Ambassadors begin sharing to their networks
- [ ] Monitor Leaderboard for activity

#### Wave 2: Ingrid's Database (28,000)
- [ ] Email campaign prepared with referral tracking
- [ ] Landing page ready for traffic
- [ ] Support team ready for questions
- [ ] Monitor conversion rates

---

## Quick Reference: API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /functions/v1/sync-profile` | Sync profiles, badges, credits |
| `POST /functions/v1/sso-validate` | Cross-project authentication |
| `POST /functions/v1/lite-assessment-api` | Lite assessment submissions |
| `GET /functions/v1/leaderboard` | Fetch rankings |
| `GET /functions/v1/track-referral-click?ref=CODE` | Track referral clicks |

---

## Quick Reference: Hub Actions

| Action | Purpose | Credits Awarded |
|--------|---------|-----------------|
| `upsert_profile` | Create/update profile | 0 |
| `activate_badge` | Lite assessment complete | +25 |
| `certify_profile` | Full assessment complete | +50 |
| `store_mtip` | Store MTIP responses | 0 |
| `get_profile` | Fetch user data | 0 |
| `get_stats` | Fetch network stats | 0 |

---

## Quick Reference: Credit Awards

| Action | Credits |
|--------|---------|
| Account creation (BANXX signup) | 50 |
| Lite Assessment completion | 25 |
| Full Assessment completion | 50 |
| Referral converts to signup | 10 |

---

## Quick Reference: User Status Progression

| Status | Meaning |
|--------|---------|
| **Authenticated** | Email confirmed (current default) |
| **White Badge** | Authenticated + created ONE Signal but NOT turned on |
| **Activated/Orange Badge** | Authenticated + badge created + turned on |
| **Certified** | Badge holder + completed Full Assessment |
| **Verified** | Badge holder + financials submitted (future) |

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER JOURNEY                            │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ P7 Vanderveldt│   │ P5 OpenFundHers│  │ P4 EBW.ONE    │
│ (Marketing)   │   │ (Marketing)   │   │ (MTIP Entry)  │
│ source=vandt  │   │ source=ofh    │   │ store_mtip    │
└───────┬───────┘   └───────┬───────┘   └───────┬───────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            ▼
                    ┌───────────────┐
                    │ P1 Lite       │
                    │ Assessment    │
                    │ activate_badge│
                    │ +25 credits   │
                    └───────┬───────┘
                            │
                            ▼
                    ┌───────────────┐
                    │ P2 Full       │
                    │ Assessment    │
                    │ certify_profile│
                    │ +50 credits   │
                    └───────┬───────┘
                            │
        ┌───────────────────┴───────────────────┐
        ▼                                       ▼
┌───────────────┐                       ┌───────────────┐
│    BANXX      │◀──────────────────────│ P3 Community  │
│   DATA HUB    │         SSO           │ (sso-validate)│
│   (P2 Hub)    │──────────────────────▶└───────────────┘
└───────┬───────┘
        │
        ▼
┌───────────────┐
│ P6 Daily      │
│ Dashboard     │
│ (get_profile) │
└───────────────┘
```

---

## Notes / Issues Log

| Date | Issue | Resolution |
|------|-------|------------|
| 12/23/25 | Email sends from onboarding@resend.dev | Need to verify ebw.one domain in Resend |
| 12/24/25 | Twilio not set up for SMS auth | Go live with email first, add Twilio in ~2 weeks |
| 12/24/24 | All 7 projects connected with secrets | ✅ Complete |
| | | |

---

## 🚀 IMMEDIATE NEXT ACTIONS

### Today (Dec 24):
1. ✅ ~~Configure secrets in all 7 projects~~ DONE
2. **Choose first project for edge function** - Recommend P1 (Lite Assessment)
3. **Create `sync-to-hub` edge function in P1**
4. **Test P1 → Hub connection**

### This Week:
5. Create edge functions for P4 (MTIP), P2 (Full Assessment)
6. Implement SSO in P3
7. Create data fetch in P6
8. Add CTAs to P5 and P7

### Before Ambassador Launch:
9. 10+ successful test runs
10. Email domain finalized (ebwnetworks.com)
11. Ambassador documentation ready

---

## P3 URL Update (When P3 Goes Live)

```typescript
// File: src/config/externalUrls.ts in P1
// Current:
export const EXTERNAL_URLS = {
  COMMUNITY_AMBASSADORS: 'https://preview--one-community.lovable.app/ambassadors',
};

// Change to:
export const EXTERNAL_URLS = {
  COMMUNITY_AMBASSADORS: 'https://community.ebw.one/ambassadors',
  HUB: 'https://ggymfztavwgwitnqbkcd.supabase.co',
};
```

---

## Email Setup Notes

- Signed up for $20/mo on Resend (AMEX) - 12.23.25
- Have: ebwworldwide.com and ebwnetworks.com emails
- Test: test@ebwworldwide.com
- Target: iv@ebwnetworks.com for production invites
- Currently shows: onboarding@resend.dev (needs domain verification)
