# Financial Engine

**Pure TypeScript financial modeling engine for the Financial Intelligence Agent.**

## Overview

This engine provides UI-agnostic, deterministic financial calculations that can be reused across:
- Multiple companies (multi-tenant)
- Different membership tiers
- Various agent flows (MentorIV, Alexandra, Claire)
- Chat-driven and dashboard interfaces

## Architecture

```
src/financial-engine/
├── types/                  # Core type definitions
│   └── index.ts           # All TypeScript interfaces
├── templates/             # Industry-specific templates
│   ├── index.ts          # Template registry
│   └── kpi-definitions.ts # KPI definitions by industry
├── calculators/           # Pure calculation functions
│   ├── projections.ts    # Scenario & projection calculator
│   ├── breakeven.ts      # Breakeven analysis
│   ├── monte-carlo.ts    # Monte Carlo simulation
│   ├── credit-economy.ts # Credit economy modeling
│   └── index.ts          # Calculator exports
├── formatters/            # Output formatters
│   ├── vanderveldt-lens.ts # The Vanderveldt Lens™ (investor translation)
│   └── index.ts          # Formatter exports
├── index.ts              # Main export file
└── README.md             # This file
```

## Supported Industries

| Industry | Revenue Model | Key Drivers |
|----------|--------------|-------------|
| SaaS / AI Platforms | Subscription + Usage | Users, ARPU, Churn, Usage |
| Real Estate | Rental + Appreciation | Units, Occupancy, Rent |
| Membership | Recurring Fees + Tiers | Members, ARPM, Retention |
| Services | Project / Retainer / Hourly | Headcount, Utilization, Rate |
| Logistics | Per Mile / Per Load | Routes, Miles, Costs |
| Manufacturing | Unit Sales | Volume, Yield, Price |

## Usage-Based Costs

**Critical**: API costs (OpenAI, ElevenLabs, Lovable, Perplexity, Stripe, etc.) are modeled as **variable COGS**, not fixed expenses. This is essential for accurate gross margin and scale narratives.

```typescript
const variableCosts: UsageBasedCosts = {
  api_costs: [
    { provider: 'OpenAI', cost_per_unit: 0.002, unit_type: 'token', estimated_units_per_user: 10000 },
    { provider: 'ElevenLabs', cost_per_unit: 0.30, unit_type: 'minute', estimated_units_per_user: 5 },
  ],
  payment_processing_rate: 2.9,
  payment_processing_fixed: 0.30,
};
```

## Core Calculators

### 1. Projection Calculator

```typescript
import { calculateProjections, buildScenario, buildAllScenarios } from '@/financial-engine';

// Single projection
const projections = calculateProjections({
  initial_users: 100,
  starting_cash: 50000,
  assumptions: { /* ... */ },
});

// Build scenarios (conservative, base, aggressive)
const scenarios = buildAllScenarios(businessConfig, assumptions);
```

### 2. Breakeven Calculator

```typescript
import { calculateBreakeven, calculateBreakevenWithTierMix } from '@/financial-engine';

const result = calculateBreakeven({
  fixed_costs: { payroll: 50000, /* ... */ },
  variable_cost_per_user: 15,
  average_revenue_per_user: 99,
  payment_processing_rate: 2.9,
  commission_rate: 0.20,
  referral_rate: 0.30,
});

console.log(`Breakeven users: ${result.breakeven_users}`);
```

### 3. Monte Carlo Simulator

```typescript
import { runMonteCarloSimulation, quickRiskAssessment } from '@/financial-engine';

const result = runMonteCarloSimulation({
  growth_rate_min: 5,
  growth_rate_max: 15,
  churn_rate_min: 3,
  churn_rate_max: 8,
  // ... other ranges
  num_simulations: 1000,
  projection_months: 36,
});

console.log(`Probability profitable at M12: ${result.risk_metrics.prob_profitable_m12}%`);
```

### 4. Credit Economy Calculator

```typescript
import { projectCreditEconomy, calculateCreditHealth, VIRAL_SCENARIOS } from '@/financial-engine';

const projections = projectCreditEconomy({
  config: creditEconomyConfig,
  scenario: VIRAL_SCENARIOS[1], // Moderate
  starting_users: 111,
  starting_credits: 12935,
  projection_months: 36,
  churn_rate: 5,
});
```

## The Vanderveldt Lens™

An interpretive translation layer that converts founder/operator data into investor/board/institution language.

```typescript
import { 
  translateHeadline, 
  translateInvestmentThesis, 
  generateInvestorNarrative 
} from '@/financial-engine';

// Generate investor-ready headline
const headline = translateHeadline(scenarioSummary, businessConfig);

// Generate full investment thesis
const thesis = translateInvestmentThesis(scenarios, businessConfig);

// Generate complete narrative
const narrative = generateInvestorNarrative({
  business: businessConfig,
  scenarios,
  highlights: ['Strong retention', 'Clear unit economics'],
  risks: ['Market concentration', 'Competitive pressure'],
});
```

## Agent Integration

The engine is designed to be called by agents:

