/**
 * Finance Artifact Renderer Types
 * 
 * These types define the contract for investor-ready financial artifacts
 * that can be exported as Excel/PDF for data rooms.
 */

import { CFOAgentOutput, ScenarioType, Assumption, ScenarioRow } from '../types';

// Artifact types that can be rendered
export type ArtifactType = 
  | 'executive_summary'
  | 'pro_forma'
  | 'use_of_funds'
  | 'scale_assessment'
  | 'assumptions_ledger';

// Export formats
export type ExportFormat = 'excel' | 'pdf';

// Watermark info for branding
export interface WatermarkInfo {
  badgeLevel?: string;
  generatedDate: string;
  brandingText: string;
}

// Executive Financial Summary artifact
export interface ExecutiveSummaryArtifact {
  businessName: string;
  snapshot: {
    currentRevenue: number;
    currentExpenses: number;
    monthlyBurn: number;
  };
  runway: {
    months: number;
    breakEvenMonth?: number;
  };
  investorReadiness: {
    score: number;
    scaleFit: string;
  };
  keyRisks: string[];
  keyGaps: string[];
}

// Pro Forma artifact (12-24 months)
export interface ProFormaArtifact {
  timeHorizon: number;
  scenarios: {
    type: ScenarioType;
    label: string;
    rows: ScenarioRow[];
  }[];
  selectedScenario: ScenarioType;
}

// Use of Funds artifact
export interface UseOfFundsArtifact {
  fundingNeeded: boolean;
  amount?: number;
  timing?: string;
  reason?: string;
  milestones?: string[];
  sources?: { name: string; amount: number }[];
  uses?: { category: string; amount: number; percentage: number }[];
}

// Scale Assessment artifact
export interface ScaleAssessmentArtifact {
  currentScaleFit: string;
  scaleTranslation: string;
  investorReadiness: number;
  primaryRisks: string[];
  gapItems: {
    gap: string;
    impact: 'high' | 'medium' | 'low';
    recommendation: string;
  }[];
  tiers: {
    name: string;
    threshold: string;
    current: boolean;
    next: boolean;
  }[];
}

// Assumptions Ledger artifact
export interface AssumptionsLedgerArtifact {
  assumptions: (Assumption & {
    isEditable: boolean;
    lastModified?: string;
  })[];
}

// Main props for the Finance Artifact Renderer
export interface FinanceArtifactRendererProps {
  output: CFOAgentOutput;
  badgeLevel?: string;
  blueprintGoals?: {
    income_target?: number;
    raise_target?: number;
    timeline_months?: number;
  };
  onSendToPitchDeck?: () => void;
  onRequestAdvisorReview?: () => void;
}

// Export options
export interface ExportOptions {
  format: ExportFormat;
  includeWatermark: boolean;
  selectedArtifacts: ArtifactType[];
  selectedScenario: ScenarioType;
}
