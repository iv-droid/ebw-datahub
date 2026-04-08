import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, Database, Eye, Lock, UserCheck, Mail } from 'lucide-react';
import Footer from '@/components/Footer';

export default function PrivacyPolicy() {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sections = [
    {
      icon: Database,
      title: "Information We Collect",
      content: [
        "**Account Information**: Name, email address, and password when you create an account.",
        "**Profile Data**: Business information, industry, location, and professional details you provide.",
        "**Assessment Data**: Responses to our proprietary assessments to personalize your experience.",
        "**Financial Data**: Transaction history and wallet activity (payment details are processed securely by Stripe).",
        "**Usage Data**: How you interact with our platform, including pages visited and features used.",
        "**Device Information**: Browser type, IP address, and device identifiers for security and analytics."
      ]
    },
    {
      icon: Eye,
      title: "How We Use Your Information",
      content: [
        "Provide and personalize our services to your needs.",
        "Process transactions and manage your wallet.",
        "Match you with relevant network members and opportunities.",
        "Send accountability reminders and platform notifications.",
        "Improve our platform and develop new features.",
        "Protect against fraud and ensure platform security."
      ]
    },
    {
      icon: Lock,
      title: "Data Security",
      content: [
        "All data is encrypted in transit using TLS 1.3.",
        "Data at rest is encrypted using AES-256 encryption.",
        "Row Level Security (RLS) ensures users only access their own data.",
        "Regular security audits and penetration testing.",
        "Access controls limit employee access to sensitive data.",
        "Daily automated backups with point-in-time recovery."
      ]
    },
    {
      icon: UserCheck,
      title: "Your Rights (GDPR & CCPA)",
      content: [
        "**Right to Access**: Request a copy of all personal data we hold about you.",
        "**Right to Export**: Download your data in a portable JSON format from your Profile settings.",
        "**Right to Rectification**: Update or correct your personal information at any time.",
        "**Right to Erasure**: Request deletion of your account and associated data.",
        "**Right to Object**: Opt out of marketing communications and data processing for certain purposes.",
        "**Right to Restrict**: Limit how we process your data in certain circumstances."
      ]
    },
    {
      icon: Shield,
      title: "Data Sharing",
      content: [
        "We do **not** sell your personal data to third parties.",
        "**Stripe**: Payment processing (only transaction data necessary for payments).",
        "**Resend**: Email delivery (only email addresses for transactional emails).",
        "**Analytics**: Aggregated, anonymized usage data for platform improvement.",
        "**Legal Requirements**: We may disclose data if required by law or to protect our rights.",
        "Network connections see only your public profile information you choose to share."
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <UniversalNavbar />
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-display font-bold text-xl">Privacy Policy</h1>
            <p className="text-xs text-muted-foreground">Last updated: January 2026</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 max-w-4xl">
        {/* Introduction */}
        <div className="mb-12">
          <p className="text-lg text-muted-foreground leading-relaxed">
            At EBW ONE, we take your privacy seriously. This policy explains how we collect, 
            use, protect, and share your personal information when you use our platform.
          </p>
          <p className="text-muted-foreground mt-4">
            EBW Networks ("we", "us", "our") owns and operates the EBW ONE platform. 
            By using our services, you agree to the collection and use of information in accordance with this policy.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {sections.map((section, index) => (
            <section key={index} className="glass-card p-6 md:p-8">
              <h2 className="font-display font-semibold text-xl mb-4 flex items-center gap-3">
                <section.icon className="w-6 h-6 text-primary" />
                {section.title}
              </h2>
              <ul className="space-y-3">
                {section.content.map((item, i) => (
                  <li key={i} className="text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1.5">•</span>
                    <span dangerouslySetInnerHTML={{ 
                      __html: item.replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground">$1</strong>') 
                    }} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Cookies Section */}
        <section className="glass-card p-6 md:p-8 mt-10">
          <h2 className="font-display font-semibold text-xl mb-4">Cookies & Tracking</h2>
          <p className="text-muted-foreground mb-4">
            We use essential cookies to keep you logged in and remember your preferences (like sidebar state). 
            We do not use third-party advertising cookies.
          </p>
          <ul className="space-y-2 text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1.5">•</span>
              <span><strong className="text-foreground">Essential Cookies</strong>: Required for authentication and core functionality.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1.5">•</span>
              <span><strong className="text-foreground">Preference Cookies</strong>: Remember your settings (theme, sidebar state).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1.5">•</span>
              <span><strong className="text-foreground">Analytics</strong>: Anonymized usage data to improve our platform.</span>
            </li>
          </ul>
        </section>

        {/* Data Retention */}
        <section className="glass-card p-6 md:p-8 mt-10">
          <h2 className="font-display font-semibold text-xl mb-4">Data Retention</h2>
          <p className="text-muted-foreground mb-4">
            We retain your data for as long as your account is active or as needed to provide services:
          </p>
          <ul className="space-y-2 text-muted-foreground">
            <li>• <strong className="text-foreground">Account Data</strong>: Until account deletion + 30 days</li>
            <li>• <strong className="text-foreground">Transaction Records</strong>: 7 years (legal/tax requirements)</li>
            <li>• <strong className="text-foreground">Logs & Analytics</strong>: 90 days</li>
            <li>• <strong className="text-foreground">Backups</strong>: 30 days rolling</li>
          </ul>
        </section>

        {/* Contact */}
        <section className="glass-card p-6 md:p-8 mt-10 bg-primary/5 border-primary/20">
          <h2 className="font-display font-semibold text-xl mb-4 flex items-center gap-3">
            <Mail className="w-6 h-6 text-primary" />
            Contact Us
          </h2>
          <p className="text-muted-foreground mb-4">
            For privacy-related questions, data requests, or concerns:
          </p>
          <div className="space-y-2">
            <p><strong className="text-foreground">Email:</strong> <a href="mailto:privacy@ebw.one" className="text-primary hover:underline">privacy@ebw.one</a></p>
            <p><strong className="text-foreground">Data Export:</strong> Available in your <a href="/profile" className="text-primary hover:underline">Profile Settings</a></p>
          </div>
        </section>

        {/* Back to top */}
        <div className="mt-12 text-center">
          <Button variant="outline" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to Top
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