| Agent | Usage |
|-------|-------|
| **MentorIV** | Primary interface; calls all engine capabilities |
| **Alexandra** | Writes `business_config`, provides context |
| **Claire** | Reads executive reports, creates accountability |
| **Financial Agent** | Direct access to all calculators |

## Data Flow

```
┌─────────────┐      ┌──────────────────┐      ┌───────────────┐
│ User Input  │ ───▶ │ Financial Engine │ ───▶ │ Artifacts     │
└─────────────┘      │ (pure TS)        │      │ - Dashboard   │
                     │                  │      │ - Scenario    │
┌─────────────┐      │ • Calculators    │      │ - Report      │
│ business_   │ ───▶ │ • Templates      │      └───────────────┘
│ config      │      │ • Formatters     │              │
└─────────────┘      └──────────────────┘              ▼
                                               ┌───────────────┐
                                               │ Persistence   │
                                               │ financial_    │
                                               │ models        │
                                               └───────────────┘
```

## Testing

Test fixtures are provided for key calculators:

```typescript
// Example test
import { buildScenario } from '@/financial-engine';

const scenario = buildScenario(mockBusinessConfig, mockAssumptions, 'base');

expect(scenario.projections).toHaveLength(36);
expect(scenario.summary.breakeven_month).toBeLessThanOrEqual(18);
```

## Database Schema (Phase 3)

### Tables

| Table | Purpose |
|-------|---------|
| `business_config` | Business identity, stage, goals, assumptions |
| `financial_models` | Persisted scenarios with audit trail |
| `kpi_snapshots` | Historical KPI data for trends |
| `executive_reports` | Generated reports (Vanderveldt Lens™ output) |

### Multi-Business Support

Users can have multiple businesses. Use `is_active` and `is_primary` flags:

```sql
-- Get user's primary business
SELECT id FROM business_config 
WHERE user_id = auth.uid() AND is_active = true AND is_primary = true;
```

### Example Insert/Read Flow (Single User, Two Businesses)

```typescript
import { supabase } from '@/integrations/supabase/client';

// 1. Create first business (e.g., SaaS company)
const { data: business1 } = await supabase
  .from('business_config')
  .insert({
    user_id: userId,
    business_name: 'TechStart AI',
    business_type: 'saas',
    business_stage: 'growth',
    revenue_model: 'hybrid',
    current_revenue: 50000,
    current_customers: 200,
    is_active: true,
    is_primary: true, // This is the primary business
  })
  .select()
  .single();

// 2. Create second business (e.g., real estate)
const { data: business2 } = await supabase
  .from('business_config')
  .insert({
    user_id: userId,
    business_name: 'Downtown Properties LLC',
    business_type: 'real_estate',
    business_stage: 'mature',
    revenue_model: 'rental',
    current_revenue: 120000,
    is_active: true,
    is_primary: false, // Secondary business
  })
  .select()
  .single();

// 3. Read all user's businesses
const { data: businesses } = await supabase
  .from('business_config')
  .select('*')
  .eq('user_id', userId)
  .eq('is_active', true);

// 4. Get primary business only
const { data: primary } = await supabase
  .from('business_config')
  .select('*')
  .eq('user_id', userId)
  .eq('is_primary', true)
  .single();

// 5. Save a scenario to financial_models (linked to business)
const { data: scenario } = await supabase
  .from('financial_models')
  .insert({
    user_id: userId,
    business_config_id: business1.id,
    model_name: 'Q1 2024 Projection',
    scenario_type: 'base',
    assumptions: { growth_rate: 10, churn_rate: 5 },
    base_case: { /* projections */ },
    status: 'draft',
    created_by_agent: true,
  })
  .select()
  .single();

// 6. Save executive report (Vanderveldt Lens™ output)
const { data: report } = await supabase
  .from('executive_reports')
  .insert({
    user_id: userId,
    business_config_id: business1.id,
    report_type: 'monthly_summary',
    report_period: '2024-01',
    headline: 'Strong January: 15% MoM revenue growth',
    highlights: ['CAC down 20%', 'New enterprise client signed'],
    risks: ['Key hire departure', 'Competitive pressure'],
    investor_narrative: '/* Vanderveldt Lens™ translation */',
    scenario_id: scenario.id,
  })
  .select()
  .single();

// 7. Track KPI snapshot
const { data: kpi } = await supabase
  .from('kpi_snapshots')
  .insert({
    user_id: userId,
    business_config_id: business1.id,
    kpi_type: 'mrr',
    kpi_value: 52000,
    kpi_unit: 'usd',
    snapshot_date: '2024-01-31',
    source: 'calculated',
  })
  .select()
  .single();
```

### RLS Policies

All tables use `auth.uid() = user_id` for security. Extension point for `org_id` membership is ready but not active in v1.

## Future Extensions

- [ ] Investor readiness scoring
- [ ] Data room preparation
- [ ] Quarterly board deck generation
- [ ] External data source integrations (Stripe, QuickBooks)
- [ ] Multi-currency support
- [ ] Org-level access (multi-tenant teams)
