# BANXX Network Platform Overview

## What This Project Does

**BANXX Network** is an entrepreneur assessment, credentialing, and engagement platform that:

1. **Assesses & Classifies Entrepreneurs** - Through Lite and Full assessments, it evaluates founders on business experience, revenue levels, and prior exits to assign a **badge level** (Emerging → Trailblazer) and **belt color** (White → Black) representing their entrepreneurial journey stage.

2. **Creates Verified Network Profiles** - Each member gets a credentialed profile with privacy controls, displaying their badge, expertise, industry focus, and what they're looking for/can offer.

3. **Tracks Engagement via Credits** - A wallet system awards credits for:
   - Account creation (50 credits)
   - Completing Lite Assessment (+25)
   - Completing Full Assessment (+50)
   - Referrals (+10 per converted signup)

4. **Facilitates Network Growth** - Referral tracking, leaderboards, and connection request systems encourage organic network expansion.

5. **Syncs Data Across Ecosystem** - The `sync-profile` API allows external applications to push/pull profile data, badge levels, and certification status.

---

## Who It's For

| User Type | Description |
|-----------|-------------|
| **First-Time Entrepreneurs** | Building their first venture, need mentorship and connections |
| **Serial Entrepreneurs** | Multiple ventures, proven track record |
| **Proven Entrepreneurs** | Successful exits, high-revenue experience |
| **Executive-Turned-Founders** | Corporate leaders transitioning to entrepreneurship |
| **Investors** | Looking to connect with vetted founders |
| **Mentors & Advisors** | Offering expertise to the network |
| **Service Providers** | Supporting entrepreneurs with professional services |
| **Government & Corporate Leaders** | Engaging with innovation ecosystems |

---

## How It Connects to the Data Hub

```
┌─────────────────────────────────────────────────────────────┐
│                     CENTRAL DATA HUB                        │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │
        ┌─────────────────────┴─────────────────────┐
        │           BANXX NETWORK FEEDS:            │
        │                                           │
        │  • User profiles (name, location, industry)│
        │  • Badge/belt credentials                 │
        │  • Assessment scores & dimensions         │
        │  • Network user type classification       │
        │  • Certification status                   │
        │  • Wallet/credit activity                 │
        │  • Referral relationships                 │
        │  • Connection graph data                  │
        └───────────────────────────────────────────┘
```

**Key Integration Points:**
- **`sync-profile` API** - Upserts profiles, certifies users, activates badges from external systems
- **`lite-assessment-api`** - Accepts assessment completions from other platforms
- **Referral tracking** - Links users across ecosystem via referral codes
- **Wallet transactions** - Records cross-platform credit awards

---

## One-Liner for AI Training

> **BANXX Network** is the credentialing and engagement layer of the ecosystem—it assesses entrepreneurs, assigns verified badges based on experience level, tracks engagement through credits, and syncs member data to the central hub so other projects can personalize experiences based on a user's entrepreneurial profile.

---

## Data Schema Summary

### Key Tables
- `profiles` - Basic user info (name, email, referred_by)
- `network_profiles` - Badge level, belt color, user type, expertise, industries
- `wallet_balances` - Credits, lifetime earnings
- `wallet_transactions` - Credit history and claims
- `referrals` - Referral relationships and conversion status

### Key APIs
- `POST /sync-profile` - Upsert profile data from external systems
- `POST /lite-assessment-api` - Submit assessment results
- `GET /leaderboard` - Fetch top members by credits
- `GET /public-network-stats` - Aggregate network statistics
