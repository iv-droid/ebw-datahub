# EBW.ONE Platform Architecture — Full Readout
**Date: March 15, 2026**
**Stack: React + Vite + Tailwind CSS + TypeScript (frontend) / Supabase via Lovable Cloud (backend)**
**Published URL: https://data-moat-guard.lovable.app**

---

## 1. HIGH-LEVEL ARCHITECTURE

### Hub-and-Spoke Model
- **The Hub (ebw.one / data-moat-guard.lovable.app)** is the canonical "Data Moat" — owns all user data, identity, wallets, assessments, and profiles in a Supabase database with 20+ tables and RLS policies.
- **Open Claw** is the external AI orchestration layer (runs on local Mac). It consumes Hub data via hardened Edge Function APIs and performs background tasks: member matching, site generation, overnight finds.
- **Satellites** (e.g., ebwworldwide.com) are marketing shells that link back to Hub routes.

### Authentication & Gating
- **SitePasswordGate** (`src/components/SitePasswordGate.tsx`): Wraps the entire app. Requires an access code (currently `SXSW2026`) verified via the `password-gate` Edge Function. Stores session in `sessionStorage` under `ebw_site_access_v2`.
- **Lead capture form** is shown by default on the gate. Users click "Already have an access code?" to reveal the password input.
- **Exempt routes** (bypass the gate): `/tester-portal`, `/sampledashboard`, `/journey`, `/demo-intake`, `/demo-results`, `/light-assessment`
- **Post-password redirect**: Hardcoded to `/light-assessment` (demo mode).
- **Supabase Auth** (`src/hooks/useAuth.tsx`): Standard email/password auth with `AuthProvider` context. Tracks `user`, `session`, `loading`, `isHubAdmin` (checked via `user_roles` table). Sign-up includes `full_name` and optional `referral_code`.
- **MembershipGate**: Premium content (wallet, earn, blueprint, accountability, network, university, onetv-oneboard, a-bridge, investor-discovery) is gated for paid members (Gold, Rose, Black tiers). Non-members see blurred preview with upgrade overlay.

---

## 2. DEMO / GOLDEN PATH FLOW

This is the primary showcase flow:

1. **Password Gate** → User enters `SXSW2026` → redirected to `/light-assessment`
2. **Light Assessment / Demo Intake** (`/light-assessment` aliased to `/demo-intake`, component: `DemoIntake.tsx`, 376 lines)
   - 5-section form: Identity, Business, Goals, Strengths & Gaps, Vision
   - Includes an "Explore" link bar at top with pills: Lab (external → lab.ebw.one), Wallet, My Badge, Community, ONE Board, ONE TV, ONE You
   - On submit → navigates to `/demo-results` with form data in router state
3. **Demo Results** (`/demo-results`, component: `DemoResults.tsx`, 310 lines)
   - Shows "EBW.ONE Snapshot": founder headline, stage/badge, top strengths, growth areas
   - AI Chief of Staff output: priorities, introductions, best next move
   - Links to generated `/u/:username` public profile
4. **Public Profile** (`/u/:username`, component: `PublicProfile.tsx`, 712 lines)
   - Dynamic, shareable profile rendered from `network_profiles`, `assessment_data`, `business_config`
   - Supports 4 IV-generated template types: consultant | product | creative | professional
   - Renders `generated_site_content` when populated by Open Claw

### Status: ✅ WORKING (demo path is functional end-to-end)

---

## 3. ROUTING — ALL ROUTES

### App wrapper chain:
`GlobalErrorBoundary → QueryClientProvider → TooltipProvider → BrowserRouter → SitePasswordGate → AuthProvider → AgentProvider → CFOOutputProvider → CreditProvider → SurpriseCreditProvider`

