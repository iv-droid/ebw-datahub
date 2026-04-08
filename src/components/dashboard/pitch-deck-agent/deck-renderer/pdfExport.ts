/**
 * PDF Export for Pitch Deck
 * 
 * Uses jsPDF for true PDF generation from deck content.
 * Falls back to print-to-PDF with optimized CSS.
 */

import { jsPDF } from 'jspdf';
import { PitchDeckOutput, Slide } from '../types';

interface PDFExportOptions {
  includeNotes?: boolean;
  companyName?: string;
}

/**
 * Generate a PDF from the pitch deck
 */
export async function exportDeckToPDF(
  deck: PitchDeckOutput['deck'],
  options: PDFExportOptions = {}
): Promise<Blob> {
  const { includeNotes = false, companyName = 'Pitch Deck' } = options;
  
  // Create PDF in landscape (16:9 aspect ratio approximation)
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [297, 167], // Approximately 16:9
  });
  
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  
  deck.slides.forEach((slide, index) => {
    if (index > 0) {
      pdf.addPage();
    }
    
    renderSlideToPDF(pdf, slide, {
      pageWidth,
      pageHeight,
      margin,
      contentWidth,
      includeNotes,
      companyName,
      slideNumber: index + 1,
      totalSlides: deck.slides.length,
    });
  });
  
  return pdf.output('blob');
}

interface RenderOptions {
  pageWidth: number;
  pageHeight: number;
  margin: number;
  contentWidth: number;
  includeNotes: boolean;
  companyName: string;
  slideNumber: number;
  totalSlides: number;
}

function renderSlideToPDF(pdf: jsPDF, slide: Slide, opts: RenderOptions) {
  const { margin, pageWidth, pageHeight, contentWidth, includeNotes, companyName, slideNumber, totalSlides } = opts;
  
  let yOffset = margin;
  
  // Title
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text(slide.title, margin, yOffset + 8);
  yOffset += 20;
  
  // Bullets
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'normal');
  
  slide.bullets.forEach((bullet, i) => {
    const bulletText = `• ${bullet}`;
    const lines = pdf.splitTextToSize(bulletText, contentWidth);
    
    lines.forEach((line: string) => {
      if (yOffset < pageHeight - 30) {
        pdf.text(line, margin, yOffset);
        yOffset += 7;
      }
    });
    
    yOffset += 3; // Extra space between bullets
  });
  
  // Speaker notes (if enabled)
  if (includeNotes && slide.speaker_notes.length > 0) {
    yOffset += 10;
    
    if (yOffset < pageHeight - 40) {
      pdf.setFontSize(10);
      pdf.setTextColor(128, 128, 128);
      pdf.text('Speaker Notes:', margin, yOffset);
      yOffset += 6;
      
      slide.speaker_notes.forEach(note => {
        if (yOffset < pageHeight - 20) {
          const noteLines = pdf.splitTextToSize(`💡 ${note}`, contentWidth);
          noteLines.forEach((line: string) => {
            if (yOffset < pageHeight - 20) {
              pdf.text(line, margin, yOffset);
              yOffset += 5;
            }
          });
        }
      });
      
      pdf.setTextColor(0, 0, 0);
    }
  }
  
  // Footer
  pdf.setFontSize(8);
  pdf.setTextColor(150, 150, 150);
  pdf.text(companyName, margin, pageHeight - 8);
  pdf.text(`${slideNumber} / ${totalSlides}`, pageWidth - margin - 15, pageHeight - 8);
  pdf.setTextColor(0, 0, 0);
}

/**
 * Trigger browser print dialog with optimized print CSS
 * Fallback when jsPDF doesn't work well
 */
export function triggerPrintToPDF() {
  // Add print styles
  const printStyles = document.createElement('style');
  printStyles.id = 'print-deck-styles';
  printStyles.textContent = `
    @media print {
      @page {
        size: 16in 9in landscape;
        margin: 0;
      }
      
      body * {
        visibility: hidden;
      }
      
      .deck-print-container,
      .deck-print-container * {
        visibility: visible;
      }
      
      .deck-print-container {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
      
      .deck-print-slide {
        page-break-after: always;
        width: 100vw;
        height: 100vh;
        display: flex;
        flex-direction: column;
        padding: 48px;
        box-sizing: border-box;
      }
      
      .deck-print-slide:last-child {
        page-break-after: auto;
      }
      
      .no-print {
        display: none !important;
      }
    }
  `;
  
  document.head.appendChild(printStyles);
  
  // Trigger print
  window.print();
  
  // Clean up after print dialog closes
  setTimeout(() => {
    const styleEl = document.getElementById('print-deck-styles');
    if (styleEl) {
      styleEl.remove();
    }
  }, 1000);
}

/**
 * Download the PDF
 */
export async function downloadDeckAsPDF(
  deck: PitchDeckOutput['deck'],
  filename: string = 'pitch-deck.pdf',
  options: PDFExportOptions = {}
): Promise<void> {
  try {
    const blob = await exportDeckToPDF(deck, options);
    
    // Create download link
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
