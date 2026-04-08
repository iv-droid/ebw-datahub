import { useState } from 'react';
import { MentorMessage } from './MentorMessage';
import { OptionCard } from './OptionCard';
import { ScreenHeader } from './ScreenHeader';

interface UserTypeScreenProps {
  onSelect: (userType: 'entrepreneur' | 'capitalPartner') => void;
  onBack: () => void;
}

export const UserTypeScreen = ({ onSelect, onBack }: UserTypeScreenProps) => {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (type: 'entrepreneur' | 'capitalPartner') => {
    setSelected(type);
    setTimeout(() => {
      onSelect(type);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      <ScreenHeader
        currentStep={1}
        totalSteps={16}
        onBack={onBack}
        showBack={true}
      />

      <main className="flex-1 flex flex-col px-6 pb-12 max-w-2xl mx-auto w-full">
        <div className="space-y-6">
          <MentorMessage
            message="Designed for entrepreneurs and innovators and the investors, corporations and governments seeking to find and do business together."
          />

          <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground">
            I am...
          </h2>

          <div className="space-y-3">
            <OptionCard
              label="An Entrepreneur / Innovator"
              description="Building or scaling a business, project, or venture"
              selected={selected === 'entrepreneur'}
              onClick={() => handleSelect('entrepreneur')}
            />
            <OptionCard
              label="A Capital Partner"
              description="Investor, corporate leader, or government official looking to connect"
              selected={selected === 'capitalPartner'}
              onClick={() => handleSelect('capitalPartner')}
            />
          </div>
        </div>
      </main>
    </div>
  );
};