### Global floating elements (always rendered inside the wrapper):
- `Toaster` (shadcn) + `Sonner` (toast notifications)
- `UpgradePrompt` (membership upgrade prompt)
- `FloatingMentorIV` (floating AI chat button)
- `FloatingWeeklySpark` (weekly spark overlay)
- `CookieConsent`
- `GlobalBackButton` (back arrow, hidden on `/`, `/auth`, `/reset-password`)

### Route Map:

| Route | Component | Status | Notes |
|---|---|---|---|
| `/` | `Index` → `IndexOptionB` | ✅ Working | Landing page (renders Option B) |
| `/home-option-a` | `IndexOptionA` | ✅ Working | Alt landing page A |
| `/home-option-b` | `IndexOptionB` | ✅ Working | Alt landing page B |
| `/auth` | `Auth` | ✅ Working | Login/signup |
| `/reset-password` | `ResetPassword` | ✅ Working | Password reset |
| `/dashboard` | `Dashboard` → `ConversationalShell` | ⚠️ Partially working | Requires auth. Redirects to `/sampledashboard` if not logged in. ConversationalShell is the conversational Mentor IV chat interface. Depends on `agent-gateway` edge function. |
| `/onboarding` | `Onboarding` | ⚠️ Unknown | Feature-flagged (`onboardingWizard: true`) |
| `/assessment` | `Assessment` (lite) | ✅ Working | Lite assessment |
| `/assessment/lite` | `Assessment` (lite) | ✅ Working | Same as above |
| `/assessment/full` | `Assessment` (full) | ✅ Working | Full assessment |
| `/assessment/prep` | `AssessmentPrep` | ✅ Working | Assessment prep page |
| `/wallet` | `Wallet` | ⚠️ Membership-gated | Requires paid membership |
| `/network` | `NetworkMembers` | ⚠️ Membership-gated | Member directory |
| `/profile` | `Profile` | ✅ Working | User's own profile editor |
| `/u/:username` | `PublicProfile` | ✅ Working | Public shareable profile |
| `/join` | `Join` | ✅ Working | Join/signup flow |
| `/credit-calculator` | `CreditCalculator` | ✅ Working | BANXX credit calculator |
| `/growth-projections` | `GrowthProjections` | ✅ Working | Growth projection charts |
| `/pricing-analytics` | `PricingAnalytics` | ✅ Working | Pricing analytics page |
| `/admin` | `Admin` | ⚠️ Requires hub_admin role | Admin dashboard |
| `/admin/financials` | `AdminFinancials` | ⚠️ Requires hub_admin role | Financial admin |
| `/admin/satellites` | `SatelliteStatus` | ⚠️ Requires hub_admin role | Satellite status |
| `/admin/tester-sessions` | `AdminTesterSessions` | ⚠️ Requires hub_admin role | Tester session viewer |
| `/admin/financial-agent-qa` | `AdminFinancialAgentQA` | ⚠️ Requires hub_admin role | Financial agent QA |
| `/admin/scale-test` | `ScaleTranslationTest` | ⚠️ Requires hub_admin role | Scale translation test |
| `/financial-dashboard` | `FinancialDashboardPage` | ⚠️ Feature-flagged OFF (`financialBuilders: false`) | CFO dashboard |
| `/builder` | `Builder` | ⚠️ Feature-flagged OFF (`buildMode: false`) | Build mode |
| `/university` | `University` | ⚠️ Membership-gated | Learning platform |
| `/university/:collegeId` | `University` | ⚠️ Membership-gated | Specific college |
| `/one-board` | `OneBoard` | ✅ Working | ONE Board page |
| `/earn` | `Earn` | ⚠️ Membership-gated | Earn credits page |
| `/earn-preview` | `EarnPreview` | ✅ Working | Preview of earn page |
| `/gallery` | `Gallery` | ✅ Working | Photo gallery |
| `/gallery/him-for-her-2020` | `GalleryHimForHer2020` | ✅ Working | Event gallery |
| `/gallery/billionaire-weekend-2020` | `GalleryBillionaireWeekend2020` | ✅ Working | Event gallery |
| `/gallery/savannah-mastermind-2025` | `GallerySavannahMastermind2025` | ✅ Working | Event gallery |
| `/gallery/summer-mastermind-2025` | `GallerySummerMastermind2025` | ✅ Working | Event gallery |
| `/booking-success` | `BookingSuccess` | ✅ Working | Post-booking confirmation |
| `/for-you` | `ForYou` | ✅ Working | "ONE You" personalized page |
| `/about` | `About` | ✅ Working | About page |
| `/about-us` | `AboutUs` | ✅ Working | About us page |
| `/solutions/foundhers` | `FoundHers` | ✅ Working | FoundHers program |
| `/solutions/fundhers` | `FundHers` | ✅ Working | FundHers program |
| `/enterprise` | `Enterprise` | ✅ Working | Enterprise page |
| `/pricing` | `Pricing` | ✅ Working | Pricing page |
| `/pricing-legacy` | `PricingLegacy` | ✅ Working | Legacy pricing page |
| `/community` | `Community` | ✅ Working | Community page |
| `/get-started` | `GetStarted` | ✅ Working | Get started flow |
| `/promise` | `Promise` | ✅ Working | Promise page |
| `/events-hidden` | `EventsHidden` | ✅ Working | Hidden events page |
| `/events` | `Community` (aliased) | ✅ Working | Events → Community |
| `/onetv-schedule` | `OneTvSchedule` | ✅ Working | ONE TV schedule |
| `/onetv-oneboard` | `OnetvOneboard` | ⚠️ Membership-gated | ONE TV + ONE Board combined |
| `/ambassadors` | `Ambassadors` | ✅ Working | Ambassador directory |
| `/solutions` | `Solutions` | ✅ Working | Solutions page |
| `/creators` | `Creators` | ✅ Working | Creators page |
| `/investors` | `Investors` | ✅ Working | Investors page |
| `/governments` | `Governments` | ✅ Working | Government solutions |
| `/fortune-2000` | `Fortune2000` | ✅ Working | Fortune 2000 page |
| `/philanthropists` | `Philanthropists` | ✅ Working | Philanthropists page |
| `/community-builders` | `CommunityBuilders` | ✅ Working | Community builders |
| `/networks` | `Networks` | ✅ Working | Networks page |
| `/network-impact` | `NetworkImpact` | ✅ Working | Network impact page |
| `/discover` | `Discover` | ✅ Working | Discover page |
| `/agents` | `Agents` | ✅ Working | Agent showcase |
| `/contracts-capital` | `InvestorDiscovery` | ⚠️ Membership-gated | Investor discovery |
| `/investor-discovery` | `InvestorDiscovery` | ⚠️ Membership-gated | Same as above |
| `/investor-suite` | `InvestorSuitePage` | ✅ Working | Investor suite |
| `/projects-in-development` | `ProjectsInDevelopment` | ✅ Working | Projects showcase |
| `/meet-our-founder` | `MeetOurFounder` | ✅ Working | Founder page |
| `/supply-chain` | `SupplyChain` | ✅ Working | Supply chain page |
| `/journey` | `Journey` | ✅ Working (gate-exempt) | Journey visualization |
| `/a-bridge` | `ABridgeJourneyPage` | ⚠️ Membership-gated | A-Bridge → directs to /university |
| `/customized-plan` | `CustomizedPlan` | ✅ Working | Customized plan page |
| `/sampledashboard` | `SampleDashboard` | ✅ Working (gate-exempt) | Sample dashboard for unauthenticated users |
| `/blueprint` | `Blueprint` | ⚠️ Membership-gated | Blueprint page |
| `/accountability` | `AccountabilityPartner` | ⚠️ Membership-gated | Accountability partner |
| `/privacy` | `PrivacyPolicy` | ✅ Working | Privacy policy |
| `/data-security` | `DataSecurity` | ✅ Working | Data security page |
| `/data-privacy` | `DataPrivacy` | ✅ Working | Data privacy page |
| `/privacy-settings` | `PrivacySettings` | ✅ Working | Privacy settings |
| `/terms` | `Terms` | ✅ Working | Terms of service |
| `/whitepapers` | `Whitepapers` | ✅ Working | Whitepapers page |
| `/mobile-showcase` | `MobileShowcase` | ✅ Working | Mobile showcase |
| `/how-it-works` | `HowItWorks` | ✅ Working | How it works page |
| `/demo-intake` | `DemoIntake` | ✅ Working (gate-exempt) | Demo intake form |
| `/light-assessment` | `DemoIntake` (aliased) | ✅ Working (gate-exempt) | Same as demo-intake |
| `/demo-results` | `DemoResults` | ✅ Working (gate-exempt) | Demo results/snapshot |
| `/assessment-success` | `AssessmentSuccess` | ✅ Working | Post-assessment success |
| `/banxx` | `Banxx` | ✅ Working | BANXX credits page |
| `/weekly-spark` | `WeeklySpark` | ✅ Working | Weekly spark content |
| `/gift-card-success` | `GiftCardSuccess` | ✅ Working | Gift card purchase success |
| `/redeem-gift-card` | `RedeemGiftCard` | ✅ Working | Redeem gift card |
| `/redeem` | `RedeemGiftCard` (aliased) | ✅ Working | Same as above |
| `/sponsor-success` | `SponsorSuccess` | ✅ Working | Sponsor purchase success |
| `/purchase-success` | `PurchaseSuccess` | ✅ Working | General purchase success |
| `/benefits` | `Benefits` | ✅ Working | Benefits page |
| `/tester-portal` | `TesterPortal` | ✅ Working (gate-exempt) | Tester access |
| `/tester-portal/welcome` | `TesterWelcome` | ✅ Working | Tester welcome |
| `/tester-portal/dashboard` | `TesterDashboard` | ✅ Working | Tester dashboard |
| `/tester-portal/tester/:testerId` | `TesterChecklist` | ✅ Working | Tester checklist |
| `/tester-portal/admin` | `TesterAdmin` | ✅ Working | Tester admin |
| `/feedback-analyzer` | `FeedbackAnalyzer` | ✅ Working | Feedback analysis tool |
| `*` | `NotFound` | ✅ Working | 404 page |

