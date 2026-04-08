import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MentorMessage } from './MentorMessage';
import { OptionCard } from './OptionCard';
import { ScreenHeader } from './ScreenHeader';
import { pathQuestions } from '@/data/assessmentQuestions';
import { PathSelection } from '@/types/assessment';

interface PathSelectionScreenProps {
  onComplete: (path: PathSelection) => void;
  onBack: () => void;
}

type PathStep = 'journey' | 'mindset' | 'whyHere' | 'focus';

export const PathSelectionScreen = ({ onComplete, onBack }: PathSelectionScreenProps) => {
  const [step, setStep] = useState<PathStep>('journey');
  const [selections, setSelections] = useState<Partial<PathSelection>>({});
  const [whyHereSelections, setWhyHereSelections] = useState<string[]>([]);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState('');

  const currentQuestion = pathQuestions[step];
  const isMultiSelect = step === 'whyHere';

  const stepOrder: PathStep[] = ['journey', 'mindset', 'whyHere', 'focus'];
  const currentStepIndex = stepOrder.indexOf(step);
  const baseStep = 2; // Starting step in overall flow

  const handleSelect = (value: string) => {
    if (isMultiSelect) {
      if (value === 'other') {
        setShowOtherInput(!showOtherInput);
        if (showOtherInput) {
          setWhyHereSelections(prev => prev.filter(v => !v.startsWith('other:')));
          setOtherText('');
        }
        return;
      }

      if (value === 'all_above') {
        const allIds = currentQuestion.options
          .filter(o => o.id !== 'other' && o.id !== 'all_above')
          .map(o => o.id);
        setWhyHereSelections(allIds);
        return;
      }

      setWhyHereSelections(prev => 
        prev.includes(value) 
          ? prev.filter(v => v !== value)
          : [...prev, value]
      );
    } else {
      setSelections(prev => ({ ...prev, [step]: value }));
      
      setTimeout(() => {
        if (currentStepIndex < stepOrder.length - 1) {
          setStep(stepOrder[currentStepIndex + 1]);
        }
      }, 400);
    }
  };

  const handleContinue = () => {
    if (step === 'whyHere') {
      let finalSelections = [...whyHereSelections];
      if (showOtherInput && otherText.trim()) {
        finalSelections.push(`other:${otherText}`);
      }
      setSelections(prev => ({ ...prev, whyHere: finalSelections }));
      setStep('focus');
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setStep(stepOrder[currentStepIndex - 1]);
    } else {
      onBack();
    }
  };

  // Check if we can complete
  if (step === 'focus' && selections.focus) {
    const finalPath: PathSelection = {
      journey: selections.journey || '',
      mindset: selections.mindset || '',
      whyHere: selections.whyHere,
      focus: selections.focus,
    };
    setTimeout(() => onComplete(finalPath), 400);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      <ScreenHeader
        currentStep={baseStep + currentStepIndex}
        totalSteps={16}
        onBack={handleBack}
        showBack={true}
      />

      <main className="flex-1 flex flex-col px-6 pb-12 max-w-2xl mx-auto w-full">
        <div className="space-y-6">
          <MentorMessage message={currentQuestion.mentorPrompt} />

          <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((option) => (
              <OptionCard
                key={option.id}
                label={option.label}
                description={option.description}
                selected={
                  isMultiSelect 
                    ? whyHereSelections.includes(option.id) || (option.id === 'other' && showOtherInput)
                    : selections[step] === option.id
                }
                onClick={() => handleSelect(option.id)}
                multiSelect={isMultiSelect}
              />
            ))}
          </div>

          {showOtherInput && (
            <div className="pt-2">
              <Input
                placeholder="Tell us more..."
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
                className="w-full"
              />
            </div>
          )}

          {isMultiSelect && (
            <Button
              onClick={handleContinue}
              disabled={whyHereSelections.length === 0}
              className="w-full"
              size="lg"
            >
              Continue
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
};
