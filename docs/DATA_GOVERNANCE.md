# EBW Networks Data Governance Policy

**Document Version:** 1.0  
**Last Updated:** January 5, 2026  
**Owner:** EBW Networks  
**Classification:** Internal / Confidential

---

## Executive Summary

This document outlines the data collection, storage, access controls, and security measures for the EBW ONE Network ecosystem. All data is stored in EBW-owned infrastructure and is not shared with third parties except where explicitly noted (e.g., payment processing).

---

## 1. Data Ownership Statement

**EBW Networks owns 100% of all data collected through its platforms.**

- All databases are isolated to EBW's Lovable Cloud (Supabase) instance
- No data is shared with Lovable, development tools, or AI assistants
- Code and intellectual property remain in EBW-controlled repositories
- Assessment algorithms and scoring logic are proprietary trade secrets

---

## 2. Data Collection Inventory

### 2.1 User Identity Data

| Data Point | Table | Purpose | Sensitivity |
|------------|-------|---------|-------------|
| User ID (UUID) | `auth.users` | Authentication | High |
| Email | `profiles` | Communication, Login | High (PII) |
| Full Name | `profiles` | Identification | High (PII) |
| Password (hashed) | `auth.users` | Authentication | Critical |

### 2.2 Profile & Business Data

| Data Point | Table | Purpose | Sensitivity |
|------------|-------|---------|-------------|
| Business Name | `network_profiles` | Networking | Medium |
| Industry | `network_profiles` | Matching | Low |
| Location/Country | `network_profiles` | PPP pricing, Matching | Medium |
| Bio | `network_profiles` | Public profile | Low |
| Expertise/Skills | `network_profiles` | Matching | Low |
| Badge Level | `network_profiles` | Gamification | Low |
| Subscription Status | `network_profiles` | Access control | Medium |

### 2.3 Proprietary Assessment Data (CONFIDENTIAL)

| Data Point | Table | Purpose | Sensitivity |
|------------|-------|---------|-------------|
| Overall Score | `assessment_data` | Business intelligence | **Critical** |
| Vision Score | `assessment_data` | Founder analysis | **Critical** |
| Deal Maker Score | `assessment_data` | Investor matching | **Critical** |
| Coachability Score | `assessment_data` | Mentor matching | **Critical** |
| Funding Readiness | `assessment_data` | Capital access | **Critical** |
| Business Goals | `assessment_data` | Personalization | High |
| Legacy Statement | `assessment_data` | Personalization | High |
| Raw Assessment JSON | `assessment_data` | Full record | **Critical** |

### 2.4 Financial Data

| Data Point | Table | Purpose | Sensitivity |
|------------|-------|---------|-------------|
| BANXX Credits Balance | `wallet_balances` | Economy | Medium |
| Transaction History | `wallet_transactions` | Audit trail | Medium |
| Stripe Customer ID | `network_profiles` | Payments | High |
| Revenue Events | `revenue_events` | Financial reporting | High |
| Commission Rates | `referrals` | Payouts | Medium |

### 2.5 Behavioral & Engagement Data

| Data Point | Table | Purpose | Sensitivity |
|------------|-------|---------|-------------|
| Referral Codes | `referrals` | Growth tracking | Low |
| Referral Clicks | `referral_clicks` | Analytics | Low |
| Connection Requests | `connection_requests` | Networking | Medium |
| Last Active Timestamp | `network_profiles` | Engagement | Low |
| Accountability Preferences | `accountability_preferences` | Personalization | Low |

---

## 3. Data Storage Architecture

### 3.1 Primary Database

| Component | Details |
|-----------|---------|
| **Platform** | Lovable Cloud (Supabase PostgreSQL) |
| **Location** | AWS US region (Supabase managed) |
| **Project ID** | `ggymfztavwgwitnqbkcd` |
| **Encryption at Rest** | AES-256 (Supabase default) |
| **Encryption in Transit** | TLS 1.3 |
| **Backup Frequency** | Daily automated backups |
| **Backup Retention** | 7 days (Supabase managed) |

### 3.2 File Storage

| Bucket | Contents | Public Access |
|--------|----------|---------------|
| `assessment-documents` | PDF reports, uploads | **Private** |
| `badges` | Badge images | Public |
| `profile-images` | Expert headshots | Public |

### 3.3 Third-Party Integrations

| Service | Data Shared | Purpose | Data Returned |
|---------|-------------|---------|---------------|
| **Stripe** | Email, Payment method | Payment processing | Transaction IDs, Status |
| **Resend** | Email addresses | Email delivery | Delivery status |
| **IP Geolocation (ipapi.co)** | IP address | PPP pricing detection | Country code only |

**Note:** No assessment scores, business intelligence, or proprietary data is ever shared with third parties.

---

## 4. Access Control Matrix

### 4.1 Role Definitions

| Role | Description | Population |
|------|-------------|------------|
| `hub_admin` | Full platform access, all data visibility | EBW Staff only |
| `org_admin` | Organization-level access | Partner organizations |
| `org_member` | Basic authenticated access | Team members |
| `authenticated` | Standard user access | All registered users |
| `anon` | Unauthenticated | Public visitors |

### 4.2 Table-Level Access (RLS Policies)

