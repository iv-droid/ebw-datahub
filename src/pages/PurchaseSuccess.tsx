import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowRight, Home } from 'lucide-react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function PurchaseSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const expertName = searchParams.get('expert') || 'the expert';
  const productName = searchParams.get('product') || 'your purchase';

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex items-center justify-center p-4">
      <UniversalNavbar />
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-6 text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-display font-bold">Purchase Successful!</h1>
            <p className="text-muted-foreground">
              Thank you for purchasing <span className="font-medium text-foreground">{productName}</span> from{' '}
              <span className="font-medium text-foreground">{expertName}</span>.
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 text-sm text-left space-y-2">
            <p className="font-medium">What happens next?</p>
            <ul className="text-muted-foreground space-y-1">
              <li>• You'll receive a confirmation email shortly</li>
              <li>• The expert will reach out within 24-48 hours</li>
              <li>• Your purchase is protected by the EBW Guarantee</li>
            </ul>
          </div>

          <div className="pt-2 space-y-3">
            <Button 
              className="w-full gap-2" 
              onClick={() => navigate('/one-board')}
            >
              Explore More Experts
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              className="w-full gap-2"
              onClick={() => navigate('/')}
            >
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </div>

          <p className="text-xs text-muted-foreground pt-2">
            Questions? Contact support@ebw.one
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
