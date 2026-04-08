import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye, Globe, CheckCircle2, Database, UserCheck, FileText, Settings } from "lucide-react";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { SecurityBadges } from "@/components/SecurityBadges";

const DataPrivacy = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sections = [
    {
      icon: Eye,
      title: "Privacy by Design",
      content: [
        "**Anonymous Mode**: Safety mode allows network participation without revealing identity.",
        "**Granular Privacy Controls**: Choose exactly what information to share with the network.",
        "**Connection Privacy**: EBW facilitates introductions without exposing contact details.",
        "**Consent Management**: Clear opt-in/opt-out controls for all data processing activities.",
        "**Privacy Settings Dashboard**: Centralized control over all your privacy preferences."
      ]
    },
    {
      icon: Database,
      title: "Data Handling & Retention",
      content: [
        "**Data Minimization**: We only collect data necessary for providing our services.",
        "**Purpose Limitation**: Your data is used only for the purposes disclosed in our Privacy Policy.",
        "**Automated Backups**: Daily encrypted backups with point-in-time recovery capability.",
        "**Data Retention Policies**: Clear retention periods with automatic deletion of obsolete data.",
        "**Secure Deletion**: When data is deleted, it's permanently removed using secure erasure methods.",
        "**Data Portability**: Export your complete data in JSON format at any time from your Profile."
      ]
    },
    {
      icon: UserCheck,
      title: "Your Rights",
      content: [
        "**Right to Access**: Request a copy of all personal data we hold about you.",
        "**Right to Rectification**: Correct any inaccurate personal data we have.",
        "**Right to Erasure**: Request deletion of your personal data ('right to be forgotten').",
        "**Right to Restrict Processing**: Limit how we use your data in certain circumstances.",
        "**Right to Data Portability**: Receive your data in a structured, machine-readable format.",
        "**Right to Object**: Object to processing of your data for specific purposes."
      ]
    },
    {
      icon: FileText,
      title: "Compliance & Regulations",
      content: [
        "**GDPR Compliant**: Full compliance with the EU General Data Protection Regulation.",
        "**CCPA Compliant**: Adherence to California Consumer Privacy Act requirements.",
        "**Data Processing Agreements**: Formal DPAs with all third-party processors.",
        "**Regular Audits**: Annual third-party privacy audits and compliance reviews.",
        "**Privacy Impact Assessments**: Conducted for all new features involving personal data.",
        "**Lawful Basis**: Clear documentation of lawful basis for all data processing activities."
      ]
    },
    {
      icon: Settings,
      title: "Control Your Data",
      content: [
        "**Privacy Settings**: Manage your privacy preferences from your account settings.",
        "**Communication Preferences**: Control what emails and notifications you receive.",
        "**Third-Party Sharing**: View and manage any third-party data sharing permissions.",
        "**Cookie Preferences**: Customize which cookies and tracking technologies we use.",
        "**Account Deletion**: Delete your account and all associated data at any time."
      ]
    }
  ];

  const commitments = [
    "Your data is never sold to third parties",
    "You maintain full control over your data",
    "Transparent practices with no hidden data collection",
    "Clear and accessible privacy policies",
    "Easy-to-use privacy controls"
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <UniversalNavbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6 -ml-2 relative z-10"
          type="button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Eye className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Data Privacy
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Your privacy is fundamental to everything we do. Learn how we protect your personal 
            information and give you control over your data.
          </p>
          <SecurityBadges />
        </div>

        {/* Privacy Commitments Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/20 rounded-xl p-6 mb-10">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Our Privacy Commitments
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {commitments.map((commitment, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span>{commitment}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Sections */}
        <div className="space-y-8">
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

        {/* Contact Section */}
        <div className="mt-12 text-center glass-card p-8">
          <Globe className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="font-display font-semibold text-xl mb-3">Questions About Privacy?</h2>
          <p className="text-muted-foreground mb-4">
            Our privacy team is available to address any concerns about how we handle your personal data.
          </p>
          <p className="text-sm text-muted-foreground">
            Contact us at <a href="mailto:privacy@ebwnetworks.com" className="text-primary hover:underline">privacy@ebwnetworks.com</a>
          </p>
        </div>

        {/* Last Updated */}
        <p className="text-center text-sm text-muted-foreground mt-8">
          Last updated: January 2026
        </p>
      </main>

      <Footer />
    </div>
  );
};

export default DataPrivacy;
