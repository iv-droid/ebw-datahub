import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Gift, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from '@/components/Footer';

export default function GiftCardSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const amount = searchParams.get('amount');
  const recipient = searchParams.get('recipient');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-white">
      <UniversalNavbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <div className="bg-white rounded-2xl shadow-xl p-10 border border-rose-100">
            <div className="w-20 h-20 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Gift className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-3xl font-bold font-montserrat mb-4">
              Thank You for Your Purchase!
            </h1>
            
            <p className="text-xl text-muted-foreground mb-2">
              Your <span className="font-semibold text-rose-600">${amount} BANXX Gift Card</span> 
              {recipient && <> for <span className="font-semibold text-foreground">{decodeURIComponent(recipient)}</span></>} has been purchased successfully.
            </p>
            
            <p className="text-muted-foreground mb-4">
              The recipient will receive an email with their gift card code and redemption instructions.
            </p>

            <p className="text-sm text-muted-foreground mb-8">
              They can redeem it at{' '}
              <span className="font-mono text-rose-600">ebw.one/redeem-gift-card</span>
            </p>

            <div className="bg-rose-50 rounded-xl p-6 mb-8">
              <p className="text-sm text-rose-700">
                <span className="animate-[pulse_1s_ease-in-out_infinite] inline-block mr-2">❤️</span>
                The gift of personalized access to opportunity is the gift that keeps on giving.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => navigate('/')} variant="outline" className="gap-2">
                <Home className="w-4 h-4" />
                Go Home
              </Button>
              <Button onClick={() => navigate('/pricing')} className="gap-2 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700">
                Buy Another Gift Card
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
