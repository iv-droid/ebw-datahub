# Expert Portfolio Architecture

## Overview

EBW.ONE operates as an **Enterprise Workspace** where each expert becomes a portfolio member with their own projects. This creates a federated affiliate network with centralized revenue tracking.

---

## The Upgrade Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        EXPERT JOURNEY                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. ASSESSMENT          2. PROFILE PAGE         3. FULL WEBSITE     │
│  ────────────          ───────────────         ──────────────       │
│                                                                      │
│  ┌──────────┐          ┌──────────────┐        ┌──────────────┐     │
│  │ Complete │    →     │ Profile      │   →    │ Full Lovable │     │
│  │ Badge    │          │ Builder      │        │ Project      │     │
│  │ Assess   │          │ Template     │        │ (Own Site)   │     │
│  └──────────┘          └──────────────┘        └──────────────┘     │
│                                                                      │
│  Badge Level            Sell Time/Sessions     Products, Blog,      │
│  Assigned               Link to Website        Full Commerce        │
│                         Basic Offers           Advanced Features    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Workspace Structure

```
EBW.ONE Enterprise Workspace
│
├── Hub (Central Intelligence)
│   ├── experts table (canonical profiles)
│   ├── wallet_balances (BANXX credits)
│   ├── revenue_events (all transactions)
│   └── Stripe Connect (master account)
│
├── Profile Builder (Satellite #1)
│   ├── Template editor
│   ├── Offer card builder
│   └── Stripe onboarding flow
│
├── ONE Board Marketplace (Satellite #2)
│   ├── Expert discovery
│   ├── Session booking
│   └── Checkout (80/20 split)
│
└── Expert Portfolio Projects
    ├── Expert A: "SarahConsulting.com"
    ├── Expert B: "TechCoachMary.com"
    └── Expert C: "GrowthAdvisors.io"
```

---

## Profile Page → Full Website Upgrade

### Trigger Points

Expert sees "Upgrade to Full Website" when:
- They've completed assessment (have badge)
- They have active Stripe Connect account
- Their profile page is published

### What Gets Created

When an expert upgrades, a new Lovable project is provisioned with:

#### 1. Pre-Configured Secrets
```
HUB_SUPABASE_URL     → Hub's Supabase URL
HUB_SYNC_API_KEY     → 40-char sync key
HUB_ANON_KEY         → Hub's anon JWT
STRIPE_SECRET_KEY    → Shared Stripe (for Connect)
EXPERT_USER_ID       → Expert's Hub user_id
```

#### 2. Universal Satellite Kit
```
supabase/functions/
├── sync-to-hub/        → Push profile updates
├── check-hub-credits/  → Verify BANXX balance
└── fetch-hub-profile/  → Pull expert data
```

#### 3. Pre-Populated Components
```typescript
// Badge display (auto-pulls from Hub)
<ExpertBadge userId={EXPERT_USER_ID} />

// Trust banner
<EBWPromiseBadge />

// Checkout with Connect
<StripeConnectCheckout 
  expertId={EXPERT_USER_ID}
  splitPercent={80}
/>
```

#### 4. Starter Template
- Homepage with badge
- About/Bio section (from profile)
- Services/Offers page
- Contact with booking
- Blog capability
- Product listings (optional)

---

## Revenue Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CUSTOMER PURCHASE                            │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STRIPE CHECKOUT (Expert's Site)                   │
│                                                                      │
│  Total: $100                                                         │
│  ├── Stripe Fees: ~$3.20                                            │
│  ├── Net Amount: $96.80                                             │
│  │   ├── Expert (80%): $77.44 → Expert's Connected Account          │
│  │   └── EBW (20%): $19.36 → Application Fee                        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      HUB: revenue_events                             │
│                                                                      │
│  {                                                                   │
│    source_project: "expert-a-site",                                 │
│    expert_id: "uuid",                                               │
│    gross_amount: 10000,                                             │
│    platform_fee: 1936,                                              │
│    expert_payout: 7744                                              │
│  }                                                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Badge Trust Layer

Every expert site displays their verified badge:

```
┌────────────────────────────────────────┐
│  ╔═══════════════════════════════════╗ │
│  ║  🏆 ONE Network Verified Expert   ║ │
│  ║  ───────────────────────────────  ║ │
│  ║  Badge: YELLOW (Level 3)          ║ │
│  ║  Revenue: $100K - $500K           ║ │
│  ║  Assessment Score: 78/100         ║ │
│  ║                                   ║ │
│  ║  Backed by EBW.ONE Promise        ║ │
│  ╚═══════════════════════════════════╝ │
│                                        │
│  [View Our Promise] [Report an Issue]  │
└────────────────────────────────────────┘
```

This badge:
- Links to EBW.ONE Promise page
- Updates automatically from Hub
- Cannot be faked (fetched via API)
- Provides buyer confidence

---

## Data Sync Architecture

### Push (Expert Site → Hub)
```typescript
// When expert updates their site
await supabase.functions.invoke('sync-to-hub', {
  body: {
    action: 'upsert_expert',
    user_id: EXPERT_USER_ID,
    data: {
      website_url: 'https://sarahconsulting.com',
      hourly_rate: 500,
      expertise: ['marketing', 'branding'],
      is_available: true
    }
  }
});
```

### Pull (Expert Site ← Hub)
```typescript
// Fetch latest badge/profile for display
const { data } = await supabase.functions.invoke('fetch-hub-profile', {
  body: { user_id: EXPERT_USER_ID }
});

// data.badge_level, data.assessment_score, etc.
```

---

## Value Exchange

### Expert Gets:
- ✓ Professional website (Lovable-powered)
- ✓ Badge credibility displayed
- ✓ Payment infrastructure (Stripe Connect)
- ✓ Buyer matching from ONE Board
- ✓ EBW Promise backing

### EBW Gets:
- ✓ 20% of all revenue
- ✓ Network data & analytics
- ✓ Ecosystem lock-in
- ✓ Cross-sell opportunities

### Buyer Gets:
- ✓ Badge-verified quality
- ✓ EBW Promise guarantee
- ✓ Replacement/refund protection
- ✓ Transparent risk signals

---

## Implementation Phases

### Phase 1: Profile Builder (Current)
- Template-based profile pages
- Stripe Connect onboarding
- Basic offer cards
- Hub sync

### Phase 2: Full Site Templates
- Pre-built Lovable templates
- One-click project creation
- Auto-configured satellites
- Custom domain setup

### Phase 3: Enterprise Automation
- Self-service project provisioning
- Automated secret injection
- Template marketplace
- White-label options

---

## Technical Requirements

### For Phase 2 (Full Site Templates)

1. **Project Template Repository**
   - GitHub repo with starter code
   - Pre-configured satellite kit
   - Badge components
   - Checkout components

2. **Provisioning API**
   - Create project in workspace
   - Inject secrets
   - Connect custom domain
   - Initialize with expert data

3. **Admin Dashboard**
   - View all expert projects
   - Revenue by project
   - Badge status monitoring
   - Support escalation

---

## Notes

- This architecture positions EBW.ONE as the "Shopify for experts"
- The badge system creates a trust moat competitors can't replicate
- Revenue tracking is automatic via Stripe Connect
- Experts are incentivized to stay in ecosystem (better discovery, trust signals)