---

## 4. FEATURE FLAGS

Located in `src/config/featureFlags.ts`:

| Flag | Value | Effect |
|---|---|---|
| `buildMode` | `false` | Build mode and creator tools hidden |
| `financialBuilders` | `false` | Financial dashboard and CFO agent tools hidden |
| `documentPanel` | `false` | Right panel document viewer hidden |
| `profileHealth` | `true` | Profile health panel visible |
| `onboardingWizard` | `true` | Onboarding wizard enabled |
| `videoTranscription` | `false` | Video transcription upload hidden |
| `overnightFinds` | `false` | Overnight finds/recommendations hidden |
| `orchestratorChat` | `false` | AgentShell orchestrator chat hidden |

---

## 5. TEST MODE

Located in `src/config/testMode.ts`:
- `blurInvitationCodes: true` — Invitation codes are blurred across the site during testing

---

## 6. BACKEND — EDGE FUNCTIONS (84 total)

### Core API / Hub Endpoints (Open Claw integration):
| Function | Purpose | Status |
|---|---|---|
| `password-gate` | Validates site access code | ✅ Working |
| `submit-lite-assessment` | Receives lite assessment submissions | ✅ Working |
| `hub-contacts-pull` | Pull contacts from Hub to Open Claw | ✅ Working |
| `hub-contacts-push` | Push contacts from Open Claw to Hub | ✅ Working |
| `hub-members-pull` | Pull enriched member data for Open Claw | ✅ Working |
| `hub-site-generate` | Receive generated site content from Open Claw | ✅ Working |
| `hub-health` | Health check endpoint | ✅ Working |
| `sso-validate` | SSO validation for external services | ✅ Working |
| `badge-matching` | Ranked matching based on assessment/belt | ✅ Working |
| `site-generation` | Render dynamic profiles | ✅ Working |
| `overnight-finds-writer` | Push autonomous agent results to daily_recommendations | ✅ Working |
| `lite-assessment-api` | API for lite assessment data | ✅ Working |

