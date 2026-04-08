import { useState } from 'react';
import { MentorMessage } from './MentorMessage';
import { OptionCard } from './OptionCard';
import { ScreenHeader } from './ScreenHeader';
import { assessmentQuestions } from '@/data/assessmentQuestions';
import { AssessmentAnswer } from '@/types/assessment';

interface AssessmentScreenProps {
  onComplete: (answers: AssessmentAnswer[]) => void;
  onBack: () => void;
}

export const AssessmentScreen = ({ onComplete, onBack }: AssessmentScreenProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);

  const currentQuestion = assessmentQuestions[currentQuestionIndex];
  const baseStep = 6; // Starting step after path selection

  const handleSelect = (value: number, label: string) => {
    const newAnswer: AssessmentAnswer = {
      questionId: currentQuestion.id,
      value,
      optionLabel: label,
    };

    const updatedAnswers = [...answers.filter(a => a.questionId !== currentQuestion.id), newAnswer];
    setAnswers(updatedAnswers);

    setTimeout(() => {
      if (currentQuestionIndex < assessmentQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        onComplete(updatedAnswers);
      }
    }, 400);
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else {
      onBack();
    }
  };

  const currentAnswer = answers.find(a => a.questionId === currentQuestion.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      <ScreenHeader
        currentStep={baseStep + currentQuestionIndex}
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
            {currentQuestion.options.map((option, index) => (
              <OptionCard
                key={index}
                label={option.label}
                description={option.description}
                selected={currentAnswer?.optionLabel === option.label}
                onClick={() => handleSelect(option.value, option.label)}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
