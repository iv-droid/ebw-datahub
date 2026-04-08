# Stripe Connect Setup for ONE Board

> **Purpose**: Automated 80/20 payouts for expert sessions
> **Model**: Destination Charges with Application Fee
> **Split**: 80% to Expert (after Stripe fees), 20% to EBW (Hub)

---

## How It Works

```
Customer pays $100 for session
    ↓
Stripe takes ~$3.20 (2.9% + $0.30)
    ↓
Net: $96.80
    ↓
80% → Expert's Connected Account: $77.44
20% → EBW Platform Fee: $19.36
```

---

## Hub Setup (Already Done ✅)

1. **Database**: `experts.stripe_connect_account_id` column added
2. **sync-profile**: Accepts `stripe_connect_account_id` field
3. **fetch-expert-profile**: Returns `stripe_connect_account_id`

---

## ONE Board Setup (Your Tasks)

### Step 1: Enable Stripe Connect in Hub's Dashboard

Go to: [Stripe Connect Dashboard](https://dashboard.stripe.com/connect/accounts/overview)

1. Click "Get started with Connect"
2. Choose **"Standard"** accounts (experts manage their own Stripe)
3. Set platform profile and branding

### Step 2: Create Expert Onboarding Flow

When an expert wants to receive payouts, create an Account Link:

```typescript
// ONE Board Edge Function: create-connect-account

import Stripe from "https://esm.sh/stripe@18.5.0";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2025-08-27.basil",
});

// Create connected account for expert
const account = await stripe.accounts.create({
  type: "standard",
  email: expertEmail,
  metadata: {
    expert_email: expertEmail,
    hub_user_id: expertUserId,
  },
});

// Create onboarding link
const accountLink = await stripe.accountLinks.create({
  account: account.id,
  refresh_url: `${origin}/expert/onboarding/refresh`,
  return_url: `${origin}/expert/onboarding/complete?account=${account.id}`,
  type: "account_onboarding",
});

// Return URL for expert to complete Stripe onboarding
return { url: accountLink.url, account_id: account.id };
```

### Step 3: Save Connect Account ID to Hub

After expert completes onboarding, sync to Hub:

```typescript
// POST to Hub's sync-profile
await fetch(`${HUB_URL}/functions/v1/sync-profile`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-sync-key': HUB_SYNC_API_KEY,
  },
  body: JSON.stringify({
    action: 'upsert_expert',
    email: expertEmail,
    name: expertName,
    stripe_connect_account_id: account.id,  // e.g., "acct_xxx"
  }),
});
```

### Step 4: Create Session Checkout with 80/20 Split

```typescript
// ONE Board Edge Function: create-session-checkout

import Stripe from "https://esm.sh/stripe@18.5.0";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2025-08-27.basil",
});

// Fetch expert from Hub to get their Connect account ID
const expertResponse = await fetch(
  `${HUB_URL}/functions/v1/fetch-expert-profile?email=${expertEmail}`,
  {
    headers: { 'x-sync-key': HUB_SYNC_API_KEY },
  }
);
const { expert } = await expertResponse.json();

if (!expert?.stripe_connect_account_id) {
  throw new Error("Expert has not completed Stripe onboarding");
}

// Create checkout session with destination charge
const session = await stripe.checkout.sessions.create({
  mode: "payment",
  line_items: [
    {
      price_data: {
        currency: expert.rate_currency?.toLowerCase() || "usd",
        unit_amount: expert.hourly_rate * 100, // Convert to cents
        product_data: {
          name: `15-min Session with ${expert.name}`,
          description: expert.title || "Expert Session",
        },
      },
      quantity: 1,
    },
  ],
  // 🔑 THE KEY PART: Destination charge with application fee
  payment_intent_data: {
    // 20% goes to EBW as application fee
    application_fee_amount: Math.round(expert.hourly_rate * 100 * 0.20),
    // 80% goes to expert's connected account
    transfer_data: {
      destination: expert.stripe_connect_account_id,
    },
  },
  success_url: `${origin}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${origin}/booking/cancelled`,
  metadata: {
    expert_email: expertEmail,
    expert_id: expert.id,
    customer_email: customerEmail,
  },
});

return { url: session.url };
```

---

## Key Fields from Hub

When you fetch an expert, you'll get:

| Field | Description |
|-------|-------------|
| `stripe_connect_account_id` | Expert's Stripe Connected Account (e.g., `acct_xxx`) |
| `hourly_rate` | 15-minute session rate in base currency |
| `rate_currency` | Currency code (default: `USD`) |

---

## Expert Onboarding States

Track expert payout readiness:

| State | `stripe_connect_account_id` | Action |
|-------|----------------------------|--------|
| Not started | `null` | Show "Connect Stripe" button |
| In progress | Has ID but `charges_enabled: false` | Show "Complete Setup" |
| Ready | Has ID and `charges_enabled: true` | Can accept payments |

Check account status:
```typescript
const account = await stripe.accounts.retrieve(stripe_connect_account_id);
const canAcceptPayments = account.charges_enabled && account.payouts_enabled;
```

---

## Testing

1. Use Stripe Test Mode
2. Create test connected accounts: [Test Connect Accounts](https://docs.stripe.com/connect/testing)
3. Use test card: `4242 4242 4242 4242`

---

## Payout Schedule

- **Standard accounts**: Stripe pays experts directly on their own schedule
- EBW receives application fees in the main Stripe account
- No manual payout management needed!

---

## Revenue Tracking

All transactions flow through Hub's Stripe account. The `stripe-webhook` function can track:
- Total session revenue
- Platform fees collected (20%)
- Expert payouts (80%)

---

## Support Contacts

- Hub Team: Manages `experts` table and sync
- ONE Board Team: Implements checkout and onboarding
- Stripe Docs: [Connect Destination Charges](https://docs.stripe.com/connect/destination-charges)
