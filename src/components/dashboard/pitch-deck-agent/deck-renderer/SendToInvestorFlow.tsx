/**
 * SendToInvestorFlow - Post-deck preview actions
 * 
 * Provides:
 * - Generate investor email
 * - Copy email + deck link
 * - Download PDF
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Copy, 
  Download, 
  Link, 
  CheckCircle2, 
  ExternalLink,
  Sparkles,
  X,
  Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { PitchDeckOutput } from '../types';
import { downloadDeckAsPDF } from './pdfExport';

interface SendToInvestorFlowProps {
  output: PitchDeckOutput;
  isOpen: boolean;
  onClose: () => void;
  onGenerateEmail?: () => void;
}

export function SendToInvestorFlow({ 
  output, 
  isOpen, 
  onClose,
  onGenerateEmail 
}: SendToInvestorFlowProps) {
  const [activeStep, setActiveStep] = useState<'options' | 'email' | 'success'>('options');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<'short' | 'medium'>('short');
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  
  const emailContent = selectedEmail === 'short' 
    ? output.investor_email.short_email 
    : output.investor_email.medium_email;
    
  const handleCopy = async (text: string, itemId: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedItem(itemId);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedItem(null), 2000);
  };
  
  const handleDownloadPDF = async () => {
    setIsExporting(true);
    try {
      const filename = `${output.meta.artifact_title.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      await downloadDeckAsPDF(output.deck, filename, {
        companyName: output.one_pager.headline,
        includeNotes: false,
      });
      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export PDF. Try using Print to PDF instead.');
    } finally {
      setIsExporting(false);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <Card className="shadow-2xl border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Send className="h-5 w-5 text-primary" />
                </div>
                <CardTitle>Send to Investor</CardTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <AnimatePresence mode="wait">
              {activeStep === 'options' && (
                <motion.div
                  key="options"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-3"
                >
                  {/* Generate Email */}
                  <button
                    onClick={() => setActiveStep('email')}
                    className="w-full p-4 rounded-xl border border-border hover:border-primary/50 bg-background hover:bg-muted/50 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <Mail className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <span className="font-medium block">Investor Email</span>
                        <span className="text-sm text-muted-foreground">
                          Copy pre-written email draft
                        </span>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                  
                  {/* Download PDF */}
                  <button
                    onClick={handleDownloadPDF}
                    disabled={isExporting}
                    className="w-full p-4 rounded-xl border border-border hover:border-primary/50 bg-background hover:bg-muted/50 transition-all text-left group disabled:opacity-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                        <Download className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <span className="font-medium block">
                          {isExporting ? 'Generating PDF...' : 'Download PDF'}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Save deck as a PDF file
                        </span>
                      </div>
                    </div>
                  </button>
                  
                  {/* Copy One-Pager */}
                  <button
                    onClick={() => handleCopy(
                      `${output.one_pager.headline}\n\n${output.one_pager.one_liner}\n\nProblem: ${output.one_pager.problem}\n\nSolution: ${output.one_pager.solution}\n\nTraction: ${output.one_pager.traction_proof.join(', ')}\n\nRaising: ${output.one_pager.raise_amount}`,
                      'one-pager'
                    )}
                    className="w-full p-4 rounded-xl border border-border hover:border-primary/50 bg-background hover:bg-muted/50 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                        {copiedItem === 'one-pager' ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <Copy className="h-5 w-5 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <span className="font-medium block">
                          {copiedItem === 'one-pager' ? 'Copied!' : 'Copy One-Pager'}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Text summary for quick shares
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.div>
              )}
              
              {activeStep === 'email' && (
                <motion.div
                  key="email"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {/* Email type toggle */}
                  <div className="flex gap-2">
                    <Button
                      variant={selectedEmail === 'short' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedEmail('short')}
                    >
                      Short Email
                    </Button>
                    <Button
                      variant={selectedEmail === 'medium' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedEmail('medium')}
                    >
                      Detailed Email
                    </Button>
                  </div>
                  
                  {/* Subject lines */}
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Subject Options
                    </span>
                    <div className="mt-2 space-y-1">
                      {output.investor_email.subject_lines.map((subject, i) => (
                        <button
                          key={i}
                          onClick={() => handleCopy(subject, `subject-${i}`)}
                          className="w-full p-2 text-left text-sm bg-muted/50 hover:bg-muted rounded-lg transition-colors flex items-center justify-between group"
                        >
                          <span className="truncate">{subject}</span>
                          {copiedItem === `subject-${i}` ? (
                            <CheckCircle2 className="h-3 w-3 text-green-600" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Email body */}
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Email Body
                    </span>
                    <Textarea
                      value={emailContent}
                      readOnly
                      className="mt-2 h-48 text-sm"
                    />
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveStep('options')}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => {
                        handleCopy(emailContent, 'email-body');
                        setActiveStep('success');
                      }}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Email
                    </Button>
                  </div>
                </motion.div>
              )}
              
              {activeStep === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Email Copied!</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Paste it into your email client and personalize the [bracketed] sections.
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button variant="outline" onClick={onClose}>
                      Done
                    </Button>
                    <Button onClick={() => setActiveStep('options')}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      More Options
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