### AI Agents:
| Function | Purpose | Status |
|---|---|---|
| `agent-gateway` | Unified agent orchestration gateway | ⚠️ Working but complex — routes to orchestrator, finance, model_builder, business_builder, profile agents |
| `mentor-iv-chat` | Mentor IV conversational AI | ⚠️ Working (used by ConversationalShell) |
| `financial-agent` | CFO/financial analysis agent | ⚠️ Feature-flagged OFF |
| `model-builder-agent` | Financial model builder agent | ⚠️ Feature-flagged OFF |
| `business-builder-agent` | Business builder agent | ⚠️ Feature-flagged OFF |
| `julia-sales-chat` | Julia sales chat agent | ✅ Working |
| `assessment-chat` | Assessment chat agent | ✅ Working |

### ElevenLabs Voice Agents:
| Function | Purpose | Status |
|---|---|---|
| `elevenlabs-conversation-token` | Voice conversation token generator | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-mentor-tools` | Mentor IV voice tools | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-claire-tools` | Claire voice tools | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-profile-builder-tools` | Profile builder voice tools | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-translator-tools` | Translator voice tools | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-julia-knowledge` | Julia knowledge base | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-stt` | Speech-to-text | ⚠️ Requires ElevenLabs API key |
| `elevenlabs-tts` | Text-to-speech | ⚠️ Requires ElevenLabs API key |

