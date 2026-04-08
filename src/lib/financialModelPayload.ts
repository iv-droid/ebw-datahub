import type { Json } from "@/integrations/supabase/types";

type FinancialModelPayload = {
  model_name: string;
  status: string;
  scenario_type: string;
  proforma_data: Json;
  base_case: Json;
  assumptions: Json;
};

// Best-effort adapter: supports both CFO Agent-style outputs (with scenarios)
// and EBW document analysis outputs (executive_summary/current_state/etc.).
export function buildFinancialModelPayloadFromAny(
  input: any,
  opts?: { modelName?: string }
): FinancialModelPayload {
  const model_name = opts?.modelName ?? "Financial Run";

  // CFO Agent-like output
  if (input?.scenarios && Array.isArray(input.scenarios)) {
    const baseScenario = input.scenarios.find((s: any) => s?.type === "base") ?? input.scenarios[0];
    const monthly_projections =
      baseScenario?.rows?.map((row: any) => ({
        month: row.month,
        revenue: row.revenue,
        expenses: row.expenses,
        net: row.net_cash_flow,
        cash: row.ending_cash,
      })) ?? [];

    const scenario_variants: any = {};
    input.scenarios.forEach((scenario: any) => {
      const lastRow = scenario?.rows?.[scenario?.rows?.length - 1];
      scenario_variants[scenario?.type ?? "base"] = {
        phase_1_revenue: lastRow?.revenue ?? 0,
        phase_2_revenue: (lastRow?.revenue ?? 0) * 1.5,
        phase_3_revenue: (lastRow?.revenue ?? 0) * 2,
      };
    });

    return {
      model_name,
      status: "confirmed",
      scenario_type: "base",
      proforma_data: {
        phased_projection: {
          phase_0_immediate: {
            name: "Immediate",
            timeline: "Now",
            capital_required: input.funding_logic?.amount ?? 0,
            burn_rate: input.scenarios?.[0]?.rows?.[0]?.expenses ?? 0,
            cash_gap: input.funding_logic?.lowest_cash_point ?? 0,
            time_covered: "3-6 months",
            revenue_expected: monthly_projections?.[0]?.revenue ?? 0,
            unlocks: input.funding_logic?.milestones ?? [],
          },
        },
        scenario_variants,
      },
      base_case: {
        monthly_projections,
        summary: Array.isArray(input.executive_summary)
          ? input.executive_summary.join(" ")
          : (input.executive_summary ?? ""),
      },
      assumptions: {
        inputs_collected: input.meta ?? {},
        derived_assumptions:
          input.assumptions?.reduce((acc: any, a: any) => {
            acc[a.description] = a.value ?? a.source;
            return acc;
          }, {}) ?? {},
        snapshot_timestamp: new Date().toISOString(),
        snapshot_version: "v1.0",
        source: "Auto-Save",
      },
    };
  }

  // EBW document analysis-like output
  const summaryText =
    input?.executive_summary?.overall_assessment ||
    input?.cfo_readout?.financial_truth ||
    input?.executive_summary?.headline ||
    "";

  const derived_assumptions: any = {};
  if (Array.isArray(input?.current_state?.key_metrics)) {
    input.current_state.key_metrics.forEach((m: any) => {
      if (m?.label) derived_assumptions[m.label] = m.value ?? m.note ?? "";
    });
  }

  // Minimal scenario variants to keep the Pro Forma scenario toggle functional.
  const scenario_variants = {
    conservative: { phase_1_revenue: 0, phase_2_revenue: 0, phase_3_revenue: 1 },
    base: { phase_1_revenue: 0, phase_2_revenue: 0, phase_3_revenue: 1 },
    growth: { phase_1_revenue: 0, phase_2_revenue: 0, phase_3_revenue: 1 },
  };

  return {
    model_name,
    status: "confirmed",
    scenario_type: "base",
    proforma_data: {
      phased_projection: {
        phase_0_immediate: {
          name: "Immediate",
          timeline: "Now",
          capital_required: 0,
          burn_rate: 0,
          cash_gap: 0,
          time_covered: "3-6 months",
          revenue_expected: 0,
          unlocks: input?.recommendations?.immediate?.map((r: any) => r?.action).filter(Boolean) ?? [],
        },
      },
      scenario_variants,
    },
    base_case: {
      monthly_projections: [],
      summary: summaryText,
    },
    assumptions: {
      inputs_collected: {
        source: "EBW AI Gateway",
        artifact_id: input?.artifactId,
        headline: input?.executive_summary?.headline,
      },
      derived_assumptions,
      snapshot_timestamp: new Date().toISOString(),
      snapshot_version: "v1.0",
      source: "Auto-Save",
    },
  };
}
