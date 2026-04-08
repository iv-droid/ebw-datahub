import { UniversalNavbar } from '@/components/layout/UniversalNavbar';

export default function CustomizedPlan() {
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <div className="pt-20 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-montserrat font-bold">
              Your Customized Plan
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Coming soon — we'll build this page together.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