### Stripe / Payments:
| Function | Purpose | Status |
|---|---|---|
| `create-checkout` | Membership checkout | ✅ Working (requires Stripe key) |
| `create-booking-checkout` | Expert booking checkout | ✅ Working |
| `create-gift-card-checkout` | Gift card purchase | ✅ Working |
| `create-sponsored-membership-checkout` | Sponsored membership | ✅ Working |
| `generate-payment-link` | Dynamic payment links | ✅ Working |
| `stripe-webhook` | Stripe event handler | ✅ Working |
| `stripe-sync` | Stripe data sync | ✅ Working |
| `stripe-connect-onboard` | Expert Stripe Connect | ✅ Working |
| `update-stripe-prices` | Price management | ✅ Working |

### Email / Notifications:
| Function | Purpose | Status |
|---|---|---|
| `send-accountability-emails` | Accountability partner emails | ✅ Working (requires Resend key) |
| `send-ambassador-invitation` | Ambassador invite emails | ✅ Working |
| `send-assessment-confirmation` | Assessment confirmation | ✅ Working |
| `send-gift-card-email` | Gift card delivery | ✅ Working |
| `send-milestone-celebration` | Milestone celebrations | ✅ Working |
| `send-renewal-reminders` | Renewal reminders | ✅ Working |
| `send-sponsored-membership-email` | Sponsored membership emails | ✅ Working |
| `send-tester-access-update` | Tester access notifications | ✅ Working |
| `send-tester-email` | Tester emails | ✅ Working |
| `send-tester-invitations` | Tester invitation emails | ✅ Working |
| `resend-webhook` | Resend webhook handler | ✅ Working |

