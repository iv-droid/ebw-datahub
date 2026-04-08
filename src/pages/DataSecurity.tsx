import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield, Lock, Server, Key, FileCheck, Globe, AlertTriangle, CheckCircle2 } from "lucide-react";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { SecurityBadges } from "@/components/SecurityBadges";

const DataSecurity = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sections = [
    {
      icon: Lock,
      title: "Encryption Standards",
      content: [
        "**TLS 1.3 Encryption**: All data transmitted between your browser and our servers is protected with the latest TLS 1.3 protocol.",
        "**AES-256 Encryption at Rest**: Your stored data is encrypted using military-grade AES-256 encryption.",
        "**End-to-End Encryption**: Sensitive communications and connection requests are encrypted end-to-end.",
        "**Secure Key Management**: Encryption keys are rotated regularly and stored in hardware security modules (HSMs).",
        "**Zero-Knowledge Architecture**: For sensitive operations, we employ zero-knowledge proofs where applicable."
      ]
    },
    {
      icon: Server,
      title: "Infrastructure Security",
      content: [
        "**SOC 2 Type II Compliant Infrastructure**: Our cloud infrastructure meets rigorous security standards.",
        "**Geographic Data Residency**: Data is stored in secure data centers with redundancy across multiple regions.",
        "**DDoS Protection**: Advanced distributed denial-of-service protection safeguards platform availability.",
        "**Web Application Firewall**: All traffic is filtered through enterprise-grade WAF protection.",
        "**Intrusion Detection Systems**: 24/7 monitoring for suspicious activities and potential threats.",
        "**Regular Penetration Testing**: Third-party security firms conduct quarterly penetration tests."
      ]
    },
    {
      icon: Key,
      title: "Access Control",
      content: [
        "**Row Level Security (RLS)**: Database-level policies ensure users can only access their own data.",
        "**Role-Based Access Control**: Fine-grained permissions limit what each user can view and modify.",
        "**Multi-Factor Authentication**: Optional 2FA adds an extra layer of account protection.",
        "**Session Management**: Automatic session timeouts and secure token handling.",
        "**Employee Access Limits**: Strict internal policies govern who can access production data.",
        "**Audit Logging**: All access attempts and data modifications are logged for accountability."
      ]
    },
    {
      icon: FileCheck,
      title: "Compliance & Certifications",
      content: [
        "**SOC 2 Type II**: Our infrastructure provider maintains SOC 2 Type II certification.",
        "**PCI DSS Compliant**: Payment processing through Stripe, a Level 1 PCI Service Provider.",
        "**Regular Audits**: Annual third-party security audits and compliance reviews.",
        "**Vulnerability Management**: Continuous scanning and patching of security vulnerabilities."
      ]
    },
    {
      icon: AlertTriangle,
      title: "Incident Response",
      content: [
        "**24/7 Security Monitoring**: Continuous monitoring for security incidents and anomalies.",
        "**Incident Response Plan**: Documented procedures for rapid response to security events.",
        "**Breach Notification**: Commitment to notify affected users within 72 hours of any breach.",
        "**Regular Drills**: Security team conducts regular incident response exercises.",
        "**Post-Incident Review**: Thorough analysis and remediation following any security event."
      ]
    }
  ];

  const commitments = [
    "Your data is never sold to third parties",
    "All sensitive data is encrypted at rest and in transit",
    "You maintain full control over your data",
    "Regular security audits ensure ongoing protection",
    "Transparent practices with no hidden data collection"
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
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Data Security & Privacy
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Your trust is our foundation. Learn how we protect your data with enterprise-grade 
            security measures and industry-leading compliance standards.
          </p>
          <SecurityBadges />
        </div>

        {/* Security Commitments Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 border border-primary/20 rounded-xl p-6 mb-10">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Our Security Commitments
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

        {/* Security Sections */}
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
          <h2 className="font-display font-semibold text-xl mb-3">Questions About Security?</h2>
          <p className="text-muted-foreground mb-4">
            Our security team is available to address any concerns about how we protect your data.
          </p>
          <p className="text-sm text-muted-foreground">
            Contact us at <a href="mailto:security@ebwnetworks.com" className="text-primary hover:underline">security@ebwnetworks.com</a>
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

export default DataSecurity;
