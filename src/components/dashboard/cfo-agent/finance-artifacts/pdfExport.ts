/**
 * PDF Export for Finance Artifacts
 * 
 * Generates investor-ready PDF documents with proper formatting,
 * watermarks, and professional styling.
 */

import { jsPDF } from 'jspdf';
import { CFOAgentOutput } from '../types';

interface PDFExportOptions {
  includeWatermark?: boolean;
  companyName?: string;
  badgeLevel?: string;
  includeAllArtifacts?: boolean;
}

// Helper to format currency
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// Add watermark to PDF
function addWatermark(pdf: jsPDF, options: PDFExportOptions) {
  if (!options.includeWatermark) return;
  
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  
  pdf.setFontSize(8);
  pdf.setTextColor(150, 150, 150);
  
  const watermarkText = 'Prepared with EBW.ONE Financial Intelligence';
  const dateText = new Date().toLocaleDateString();
  const badgeText = options.badgeLevel ? `| ${options.badgeLevel}` : '';
  
  pdf.text(`${watermarkText} ${badgeText}`, 15, pageHeight - 10);
  pdf.text(dateText, pageWidth - 40, pageHeight - 10);
  
  pdf.setTextColor(0, 0, 0);
}

// Add header to each page
function addHeader(pdf: jsPDF, title: string, companyName: string) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, 15, 20);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(100, 100, 100);
  pdf.text(companyName, pageWidth - 15, 20, { align: 'right' });
  pdf.setTextColor(0, 0, 0);
}

// Render Executive Summary page
function renderExecutiveSummary(pdf: jsPDF, output: CFOAgentOutput, options: PDFExportOptions) {
  const { companyName = 'Financial Model' } = options;
  const pageWidth = pdf.internal.pageSize.getWidth();
  
  addHeader(pdf, 'Executive Financial Summary', companyName);
  
  let yOffset = 35;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  
  // Business snapshot section
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Business Snapshot', margin, yOffset);
  yOffset += 10;
  
  const baseScenario = output.scenarios.find(s => s.type === 'base');
  const startingRevenue = baseScenario?.rows[0]?.revenue || 0;
  const startingExpenses = baseScenario?.rows[0]?.expenses || 0;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  const snapshotData = [
    ['Current Monthly Revenue', formatCurrency(startingRevenue)],
    ['Current Monthly Expenses', formatCurrency(startingExpenses)],
    ['Monthly Burn Rate', formatCurrency(startingExpenses - startingRevenue)],
    ['Cash Runway (Base)', `${baseScenario?.runway_months || 0} months`],
  ];
  
  snapshotData.forEach(([label, value]) => {
    pdf.text(label, margin, yOffset);
    pdf.text(value, margin + 80, yOffset);
    yOffset += 7;
  });
  
  yOffset += 8;
  
  // Investor readiness section
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Investor Readiness', margin, yOffset);
  yOffset += 10;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  const readinessScore = output.scale_assessment?.investor_readiness || 0;
  pdf.text(`Score: ${readinessScore}%`, margin, yOffset);
  yOffset += 7;
  pdf.text(`Scale Fit: ${output.scale_assessment?.current_scale_fit || 'N/A'}`, margin, yOffset);
  yOffset += 12;
  
  // Key risks section
  if (output.scale_assessment?.primary_risks?.length) {
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Key Risks', margin, yOffset);
    yOffset += 10;
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    output.scale_assessment.primary_risks.slice(0, 5).forEach(risk => {
      const lines = pdf.splitTextToSize(`• ${risk}`, contentWidth);
      lines.forEach((line: string) => {
        pdf.text(line, margin, yOffset);
        yOffset += 6;
      });
    });
  }
  
  yOffset += 8;
  
  // Funding analysis section
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Funding Analysis', margin, yOffset);
  yOffset += 10;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  const fundingData = [
    ['Funding Needed', output.funding_logic.funding_needed ? 'Yes' : 'No'],
    ['Amount', output.funding_logic.amount ? formatCurrency(output.funding_logic.amount) : 'N/A'],
    ['Timing', output.funding_logic.when || 'N/A'],
  ];
  
  fundingData.forEach(([label, value]) => {
    pdf.text(label, margin, yOffset);
    pdf.text(value, margin + 50, yOffset);
    yOffset += 7;
  });
  
  addWatermark(pdf, options);
}