### Data / Profile Management:
| Function | Purpose | Status |
|---|---|---|
| `submit-assessment` | Full assessment submission | ✅ Working |
| `fetch-user-assessment` | Fetch user assessment data | ✅ Working |
| `fetch-expert-profile` | Fetch expert profile | ✅ Working |
| `get-assessments` | Get all assessments | ✅ Working |
| `sync-profile` | Profile sync | ✅ Working |
| `update-user-profile` | Profile updates | ✅ Working |
| `upload-profile-image` | Profile image upload | ✅ Working |
| `generate-expertise` | AI expertise generation | ✅ Working |
| `leaderboard` | Leaderboard data | ✅ Working |
| `public-network-stats` | Public network statistics | ✅ Working |
| `export-user-data` | GDPR data export | ✅ Working |
| `bulk-create-users` | Bulk user creation (admin) | ✅ Working |

### Credits / Wallet:
| Function | Purpose | Status |
|---|---|---|
| `check-credits` | Check credit balance | ✅ Working |
| `spend-credits` | Spend credits | ✅ Working |
| `award-engagement-credit` | Award engagement credits | ✅ Working |
| `redeem-gift-card` | Redeem gift card | ✅ Working |
| `register-gift-card` | Register gift card | ✅ Working |

### External Integrations:
| Function | Purpose | Status |
|---|---|---|
| `firecrawl-map` | Firecrawl URL mapping | ⚠️ Requires Firecrawl API key |
| `firecrawl-scrape` | Firecrawl scraping | ⚠️ Requires Firecrawl API key |
| `firecrawl-search` | Firecrawl search | ⚠️ Requires Firecrawl API key |
| `apollo-enrich` | Apollo contact enrichment | ⚠️ Requires Apollo API key |
| `perplexity-market-intelligence` | Market intelligence | ⚠️ Requires Perplexity API key |
| `investor-discovery` | Investor discovery agent | ⚠️ Membership-gated |
| `investor-batch-crawl` | Batch investor crawling | ⚠️ Requires API keys |
| `analyze-documents` | Document analysis | ✅ Working |
| `analyze-feedback` | Feedback analysis | ✅ Working |
| `get-mapbox-token` | Mapbox token for maps | ⚠️ Requires Mapbox key |
| `wistia-upload` | Wistia video upload | ⚠️ Requires Wistia key |
| `wistia-videos` | Wistia video listing | ⚠️ Requires Wistia key |
| `transcribe-video` | Video transcription | ⚠️ Feature-flagged OFF |
| `speech-to-text` | Speech transcription | ✅ Working |
| `text-to-speech` | Text-to-speech | ✅ Working |

### Miscellaneous:
| Function | Purpose | Status |
|---|---|---|
| `track-referral-click` | Referral click tracking | ✅ Working |
| `receive-stage-lead` | Stage lead intake | ✅ Working |
| `security-contact` | Security contact form | ✅ Working |
| `process-no-shows` | No-show processing | ✅ Working |
| `daily-show-request-digest` | Daily show request digest | ✅ Working |
| `notify-show-request-status` | Show request notifications | ✅ Working |
| `test-sync-payload` | Test sync endpoint | ✅ Working |
| `affiliate-api` | Affiliate API | ✅ Working |

---

## 7. DATABASE TABLES (Key Tables)

