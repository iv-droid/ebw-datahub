# EBW ONE — Open Claw Agent Configs

## Quick Start

1. Copy these files to your Open Claw config directory:
   ```bash
   cp *.yaml ~/Documents/openclaw-config/agents/
   ```

2. Ensure these env vars are set in `~/.zshrc`:
   ```bash
   export HUB_SYNC_API_KEY="your-hub-sync-key"
   export SUPABASE_SERVICE_ROLE="your-service-role-key"
   ```

3. Test a single match conversation:
   ```bash
   /Applications/OpenClaw.app/Contents/MacOS/openclaw run matchmaker-orchestrator --dry-run --limit 2
   ```

4. Schedule nightly runs:
   ```bash
   /Applications/OpenClaw.app/Contents/MacOS/openclaw schedule matchmaker-orchestrator
   ```

## Architecture

```
┌─────────────────────────────────────────────────┐
│              MATCHMAKER ORCHESTRATOR             │
│  (runs nightly, pulls all active members)        │
└──────────┬──────────────────────┬────────────────┘
           │                      │
    ┌──────▼──────┐        ┌──────▼──────┐
    │  Agent A    │◄──────►│  Agent B    │
    │  (Sarah)    │  6-turn│  (Maya)     │
    │             │  convo │             │
    └──────┬──────┘        └──────┬──────┘
           │                      │
           │  Score ≥ 15/25?      │
           │         │            │
           ▼         ▼            ▼
    ┌─────────────────────────────────┐
    │    overnight-finds-writer       │
    │  → daily_recommendations table  │
    └─────────────────────────────────┘
           │
           ▼
    ┌─────────────────────────────────┐
    │  User Dashboard (Morning Brief) │
    │  "🤝 Match: Maya — she needs   │
    │   marketing help, you're a pro" │
    └─────────────────────────────────┘
```

## Files

| File | Purpose |
|------|---------|
| `member-agent.yaml` | Per-member "Chief of Staff" — hydrated with one member's data |
| `matchmaker-orchestrator.yaml` | Nightly orchestrator that pairs members and runs bot-to-bot convos |

## How Matching Works

1. **Pull** all active members with assessments from Hub
2. **Pre-filter** using badge-matching (strengths↔gaps, belt compatibility, industry)
3. **Converse** — two member agents have a 6-turn structured conversation
4. **Score** — both agents rate the match on 5 criteria (1-5 each, max 25)
5. **Write** — matches scoring ≥15 become `daily_recommendations` for both members
6. **Surface** — Mentor IV includes these in the Morning Briefing on dashboard

## Scoring Criteria

| Criterion | What It Measures |
|-----------|-----------------|
| Industry Relevance | Same or complementary industries |
| Stage Fit | Compatible business stages (belt distance ≤ 2) |
| Strengths↔Gaps | My strength fills their gap & vice versa |
| Timing | Both actively seeking this type of connection |
| Geography | Shared market or proximity (bonus) |

## Hub Edge Functions Used

| Function | Purpose | Auth |
|----------|---------|------|
| `hub-contacts-pull` | Pull member profiles for hydration | `x-sync-key: HUB_SYNC_API_KEY` |
| `badge-matching` | Pre-filter compatible pairs | `x-sync-key: HUB_SYNC_API_KEY` |
| `overnight-finds-writer` | Write matches to daily_recommendations | `x-sync-key: HUB_SYNC_API_KEY` |
