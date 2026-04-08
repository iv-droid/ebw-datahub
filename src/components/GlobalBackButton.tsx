import { useLocation } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function GlobalBackButton() {
  const location = useLocation();
  const handleBack = useSafeBackNavigation();

  const isEmbed = new URLSearchParams(window.location.search).get('embed') === 'true';

  // Hide on home page or in embed mode
  if (location.pathname === '/' || isEmbed) return null;


  return (
    <div className="container mx-auto px-4 pt-4 pb-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleBack}
        className="gap-2 text-muted-foreground hover:text-foreground font-montserrat text-sm"
        aria-label="Go back"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Button>
    </div>
  );
}
