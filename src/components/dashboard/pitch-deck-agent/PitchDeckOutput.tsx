/**
 * Pitch Deck Output Display
 * 
 * Tabbed view for Deck, One-Pager, and Email artifacts
 * Includes Canva copy functionality, template selector, and in-app deck renderer
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Presentation,
  FileText,
  Mail,
  HelpCircle,
  Copy,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Palette,
  Play,
  Eye,
} from 'lucide-react';
import { PitchDeckOutput as PitchDeckOutputType, Slide, REFINEMENT_OPTIONS, VALIDATION_OPTIONS, DeckTemplate } from './types';
import { toast } from 'sonner';
import { DeckRenderer } from './deck-renderer';

interface PitchDeckOutputProps {
  output: PitchDeckOutputType;
  onAction?: (action: string, data?: unknown) => void;
  template?: DeckTemplate;
}

export function PitchDeckOutput({ output, onAction, template = 'investor' }: PitchDeckOutputProps) {
  const [activeTab, setActiveTab] = useState('deck');
  const [expandedSlides, setExpandedSlides] = useState<Set<number>>(new Set([1]));
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [showRenderer, setShowRenderer] = useState(false);

  const toggleSlide = (slideNum: number) => {
    setExpandedSlides(prev => {
      const next = new Set(prev);
      if (next.has(slideNum)) {
        next.delete(slideNum);
      } else {
        next.add(slideNum);
      }
      return next;
    });
  };

  const copyToClipboard = async (text: string, itemId: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedItem(itemId);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const handleRefinement = (action: string) => {
    onAction?.(`REFINE_${action.toUpperCase()}`, { output });
    toast.info('Refinement coming soon — this will adjust your deck style.');
  };

  // Generate Canva-ready content for all slides with layout hints
  const generateCanvaContent = () => {
    const lines: string[] = [
      `=== ${output.meta.artifact_title} ===`,
      `Template: ${template === 'investor' ? 'Investor Deck' : 'Vision/Proof Deck'}`,
      '',
      'CANVA TEMPLATE INSTRUCTIONS:',
      '1. Open your EBW.ONE Canva template',
      '2. Copy each slide content below into the corresponding slide',
      '3. Use the LAYOUT HINT to select the right template slide',
      '4. Replace [bracketed text] with your specifics',
      '5. Add visuals as indicated',
      '',
      '---',
      '',
    ];

    output.deck.slides.forEach((slide) => {
      lines.push(`SLIDE ${slide.slide_number}: ${slide.title}`);
      lines.push(`LAYOUT: ${slide.layout_hint || 'Title + 3 bullets'}`);
      lines.push(`Goal: ${slide.goal}`);
      lines.push('');
      lines.push('CONTENT:');
      slide.bullets.forEach(b => lines.push(`• ${b}`));
      lines.push('');
      lines.push('SPEAKER NOTES:');
      slide.speaker_notes.forEach(n => lines.push(`  → ${n}`));
      lines.push('');
      if (slide.visuals_needed.length > 0) {
        lines.push(`VISUALS: ${slide.visuals_needed.join(', ')}`);
      }
      lines.push('');
      lines.push('---');
      lines.push('');
    });

    return lines.join('\n');
  };

  const handleCopyToCanva = async () => {
    const content = generateCanvaContent();
    await navigator.clipboard.writeText(content);
    toast.success('Deck content copied! Paste into your Canva template.', {
      description: 'Follow the instructions at the top of the copied content.',
      duration: 5000,
    });
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">{output.meta.artifact_title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {output.deck.slides.length} slides
              </Badge>
              {output.deck.is_vision_roadmap_mode && (
                <Badge variant="secondary" className="text-xs">
                  Vision Deck
                </Badge>
              )}
              {output.deck.has_cfo_integration && (
                <Badge className="text-xs bg-green-500/10 text-green-700 border-green-500/20">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  CFO Integrated
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => setShowRenderer(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <Play className="h-4 w-4 mr-1" />
              Preview Deck
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopyToCanva}>
              <Palette className="h-4 w-4 mr-1" />
              Copy to Canva
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        </div>

        {/* In-app Deck Renderer Modal */}
        {showRenderer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background"
          >
            <DeckRenderer 
              deck={output.deck} 
              onClose={() => setShowRenderer(false)} 
            />
          </motion.div>
        )}

        {/* Confidence indicator */}
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span>Confidence:</span>
          <div className="flex items-center gap-1">
            <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
              <div 
                className="h-full bg-primary" 
                style={{ width: `${output.meta.confidence_mix.user_provided * 100}%` }}
              />
            </div>
            <span>{Math.round(output.meta.confidence_mix.user_provided * 100)}% from you</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="border-b px-4">
          <TabsList className="h-10 bg-transparent">
            <TabsTrigger value="deck" className="gap-2">
              <Presentation className="h-4 w-4" />
              Deck
            </TabsTrigger>
            <TabsTrigger value="one_pager" className="gap-2">
              <FileText className="h-4 w-4" />
              One-Pager
            </TabsTrigger>
            <TabsTrigger value="email" className="gap-2">
              <Mail className="h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="qa" className="gap-2">
              <HelpCircle className="h-4 w-4" />
              Q&A Prep
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          {/* Deck Tab */}
          <TabsContent value="deck" className="m-0 p-4 space-y-3">
            {output.deck.slides.map((slide) => (
              <SlideCard
                key={slide.slide_number}
                slide={slide}
                isExpanded={expandedSlides.has(slide.slide_number)}
                onToggle={() => toggleSlide(slide.slide_number)}
                onCopy={(text) => copyToClipboard(text, `slide-${slide.slide_number}`)}
                isCopied={copiedItem === `slide-${slide.slide_number}`}
              />
            ))}

            {/* Refinement options */}
            <Card className="mt-6">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Refine Your Deck
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {REFINEMENT_OPTIONS.map((opt) => (
                    <Button
                      key={opt.action}
                      variant="outline"
                      size="sm"
                      onClick={() => handleRefinement(opt.action)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {VALIDATION_OPTIONS.map((opt) => (
                    <Button
                      key={opt.action}
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground"
                      onClick={() => handleRefinement(opt.action)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* One-Pager Tab */}
          <TabsContent value="one_pager" className="m-0 p-4">
            <OnePagerView 
              onePager={output.one_pager}
              onCopy={(text) => copyToClipboard(text, 'one-pager')}
            />
          </TabsContent>

          {/* Email Tab */}
          <TabsContent value="email" className="m-0 p-4">
            <EmailView 
              email={output.investor_email}
              onCopy={(text, id) => copyToClipboard(text, id)}
              copiedItem={copiedItem}
            />
          </TabsContent>

          {/* Q&A Tab */}
          <TabsContent value="qa" className="m-0 p-4">
            <QAView 
              questions={output.investor_questions || []}
              recommendations={output.recommendations || []}
            />
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}

// =========================================
// Sub-components
// =========================================

function SlideCard({ 
  slide, 
  isExpanded, 
  onToggle,
  onCopy,
  isCopied,
}: { 
  slide: Slide; 
  isExpanded: boolean; 
  onToggle: () => void;
  onCopy: (text: string) => void;
  isCopied: boolean;
}) {
  const slideText = [
    slide.title,
    ...slide.bullets,
    '',
    'Speaker Notes:',
    ...slide.speaker_notes,
  ].join('\n');

  return (
    <motion.div layout>
      <Card className="overflow-hidden">
        <button
          onClick={onToggle}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
              {slide.slide_number}
            </div>
            <div>
              <h4 className="font-medium">{slide.title}</h4>
              <p className="text-xs text-muted-foreground">{slide.goal}</p>
            </div>
          </div>
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t"
          >
            <div className="p-4 space-y-4">
              {/* Bullets */}
              <div>
                <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Content
                </h5>
                <ul className="space-y-1">
                  {slide.bullets.map((bullet, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Speaker Notes */}
              {slide.speaker_notes.length > 0 && (
                <div>
                  <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Speaker Notes
                  </h5>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {slide.speaker_notes.map((note, i) => (
                      <li key={i}>💡 {note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Visuals, Layout & Data */}
              <div className="flex flex-col gap-1 text-xs">
                {slide.layout_hint && (
                  <div>
                    <span className="text-muted-foreground">Layout: </span>
                    <span className="font-medium">{slide.layout_hint}</span>
                  </div>
                )}
                {slide.visuals_needed.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">Visuals: </span>
                    <span>{slide.visuals_needed.join(', ')}</span>
                  </div>
                )}
                {slide.data_dependencies.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">Data: </span>
                    <span>{slide.data_dependencies.join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Copy button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCopy(slideText)}
                className="text-xs"
              >
                {isCopied ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    Copy slide content
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
}

function OnePagerView({ 
  onePager, 
  onCopy 
}: { 
  onePager: PitchDeckOutputType['one_pager'];
  onCopy: (text: string) => void;
}) {
  const fullText = `
${onePager.headline}
${onePager.one_liner}

PROBLEM
${onePager.problem}

SOLUTION
${onePager.solution}

TRACTION
${onePager.traction_proof.join('\n')}

MARKET
${onePager.market_snapshot}

BUSINESS MODEL
${onePager.business_model}

THE ASK
Raising: ${onePager.raise_amount}
${onePager.use_of_funds.map(u => `• ${u}`).join('\n')}
  `.trim();

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        {/* Header */}
        <div className="text-center border-b pb-4">
          <h2 className="text-2xl font-bold">{onePager.headline}</h2>
          <p className="text-muted-foreground mt-1">{onePager.one_liner}</p>
        </div>

        {/* Sections */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">
              Problem
            </h3>
            <p className="text-sm">{onePager.problem}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">
              Solution
            </h3>
            <p className="text-sm">{onePager.solution}</p>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">
            Traction
          </h3>
          <div className="flex flex-wrap gap-2">
            {onePager.traction_proof.map((proof, i) => (
              <Badge key={i} variant="secondary">{proof}</Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">
              Market
            </h3>
            <p className="text-sm">{onePager.market_snapshot}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-2">
              Business Model
            </h3>
            <p className="text-sm">{onePager.business_model}</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Raising: {onePager.raise_amount}</h3>
              {onePager.use_of_funds.length > 0 && (
                <p className="text-sm text-muted-foreground mt-1">
                  Use of funds: {onePager.use_of_funds.join(' • ')}
                </p>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => onCopy(fullText)}>
              <Copy className="h-4 w-4 mr-1" />
              Copy
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmailView({ 
  email,
  onCopy,
  copiedItem,
}: { 
  email: PitchDeckOutputType['investor_email'];
  onCopy: (text: string, id: string) => void;
  copiedItem: string | null;
}) {
  return (
    <div className="space-y-6">
      {/* Subject Lines */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Subject Line Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {email.subject_lines.map((subject, i) => (
            <div 
              key={i}
              className="flex items-center justify-between p-2 rounded bg-muted/50"
            >
              <span className="text-sm">{subject}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCopy(subject, `subject-${i}`)}
              >
                {copiedItem === `subject-${i}` ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Short Email */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center justify-between">
            Short Email (Quick intro)
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy(email.short_email, 'short-email')}
            >
              {copiedItem === 'short-email' ? 'Copied!' : 'Copy'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-sm whitespace-pre-wrap font-sans">{email.short_email}</pre>
        </CardContent>
      </Card>

      {/* Medium Email */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center justify-between">
            Medium Email (More detail)
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy(email.medium_email, 'medium-email')}
            >
              {copiedItem === 'medium-email' ? 'Copied!' : 'Copy'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-sm whitespace-pre-wrap font-sans">{email.medium_email}</pre>
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="p-4 rounded-lg bg-muted/50 border border-dashed">
        <p className="text-sm text-muted-foreground">
          <strong>Don't forget:</strong> Replace {email.cta_placeholder} with your actual scheduling link (Calendly, Cal.com, etc.)
        </p>
      </div>
    </div>
  );
}

function QAView({ 
  questions, 
  recommendations 
}: { 
  questions: string[];
  recommendations: string[];
}) {
  return (
    <div className="space-y-6">
      {/* Investor Questions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <HelpCircle className="h-4 w-4" />
            Questions Investors Will Ask
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {questions.map((q, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                  {i + 1}
                </span>
                {q}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Recommendations to Strengthen Your Deck
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-amber-500 mt-0.5">→</span>
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