// Render Pro Forma page
function renderProForma(pdf: jsPDF, output: CFOAgentOutput, options: PDFExportOptions) {
  pdf.addPage();
  const { companyName = 'Financial Model' } = options;
  
  addHeader(pdf, 'Pro Forma Financials', companyName);
  
  let yOffset = 35;
  const margin = 15;
  
  // Render each scenario
  output.scenarios.forEach((scenario, scenarioIndex) => {
    if (scenarioIndex > 0 && yOffset > 180) {
      pdf.addPage();
      addHeader(pdf, 'Pro Forma Financials (continued)', companyName);
      yOffset = 35;
    }
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${scenario.label} Scenario`, margin, yOffset);
    yOffset += 8;
    
    // Table headers
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    const colWidths = [20, 35, 35, 35, 35];
    const headers = ['Month', 'Revenue', 'Expenses', 'Net Cash', 'Ending Cash'];
    let xOffset = margin;
    
    headers.forEach((header, i) => {
      pdf.text(header, xOffset, yOffset);
      xOffset += colWidths[i];
    });
    yOffset += 5;
    
    // Draw line
    pdf.setDrawColor(200, 200, 200);
    pdf.line(margin, yOffset, margin + 160, yOffset);
    yOffset += 4;
    
    // Table rows (show first 6 and last 2 months for space)
    pdf.setFont('helvetica', 'normal');
    const rowsToShow = scenario.rows.length <= 8 
      ? scenario.rows 
      : [...scenario.rows.slice(0, 6), null, ...scenario.rows.slice(-2)];
    
    rowsToShow.forEach((row, i) => {
      if (row === null) {
        pdf.text('...', margin + 80, yOffset);
        yOffset += 5;
        return;
      }
      
      xOffset = margin;
      const values = [
        `M${row.month}`,
        formatCurrency(row.revenue),
        formatCurrency(row.expenses),
        formatCurrency(row.net_cash_flow),
        formatCurrency(row.ending_cash),
      ];
      
      values.forEach((val, j) => {
        pdf.text(val, xOffset, yOffset);
        xOffset += colWidths[j];
      });
      yOffset += 5;
    });
    
    yOffset += 10;
  });
  
  addWatermark(pdf, options);
}

// Render Assumptions page
function renderAssumptions(pdf: jsPDF, output: CFOAgentOutput, options: PDFExportOptions) {
  pdf.addPage();
  const { companyName = 'Financial Model' } = options;
  const pageWidth = pdf.internal.pageSize.getWidth();
  
  addHeader(pdf, 'Assumptions Ledger', companyName);
  
  let yOffset = 35;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  // Group assumptions by category
  const grouped: Record<string, typeof output.assumptions> = {};
  output.assumptions.forEach(a => {
    if (!grouped[a.category]) grouped[a.category] = [];
    grouped[a.category].push(a);
  });
  
  Object.entries(grouped).forEach(([category, assumptions]) => {
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(category.charAt(0).toUpperCase() + category.slice(1), margin, yOffset);
    yOffset += 8;
    
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    
    assumptions.forEach(a => {
      const sourceTag = a.source === 'user_provided' ? '[User]' : a.source === 'estimated' ? '[Est]' : '[Model]';
      const text = `${sourceTag} ${a.description}${a.value ? `: ${a.value}` : ''}`;
      const lines = pdf.splitTextToSize(text, contentWidth);
      
      lines.forEach((line: string) => {
        if (yOffset > 270) {
          pdf.addPage();
          addHeader(pdf, 'Assumptions Ledger (continued)', companyName);
          yOffset = 35;
        }
        pdf.text(line, margin, yOffset);
        yOffset += 5;
      });
      yOffset += 2;
    });
    
    yOffset += 5;
  });
  
  addWatermark(pdf, options);
}

/**
 * Export CFO output to PDF
 */
export async function exportToPDF(
  output: CFOAgentOutput,
  options: PDFExportOptions = {}
): Promise<Blob> {
  const { companyName = 'Financial Model', includeAllArtifacts = true } = options;
  
  // Create PDF in portrait mode
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  // Render Executive Summary (always included)
  renderExecutiveSummary(pdf, output, options);
  
  if (includeAllArtifacts) {
    // Render Pro Forma
    renderProForma(pdf, output, options);
    
    // Render Assumptions
    renderAssumptions(pdf, output, options);
  }
  
  return pdf.output('blob');
}

/**
 * Download PDF directly
 */
export async function downloadPDF(
  output: CFOAgentOutput,
  filename: string = 'financial-model.pdf',
  options: PDFExportOptions = {}
): Promise<void> {
  try {
    const blob = await exportToPDF(output, options);
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('PDF export failed:', error);
    throw error;
  }
}
