import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export const WelcomeScreen = ({ onStart }: WelcomeScreenProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="font-display text-4xl md:text-6xl font-bold text-foreground">
            Welcome to the
            <span className="block text-primary">ONE Signal</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto">
            Discover your entrepreneurial DNA and connect with a community that sees your potential.
          </p>
        </div>

        <div className="bg-card/50 backdrop-blur border border-border rounded-2xl p-6 md:p-8 space-y-4">
          <p className="text-foreground/80">
            This assessment takes about <strong>5-7 minutes</strong> and will help us understand:
          </p>
          <ul className="text-left space-y-2 text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              Where you are on your journey
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              Your unique strengths and superpowers
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">✓</span>
              How we can best support your growth
            </li>
          </ul>
        </div>

        <Button 
          onClick={onStart} 
          size="lg" 
          className="text-lg px-8 py-6 rounded-xl"
        >
          Begin Your Journey
          <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};
