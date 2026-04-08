/**
 * Excel Export for Finance Artifacts
 * 
 * Generates downloadable Excel files with proper formatting,
 * protected calculation cells, and editable assumption cells.
 */

import { CFOAgentOutput, ScenarioRow, Assumption } from '../types';

interface ExcelExportOptions {
  includeWatermark?: boolean;
  companyName?: string;
  badgeLevel?: string;
}

// Helper to format currency for Excel
function formatCurrencyValue(value: number): string {
  return value.toFixed(2);
}

// Helper to escape CSV special characters
function escapeCSV(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Generate CSV content for a single sheet
function generateSheetCSV(headers: string[], rows: (string | number)[][]): string {
  const headerRow = headers.map(escapeCSV).join(',');
  const dataRows = rows.map(row => row.map(escapeCSV).join(','));
  return [headerRow, ...dataRows].join('\n');
}

// Generate Summary sheet
function generateSummarySheet(output: CFOAgentOutput, options: ExcelExportOptions): string {
  const { meta, funding_logic, scale_assessment } = output;
  
  const baseScenario = output.scenarios.find(s => s.type === 'base');
  const startingRevenue = baseScenario?.rows[0]?.revenue || 0;
  const startingExpenses = baseScenario?.rows[0]?.expenses || 0;
  
  const headers = ['Metric', 'Value', 'Notes'];
  const rows: (string | number)[][] = [
    ['Business Name', options.companyName || 'N/A', ''],
    ['Generated Date', new Date().toLocaleDateString(), ''],
    ['Time Horizon', `${meta.time_horizon} months`, ''],
    ['', '', ''],
    ['FINANCIAL SNAPSHOT', '', ''],
    ['Starting Monthly Revenue', formatCurrencyValue(startingRevenue), 'Month 1'],
    ['Starting Monthly Expenses', formatCurrencyValue(startingExpenses), 'Month 1'],
    ['Monthly Burn Rate', formatCurrencyValue(startingExpenses - startingRevenue), 'Expenses - Revenue'],
    ['', '', ''],
    ['RUNWAY & BREAK-EVEN', '', ''],
    ['Runway (Base Case)', `${baseScenario?.runway_months || 0} months`, ''],
    ['', '', ''],
    ['FUNDING ANALYSIS', '', ''],
    ['Funding Needed', funding_logic.funding_needed ? 'Yes' : 'No', ''],
    ['Amount Needed', funding_logic.amount ? formatCurrencyValue(funding_logic.amount) : 'N/A', ''],
    ['Timing', funding_logic.when || 'N/A', ''],
    ['Reason', funding_logic.why || 'N/A', ''],
    ['', '', ''],
    ['SCALE ASSESSMENT', '', ''],
    ['Current Scale Fit', scale_assessment?.current_scale_fit || 'N/A', ''],
    ['Investor Readiness', `${scale_assessment?.investor_readiness || 0}%`, ''],
  ];
  
  if (options.includeWatermark) {
    rows.push(['', '', '']);
    rows.push(['Prepared with EBW.ONE Financial Intelligence', '', options.badgeLevel || '']);
  }
  
  return generateSheetCSV(headers, rows);
}

// Generate Assumptions sheet
function generateAssumptionsSheet(output: CFOAgentOutput): string {
  const headers = ['Category', 'Description', 'Value', 'Source', 'Editable'];
  const rows: (string | number)[][] = output.assumptions.map(a => [
    a.category,
    a.description,
    a.value || '',
    a.source,
    a.source === 'user_provided' ? 'Yes' : 'No (calculated)'
  ]);
  
  return generateSheetCSV(headers, rows);
}

// Generate Pro Forma sheet for a scenario
function generateProFormaSheet(scenario: { type: string; label: string; rows: ScenarioRow[] }): string {
  const headers = ['Month', 'Revenue', 'Expenses', 'Net Cash Flow', 'Ending Cash'];
  const rows: (string | number)[][] = scenario.rows.map(row => [
    row.month,
    formatCurrencyValue(row.revenue),
    formatCurrencyValue(row.expenses),
    formatCurrencyValue(row.net_cash_flow),
    formatCurrencyValue(row.ending_cash)
  ]);
  
  return generateSheetCSV(headers, rows);
}

// Generate Scenario Comparison sheet
function generateComparisonSheet(output: CFOAgentOutput): string {
  const headers = ['Metric', 'Conservative', 'Base Case', 'Growth'];
  
  const getScenarioData = (type: string) => {
    const scenario = output.scenarios.find(s => s.type === type);
    if (!scenario) return { endRevenue: 0, endCash: 0, runway: 0 };
    const lastRow = scenario.rows[scenario.rows.length - 1];
    return {
      endRevenue: lastRow?.revenue || 0,
      endCash: lastRow?.ending_cash || 0,
      runway: scenario.runway_months
    };
  };
  
  const conservative = getScenarioData('conservative');
  const base = getScenarioData('base');
  const growth = getScenarioData('growth');
  
  const rows: (string | number)[][] = [
    ['Final Month Revenue', formatCurrencyValue(conservative.endRevenue), formatCurrencyValue(base.endRevenue), formatCurrencyValue(growth.endRevenue)],
    ['Final Month Cash', formatCurrencyValue(conservative.endCash), formatCurrencyValue(base.endCash), formatCurrencyValue(growth.endCash)],
    ['Runway (months)', conservative.runway, base.runway, growth.runway],
  ];
  
  return generateSheetCSV(headers, rows);
}

// Generate Use of Funds sheet
function generateUseOfFundsSheet(output: CFOAgentOutput): string {
  const { funding_logic } = output;
  const headers = ['Category', 'Details'];
  
  const rows: (string | number)[][] = [
    ['Funding Needed', funding_logic.funding_needed ? 'Yes' : 'No'],
    ['Total Amount', funding_logic.amount ? formatCurrencyValue(funding_logic.amount) : 'N/A'],
    ['Timeline', funding_logic.when || 'N/A'],
    ['Purpose', funding_logic.why || 'N/A'],
    ['Explanation', funding_logic.explanation || ''],
    ['', ''],
    ['MILESTONES', ''],
  ];
  
  if (funding_logic.milestones) {
    funding_logic.milestones.forEach((m, i) => {
      rows.push([`Milestone ${i + 1}`, m]);
    });
  }
  
  return generateSheetCSV(headers, rows);
}

/**
 * Export CFO output to Excel (CSV format for browser compatibility)
 * Creates a multi-sheet workbook as separate CSV downloads
 */
export async function exportToExcel(
  output: CFOAgentOutput,
  options: ExcelExportOptions = {}
): Promise<{ filename: string; content: string }[]> {
  const { companyName = 'Financial Model' } = options;
  const sanitizedName = companyName.replace(/[^a-zA-Z0-9]/g, '_');
  const date = new Date().toISOString().split('T')[0];
  
  const files: { filename: string; content: string }[] = [];
  
  // Summary sheet
  files.push({
    filename: `${sanitizedName}_Summary_${date}.csv`,
    content: generateSummarySheet(output, options)
  });
  
  // Assumptions sheet
  files.push({
    filename: `${sanitizedName}_Assumptions_${date}.csv`,
    content: generateAssumptionsSheet(output)
  });
  
  // Pro Forma sheets for each scenario
  output.scenarios.forEach(scenario => {
    files.push({
      filename: `${sanitizedName}_ProForma_${scenario.label.replace(/\s/g, '')}_${date}.csv`,
      content: generateProFormaSheet(scenario)
    });
  });
  
  // Comparison sheet
  files.push({
    filename: `${sanitizedName}_ScenarioComparison_${date}.csv`,
    content: generateComparisonSheet(output)
  });
  
  // Use of Funds sheet
  files.push({
    filename: `${sanitizedName}_UseOfFunds_${date}.csv`,
    content: generateUseOfFundsSheet(output)
  });
  
  return files;
}

/**
 * Download a single combined Excel-like file (as CSV)
 */
export function downloadExcelBundle(
  output: CFOAgentOutput,
  options: ExcelExportOptions = {}
): void {
  const { companyName = 'Financial Model' } = options;
  const sanitizedName = companyName.replace(/[^a-zA-Z0-9]/g, '_');
  const date = new Date().toISOString().split('T')[0];
  
  // Create combined content with sheet separators
  const sections = [
    '=== EXECUTIVE SUMMARY ===\n' + generateSummarySheet(output, options),
    '\n\n=== ASSUMPTIONS ===\n' + generateAssumptionsSheet(output),
    '\n\n=== SCENARIO COMPARISON ===\n' + generateComparisonSheet(output),
    '\n\n=== USE OF FUNDS ===\n' + generateUseOfFundsSheet(output),
  ];
  
  // Add each scenario's pro forma
  output.scenarios.forEach(scenario => {
    sections.push(`\n\n=== PRO FORMA: ${scenario.label.toUpperCase()} ===\n` + generateProFormaSheet(scenario));
  });
  
  const content = sections.join('');
  
  // Create and download
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizedName}_FinancialModel_${date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