| Table | Purpose | RLS |
|---|---|---|
| `access_requests` | Lead capture from password gate | Yes |
| `accountability_messages` | Accountability partner messages | Yes |
| `accountability_preferences` | User accountability settings | Yes |
| `affiliate_api_events` | Affiliate tracking events | Yes |
| `affiliate_api_keys` | Affiliate API keys | Yes |
| `agent_conversations` | AI agent chat history | Yes |
| `agent_routing_log` | Agent-to-agent routing log | Yes |
| `agent_sessions` | AI agent sessions | Yes |
| `analysis_artifacts` | Analysis artifacts from agents | Yes |
| `assessment_data` | User assessment results (scores, strengths, gaps) | Yes |
| `assessment_responses` | Assessment form responses | Yes |
| `assessments` | Assessment templates | Yes |
| `business_config` | Business configuration per user | Yes |
| `checkin_schedules` | Accountability check-in schedules | Yes |
| `community_voices` | Community voice submissions | Yes |
| `config_audit_log` | Configuration change audit log | Yes |
| `connection_requests` | Member-to-member connection requests | Yes |
| `daily_metrics` | Platform daily metrics | Yes |
| `daily_recommendations` | AI-generated daily recommendations (Open Claw writes here) | Yes |
| `earnings_plans` | User earnings plans | Yes |
| `ebw_facilitation_queue` | EBW facilitation queue | Yes |
| `ecosystem_config` | Platform configuration values | Yes |
| `executive_reports` | Executive reports from CFO agent | Yes |
| `expert_clients` | Expert-client relationships | Yes |
| `expert_packages` | Expert service packages | Yes |
| `expert_reminder_configs` | Expert reminder settings | Yes |
| `experts` | Expert/ambassador profiles | Yes |
| `financial_models` | Financial models and scenarios | Yes |
| `gift_cards` | Gift card records | Yes |
| `hub_contact_sync_log` | Contact sync audit log | Yes |
| `hub_contacts` | Centralized contact database | Yes |
| `network_profiles` | Member network profiles (includes `generated_site_content`) | Yes |
| `user_goals` | User goals | Yes |
| `user_roles` | User role assignments (hub_admin, etc.) | Yes |
| `wallet_*` | Wallet/credits tables | Yes |

---

## 8. ORCHESTRATION LAYER

### OrchestratorContext (`src/components/orchestrator/OrchestratorContext.tsx`, 474 lines)
- Global context for the Orchestrator Shell
- Manages chat state, artifacts, ONE Signal interactions
- **IV** is the internal orchestration agent — the single conversational interface
- Calls `agent-gateway` edge function with capabilities: `plan_next_steps`, `route_intent`, `execute_step`
- Agent types: `finance`, `model_builder`, `business_builder`, `orchestrator`, `profile`
- **Status**: ⚠️ Feature-flagged OFF (`orchestratorChat: false`), code exists but not exposed in UI

### ConversationalShell (`src/components/dashboard/ConversationalShell.tsx`, 468 lines)
- Conversation-first dashboard — "like texting a smart friend"
- Uses `mentor-iv-chat` edge function directly
- Shows user's badge, quick actions, voice agent toggle
- **Status**: ✅ Working (rendered at `/dashboard` for authenticated users)

### Agent Gateway (`supabase/functions/agent-gateway/`)
- Unified edge function that routes to specialist agents
- Supports: orchestrator, finance, model_builder, business_builder, profile
- Returns IV synthesis (summary, key insight, next actions, proceed prompt)

---

## 9. COMPONENT DIRECTORIES

| Directory | Purpose |
|---|---|
| `src/components/accountability/` | Accountability partner features |
| `src/components/admin/` | Admin panels |
| `src/components/ambassadors/` | Ambassador directory |
| `src/components/assessment/` | Assessment forms, `LightAssessmentShell` |
| `src/components/builder/` | Build mode tools (flagged OFF) |
| `src/components/calculator/` | Credit calculator |
| `src/components/community/` | Community features |
| `src/components/dashboard/` | Dashboard: `ConversationalShell`, `FloatingMentorIV`, `MentorIVVoiceAgent` |
| `src/components/ecosystem/` | Ecosystem visualizations |
| `src/components/events/` | Event management |
| `src/components/expert/` | Expert profiles and booking |
| `src/components/financial-dashboard/` | Financial dashboard (flagged OFF) |
| `src/components/home/` | Homepage components |
| `src/components/investor/` | Investor discovery tools |
| `src/components/journey/` | Journey visualization |
| `src/components/landing/` | Landing page sections |
| `src/components/layout/` | Layout wrappers |
| `src/components/marketing/` | Marketing pages |
| `src/components/membership/` | Membership gating, `MembershipGate` |
| `src/components/network/` | Network/member features |
| `src/components/onboarding/` | Onboarding wizard |
| `src/components/onetv/` | ONE TV components |
| `src/components/orchestrator/` | Orchestrator context, IV contract, types |
| `src/components/pricing/` | Pricing components |
| `src/components/profile/` | Profile editor components |
| `src/components/tester/` | Tester portal components |
| `src/components/ui/` | shadcn/ui component library |
| `src/components/video/` | Video player components |
| `src/components/wallet/` | Wallet and credits UI |
| `src/components/workspace/` | Workspace gate prompt |