| Table | hub_admin | org_admin | User (own data) | Public |
|-------|-----------|-----------|-----------------|--------|
| `profiles` | SELECT | - | SELECT, UPDATE, INSERT | ❌ |
| `network_profiles` | SELECT | - | SELECT, UPDATE, INSERT | ❌ |
| `assessment_data` | SELECT | - | SELECT only | ❌ |
| `assessment_responses` | SELECT | SELECT (own org) | SELECT, INSERT | ❌ |
| `wallet_balances` | SELECT | - | SELECT only | ❌ |
| `wallet_transactions` | SELECT | - | SELECT, INSERT | ❌ |
| `referrals` | SELECT | - | SELECT only | ❌ |
| `experts` | ALL | - | CRUD (own profile) | SELECT (available only) |
| `connection_requests` | SELECT, UPDATE | - | SELECT, INSERT, UPDATE | ❌ |
| `ecosystem_config` | ALL | - | ❌ | ❌ |
| `revenue_events` | SELECT, INSERT | - | ❌ | ❌ |
| `daily_metrics` | ALL | - | ❌ | ❌ |
| `user_roles` | ALL | - | SELECT only | ❌ |

### 4.3 Critical Access Restrictions

1. **Assessment Data**: Users can only SELECT their own records. No INSERT, UPDATE, or DELETE allowed from client.
2. **Wallet Balances**: Users cannot modify their own balance - all changes via server-side functions.
3. **Revenue Events**: Only hub_admin can view financial data.
4. **Ecosystem Config**: Only hub_admin can modify platform settings.
5. **User Roles**: Stored in separate table (not in profiles) to prevent privilege escalation.

---

## 5. Security Controls

### 5.1 Authentication

- **Method**: Supabase Auth (email/password)
- **Session Management**: JWT tokens with refresh
- **Auto-confirm**: Enabled for development (disable for production)
- **MFA**: Not currently enabled (recommended for hub_admin)

### 5.2 Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Restrict data access based on `auth.uid()`
- Use `SECURITY DEFINER` functions to prevent recursive policy checks
- Separate admin checks via `has_role()` function

### 5.3 Data Masking

- **Email masking**: `mask_email()` function hides full email in referral records
- **Anonymous aliases**: Network profiles can use anonymous display names
- **Privacy settings**: `profile_privacy` table controls field-level visibility

### 5.4 Audit Logging

| Action | Logged In |
|--------|-----------|
| Config changes | `config_audit_log` |
| Financial transactions | `wallet_transactions` |
| Revenue events | `revenue_events` |
| Connection requests | `connection_requests` with timestamps |

---

## 6. Data Retention & Deletion

### 6.1 Retention Periods

| Data Category | Retention | Justification |
|---------------|-----------|---------------|
| User accounts | Indefinite | Active membership |
| Assessment data | Indefinite | Core business value |
| Transaction history | 7 years | Financial compliance |
| Referral clicks | 2 years | Analytics |
| Session logs | 90 days | Security |

### 6.2 Right to Deletion

Users may request account deletion which will:
- Remove profile data from `profiles` and `network_profiles`
- Anonymize referral records (keep for commission tracking)
- Retain financial records as required by law
- Delete assessment data upon explicit request

---

## 7. Compliance Considerations

### 7.1 GDPR (if applicable)

- ✅ Data minimization practiced
- ✅ Purpose limitation documented
- ✅ Access controls implemented
- ⚠️ Data export functionality: **To be implemented**
- ⚠️ Automated deletion workflow: **To be implemented**

### 7.2 CCPA (if applicable)

- ✅ Data inventory documented
- ✅ No sale of personal information
- ⚠️ Opt-out mechanisms: **To be implemented**

---

## 8. Incident Response

### 8.1 Data Breach Protocol

1. **Identification**: Monitor Supabase logs for unauthorized access
2. **Containment**: Rotate API keys immediately
3. **Assessment**: Determine scope of exposed data
4. **Notification**: Notify affected users within 72 hours
5. **Remediation**: Patch vulnerability, update RLS policies

### 8.2 Key Contacts

| Role | Responsibility |
|------|----------------|
| Hub Admin | First responder, access revocation |
| Legal | Compliance, notification requirements |
| Technical | Root cause analysis, patching |

---

## 9. API & Edge Function Security

### 9.1 Secrets Management

All sensitive credentials stored as Supabase secrets (not in code):
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `SYNC_API_KEY` (hub-to-satellite communication)
- `SUPABASE_SERVICE_ROLE_KEY`

### 9.2 Edge Function Security

- All Edge Functions require authentication headers
- Service role key used only server-side
- Publishable key safe for client exposure
- CORS headers properly configured

---

## 10. Recommendations

### Immediate Actions
1. ✅ RLS policies in place on all tables
2. ✅ Sensitive data isolated from public access
3. ✅ Admin roles separated from profile data

### Recommended Improvements
1. ⬜ Enable MFA for hub_admin accounts
2. ⬜ Implement data export endpoint for GDPR compliance
3. ⬜ Add rate limiting on authentication endpoints
4. ⬜ Create automated security scan schedule
5. ⬜ Document data processing agreements with Stripe/Resend

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-05 | EBW Networks | Initial document |

---

**This document is confidential and intended for internal use only.**

© 2026 EBW Networks. All rights reserved.
