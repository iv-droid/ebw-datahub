import { Link } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { SecurityBadges } from "@/components/SecurityBadges";

const HUB_URL = "https://hub.ebw.one";

const footerLinks = {
  Community: [
    { label: "Events", href: "/events" },
    { label: "Newsletter", href: "/weekly-spark" },
  ],
  Resources: [
    { label: "ONESIGNAL & ONEBADGE", href: "/about-us" },
    { label: "ONEBLUEPRINT", href: "/assessment/prep" },
    { label: "ONEBOARD", href: "/one-board" },
    { label: "ONELOVE Dashboard", href: "/sampledashboard" },
    { label: "GoBANXX", href: "/banxx" },
    { label: "Whitepapers", href: "/whitepapers" },
  ],
  Company: [
    { label: "About", href: "/about-us" },
    { label: "Investors", href: "/investors" },
    { label: "Data Security", href: "/data-security" },
    { label: "Data Privacy", href: "/data-privacy" },
    { label: "Contact", href: "mailto:info@ebw.one" },
  ],
  Legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Cookies", href: "/privacy#cookies" },
  ],
};

const contactInfo = {
  company: "EBW Worldwide",
  location: "Austin, TX",
  email: "info@ebw.one",
};

export const Footer = () => {
  const isEmbed = new URLSearchParams(window.location.search).get('embed') === 'true';
  if (isEmbed) return null;

  return (
    <footer className="bg-foreground text-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-1 mb-4">
              <span className="font-montserrat font-bold text-2xl text-background">EBW</span>
              <span className="font-montserrat font-light text-2xl text-background">ONE</span>
            </div>
            <p className="text-background/70 text-sm font-bold">
              Building the Final Frontier of the Global Economy.
            </p>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-semibold mb-4 text-background">{category}</h4>
              <ul className="space-y-2 text-sm text-background/70">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith('/') ? (
                      <Link to={link.href} className="hover:text-background transition-colors">
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className="hover:text-background transition-colors">
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Security Trust Badges */}
        <div className="mb-8 pt-8 border-t border-background/20">
          <SecurityBadges variant="dark" />
        </div>

        <Separator className="bg-background/20 mb-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-background/60">
            © {new Date().getFullYear()} EBW Networks. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-background/60">
            <a href="https://twitter.com/ebwone" target="_blank" rel="noopener noreferrer" className="hover:text-background transition-colors">
              Twitter
            </a>
            <a href="https://linkedin.com/company/ebwone" target="_blank" rel="noopener noreferrer" className="hover:text-background transition-colors">
              LinkedIn
            </a>
            <a href="https://youtube.com/@ebwone" target="_blank" rel="noopener noreferrer" className="hover:text-background transition-colors">
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