---

## 10. KNOWN ISSUES & THINGS NOT WORKING

1. **Orchestrator Chat is OFF** — `orchestratorChat: false` in feature flags. The full OrchestratorContext and IV agent exist in code but are not exposed in the UI.
2. **Financial tools are OFF** — `financialBuilders: false`. CFO agent, model builder, financial dashboard all hidden.
3. **Build mode is OFF** — `buildMode: false`. Creator tools hidden.
4. **Voice agents depend on ElevenLabs API key** — All `elevenlabs-*` functions require a configured API key. Voice conversation may not work without it.
5. **Dashboard redirect quirk** — `/dashboard` redirects unauthenticated users to `/sampledashboard` (not to auth page).
6. **Post-password redirect is hardcoded** — After entering the site password, users always go to `/light-assessment`. This is intentional for demo but means direct URL access to other pages requires the gate-exempt list.
7. **MembershipGate** — Many pages show blurred content for non-members. Membership tier checking depends on Stripe subscription status.
8. **Invitation codes are blurred** — `TEST_MODE.blurInvitationCodes: true` blurs codes site-wide.
9. **Open Claw integration** — Requires local Mac running the orchestrator. Hub endpoints are ready (`hub-members-pull`, `hub-site-generate`, etc.) but Open Claw must be running separately to execute matching and site generation.
10. **`generated_site_content`** — Public profiles at `/u/:username` will show a basic fallback unless Open Claw has populated the `generated_site_content` field in `network_profiles`.

---

## 11. CONTEXT PROVIDERS (App Wrapper Order)

1. `GlobalErrorBoundary` — Catches React errors globally
2. `QueryClientProvider` — React Query for data fetching
3. `TooltipProvider` — shadcn tooltip context
4. `BrowserRouter` — React Router
5. `SitePasswordGate` — Password protection layer
6. `AuthProvider` — Supabase auth state
7. `AgentProvider` — Agent context for AI interactions
8. `CFOOutputProvider` — CFO agent output state
9. `CreditProvider` — Wallet/credit balance
10. `SurpriseCreditProvider` — Surprise credit claim handling

---

## 12. EXTERNAL DEPENDENCIES / API KEYS NEEDED

| Service | Purpose | Required For |
|---|---|---|
| Supabase (Lovable Cloud) | Database, auth, edge functions, storage | Everything |
| Stripe | Payments, memberships, Stripe Connect | Checkout, subscriptions |
| Resend | Transactional emails | All email functions |
| ElevenLabs | Voice agents, TTS, STT | Voice features |
| Firecrawl | Web scraping, URL mapping | Investor discovery, enrichment |
| Apollo | Contact enrichment | Contact enrichment |
| Perplexity | Market intelligence | Market research agent |
| Mapbox | Maps | Global map component |
| Wistia | Video hosting | ONE TV video management |
| OpenAI / AI Models | AI agent reasoning | Used via Lovable AI proxy in edge functions |

---

## 13. CURRENT DEMO ACCESS

- **Site password**: `SXSW2026`
- **Post-password destination**: `/light-assessment`
- **Gate-exempt routes**: `/tester-portal`, `/sampledashboard`, `/journey`, `/demo-intake`, `/demo-results`, `/light-assessment`
- **Published URL**: https://data-moat-guard.lovable.app

---

*End of architecture readout.*
