import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Heart, Gift, ArrowRight, Users } from 'lucide-react';

const SponsorSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tier = searchParams.get('tier') || 'GOLD';
  const count = parseInt(searchParams.get('count') || '1');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const tierColors = {
    GOLD: 'from-yellow-500 to-amber-600',
    ROSE: 'from-rose-500 to-pink-600',
    BLACK: 'from-gray-700 to-gray-900',
  };

  const tierColor = tierColors[tier as keyof typeof tierColors] || tierColors.GOLD;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <UniversalNavbar />
      <div className="max-w-lg w-full text-center">
        <div className={`w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r ${tierColor} flex items-center justify-center`}>
          <Heart className="h-10 w-10 text-white" />
        </div>

        <h1 className="text-3xl font-bold mb-4">
          You're Amazing! 💝
        </h1>

        <p className="text-xl text-muted-foreground mb-6">
          Your sponsorship of <span className="font-semibold text-foreground">{count}</span>{' '}
          <span className="font-semibold text-foreground">{tier}</span> membership{count > 1 ? 's' : ''} is complete!
        </p>

        <div className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 rounded-xl p-6 mb-8 border border-rose-200 dark:border-rose-800">
          <Gift className="h-8 w-8 text-rose-500 mx-auto mb-3" />
          <h3 className="font-semibold text-lg mb-2">What happens next?</h3>
          <ul className="text-sm text-muted-foreground space-y-2 text-left max-w-sm mx-auto">
            <li className="flex items-start gap-2">
              <span className="text-rose-500">✓</span>
              Each recipient will receive an email with their exclusive membership access
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500">✓</span>
              They'll see your name (or "Anonymous" if you chose privacy)
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500">✓</span>
              Your personal message will be included
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500">✓</span>
              A copy of the sponsorship details has been sent to iv@ingridvanderveldt.com
            </li>
          </ul>
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          Thank you for investing in {count > 1 ? 'their' : "someone's"} growth journey. 
          Your generosity helps build stronger entrepreneurs and a better world.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => navigate('/pricing')}
            variant="outline"
            className="gap-2"
          >
            <Users className="h-4 w-4" />
            Sponsor More
          </Button>
          <Button
            onClick={() => navigate('/dashboard')}
            className="gap-2"
          >
            Go to Dashboard
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SponsorSuccess;
