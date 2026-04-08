import { useEffect } from 'react';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { useNavigate, Link } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import {
  Shield,
  Scale,
  FileText,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  CreditCard,
  Users,
  Lock,
  Ban,
  RefreshCw,
  Gem,
} from 'lucide-react';

const Terms = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      <div className="h-16" />

      {/* Hero Section */}
      <section className="relative py-20 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container relative">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Button 
              variant="ghost" 
              onClick={handleBack}
              className="mb-6 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                Terms of Service
              </h1>
              <p className="text-xl text-muted-foreground mb-4">
                Last Updated: January 2025
              </p>
              <p className="text-lg text-muted-foreground">
                Please read these terms carefully before using the EBW.ONE platform and services.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Acceptance of Terms */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <FileText className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
                <p className="text-muted-foreground mb-4">
                  By accessing or using EBW.ONE ("Platform"), you agree to be bound by these Terms of Service ("Terms") and our <Link to="/promise" className="text-primary hover:underline">Promise & Guarantee</Link> policy. If you do not agree to these Terms, you may not access or use the Platform.
                </p>
                <p className="text-muted-foreground">
                  EBW.ONE reserves the right to modify these Terms at any time. Continued use of the Platform following any changes constitutes acceptance of those changes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Services */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <Shield className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">2. Platform Services</h2>
                <p className="text-muted-foreground mb-4">
                  EBW.ONE provides an ecosystem platform that facilitates connections between entrepreneurs, enterprises, investors, corporates, and government entities. Our services include:
                </p>
                <ul className="space-y-2 mb-4">
                  {[
                    'Membership tiers with varying access levels (FREE, GOLD, ROSE, BLACK, ENTERPRISE)',
                    'The ONE Network community and matching services',
                    'Full Assessment & ONE Blueprint certification program',
                    'BANXX credit economy for platform engagement',
                    'ONE Board marketplace for expert services',
                    'Educational content and virtual learning accelerators',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CRITICAL: Assessment Non-Refund Policy */}
      <section className="py-12 bg-orange-50 dark:bg-orange-950/20 border-y-2 border-orange-200 dark:border-orange-800">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <Gem className="h-8 w-8 text-orange-600 shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4 text-orange-800 dark:text-orange-200">
                  3. Full Assessment & ONE Blueprint — Non-Refundable Digital Deliverable
                </h2>
                <div className="bg-white dark:bg-background rounded-lg border border-orange-300 dark:border-orange-700 p-6 mb-6">
                  <p className="font-semibold text-orange-800 dark:text-orange-200 mb-4">
                    IMPORTANT: The Full Assessment & ONE Blueprint is a <strong>non-refundable</strong> digital product valued at $197.
                  </p>
                  <ul className="space-y-3">
                    {[
                      'Once you initiate or receive your personalized 40+ page ONE Blueprint, the $197 value is considered consumed.',
                      'The Full Assessment is included at no additional charge for GOLD, ROSE, and BLACK membership tiers.',
                      'For standalone Assessment purchases, the $197 fee is charged upon checkout and is non-refundable.',
                      'If you purchase a membership that includes the Assessment, and then cancel within the 14-day satisfaction period AFTER initiating or receiving your Blueprint, the $197 Assessment value will be deducted from any eligible refund.',
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-muted-foreground text-sm">
                  This policy protects the intellectual property and proprietary methodology contained within the ONE Blueprint, which is custom-generated based on your unique business profile and cannot be "returned" once delivered.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consumed Value Clause */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <Lock className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">4. Consumed Value Clause</h2>
                <p className="text-muted-foreground mb-4">
                  Certain digital products and services within the EBW.ONE ecosystem are considered "consumed" upon delivery and are therefore excluded from refund eligibility:
                </p>
                <div className="bg-muted rounded-lg p-6 mb-4">
                  <h3 className="font-semibold mb-3">Non-Refundable Items:</h3>
                  <ul className="space-y-2">
                    {[
                      'Full Assessment & ONE Blueprint ($197 value)',
                      'BANXX credits once awarded to your account',
                      'Completed ONE Board expert session bookings',
                      'Downloaded or accessed digital course materials',
                      'Event registrations within 48 hours of the event',
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Ban className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-muted-foreground">
                  By initiating any of the above services, you acknowledge that the value has been consumed and agree to the non-refundable nature of these deliverables.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Membership & Billing */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <CreditCard className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">5. Membership, Billing & Refund Policy</h2>
                
                <h3 className="font-semibold mb-3">Subscription Billing</h3>
                <ul className="space-y-2 mb-6">
                  {[
                    'Paid memberships (GOLD, ROSE, BLACK) are billed on a recurring monthly basis',
                    'Your subscription will automatically renew unless cancelled before the next billing cycle',
                    'You may cancel your subscription at any time through your account settings or by contacting support',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="font-semibold mb-3">14-Day Satisfaction Guarantee</h3>
                <p className="text-muted-foreground mb-4">
                  As outlined in our <Link to="/promise" className="text-primary hover:underline">Promise & Guarantee</Link>, new members may request a full refund within 14 days of their initial subscription purchase, subject to the following:
                </p>
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                  <p className="text-amber-800 dark:text-amber-200 text-sm">
                    <strong>Exception:</strong> If you have initiated or received your Full Assessment & ONE Blueprint during the 14-day period, the $197 Assessment value will be deducted from your refund amount. For example, if you paid $59 for GOLD membership and received your Blueprint, you would owe an additional $138 ($197 - $59) rather than receive a refund.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* User Conduct */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <Users className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">6. User Conduct & Community Standards</h2>
                <p className="text-muted-foreground mb-4">
                  By using EBW.ONE, you agree to:
                </p>
                <ul className="space-y-2 mb-6">
                  {[
                    'Provide accurate, current, and complete information during registration and profile creation',
                    'Maintain the confidentiality of your account credentials',
                    'Engage professionally and respectfully with other members',
                    'Not misrepresent your identity, credentials, or business information',
                    'Not use the Platform for illegal, fraudulent, or harmful purposes',
                    'Not spam, harass, or send unsolicited communications to other members',
                    'Respect the intellectual property rights of EBW.ONE and other users',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground">
                  Violation of these standards may result in account suspension or termination without refund.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANXX Credits */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <RefreshCw className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">7. BANXX Credit Economy</h2>
                <p className="text-muted-foreground mb-4">
                  BANXX credits are a platform engagement currency used within the EBW.ONE ecosystem:
                </p>
                <ul className="space-y-2 mb-4">
                  {[
                    'Credits are earned through platform activity (referrals, engagement, sales)',
                    'Credits can be used for premium features, boosts, and services including the Full Assessment',
                    'Credits have no cash value and cannot be exchanged for currency',
                    'Earned credits are non-refundable once awarded to your account',
                    'EBW.ONE reserves the right to modify credit earning rates and redemption values',
                    'Unused credits may expire after 12 months of account inactivity',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Intellectual Property */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <Shield className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">8. Intellectual Property</h2>
                <p className="text-muted-foreground mb-4">
                  All content, features, and functionality of the EBW.ONE platform—including but not limited to the ONE Blueprint methodology, assessment frameworks, badge systems, and platform design—are owned by EBW.ONE and protected by intellectual property laws.
                </p>
                <p className="text-muted-foreground mb-4">
                  Your personalized ONE Blueprint is licensed to you for personal and business use only. You may not:
                </p>
                <ul className="space-y-2">
                  {[
                    'Redistribute, resell, or share your Blueprint with third parties',
                    'Copy or reproduce the assessment methodology',
                    'Use EBW.ONE branding or materials without written permission',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Ban className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Limitation of Liability */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <Scale className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">9. Limitation of Liability & Disclaimers</h2>
                <p className="text-muted-foreground mb-4">
                  As stated in our <Link to="/promise" className="text-primary hover:underline">Promise & Guarantee</Link>:
                </p>
                <ul className="space-y-2 mb-4">
                  {[
                    'EBW.ONE is a facilitator and ecosystem infrastructure provider, not a guarantor of outcomes',
                    'Participation does not guarantee business success, investment returns, or specific results',
                    'EBW.ONE is not a broker-dealer, investment adviser, or fiduciary',
                    'All investment and business decisions are made independently by users',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground">
                  To the maximum extent permitted by law, EBW.ONE shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Governing Law */}
      <section className="py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-4 mb-6">
              <FileText className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-4">10. Governing Law & Dispute Resolution</h2>
                <p className="text-muted-foreground mb-4">
                  These Terms shall be governed by and construed in accordance with the laws of the State of Delaware, United States, without regard to its conflict of law provisions.
                </p>
                <p className="text-muted-foreground">
                  Any disputes arising from these Terms or your use of the Platform shall be resolved through binding arbitration in accordance with the rules of the American Arbitration Association, unless you opt out within 30 days of account creation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-12 bg-primary text-primary-foreground">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Questions About These Terms?</h2>
            <p className="text-lg opacity-90 mb-8">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <div className="space-y-2 mb-8">
              <p className="font-semibold">EBW.ONE Legal Team</p>
              <p className="opacity-90">Email: legal@ebw.one</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild
                variant="secondary"
                size="lg"
              >
                <Link to="/promise">View Our Promise</Link>
              </Button>
              <Button 
                asChild
                variant="outline"
                size="lg"
                className="bg-transparent border-white text-white hover:bg-white/10"
              >
                <Link to="/pricing">View Pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Terms;
