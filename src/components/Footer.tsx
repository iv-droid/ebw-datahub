import { Link } from "react-router-dom";
import { SecurityBadges } from "./SecurityBadges";

interface FooterProps {
  variant?: "light" | "dark";
}

const Footer = ({ variant = "light" }: FooterProps) => {
  const isLight = variant === "light";
  
  const communityLinks: Array<{ label: string; href: string; external: boolean }> = [
    { label: "Events", href: "/events", external: false },
    { label: "Newsletter", href: "/weekly-spark", external: false },
  ];

  const resourceLinks: Array<{ label: string; to: string }> = [
    { label: "Dream Team Agents", to: "/agents" },
    { label: "ONESIGNAL & ONEBADGE", to: "/about-us" },
    { label: "ONEBLUEPRINT", to: "/assessment/prep" },
    { label: "ONEBOARD", to: "/one-board" },
    { label: "ONELOVE Dashboard", to: "/sampledashboard" },
    { label: "GoBANXX", to: "/banxx" },
    { label: "Whitepapers", to: "/whitepapers" },
  ];

  const companyLinks: Array<{ label: string; to?: string; href?: string; external?: boolean }> = [
    { label: "About", to: "/about-us" },
    { label: "Investors", to: "/investors" },
    { label: "Data Security", to: "/data-security" },
    { label: "Data Privacy", to: "/data-privacy" },
    { label: "Contact", href: "mailto:info@ebw.one", external: true },
  ];

  const contactInfo = {
    company: "EBW Worldwide",
    location: "Austin, TX",
    email: "info@ebw.one",
  };

  const legalLinks: Array<{ label: string; href: string; external: boolean }> = [
    { label: "Privacy", href: "/privacy", external: false },
    { label: "Terms", href: "/terms", external: false },
    { label: "Cookies", href: "/privacy#cookies", external: false },
  ];

  // Color classes based on variant
  const bgClass = isLight ? "bg-gray-50" : "bg-gray-900";
  const textClass = isLight ? "text-foreground" : "text-white";
  const mutedClass = isLight ? "text-muted-foreground" : "text-gray-400";
  const headingClass = isLight ? "text-foreground" : "text-white";
  const hoverClass = isLight ? "hover:text-foreground" : "hover:text-white";
  const borderClass = isLight ? "border-border" : "border-gray-800";

  return (
    <footer className={`${bgClass} ${textClass}`}>
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex flex-col mb-4">
              <div className="flex items-center gap-0.5">
                <span className={`font-montserrat font-bold text-xl ${headingClass}`}>EBW</span>
                <span className={`font-montserrat font-light text-xl ${isLight ? 'text-foreground/80' : 'text-white/80'}`}>ONE</span>
              </div>
            </div>
            <p className={`${mutedClass} text-sm font-bold`}>
              Building the Final Frontier of the Global Economy.
            </p>
          </div>

          {/* Community Column */}
          <div>
            <h4 className={`font-semibold mb-4 ${headingClass}`}>Community</h4>
            <ul className={`space-y-2 text-sm ${mutedClass}`}>
              {communityLinks.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a href={link.href} className={`${hoverClass} transition-colors`}>
                      {link.label}
                    </a>
                  ) : (
                    <Link to={link.href} className={`${hoverClass} transition-colors`}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className={`font-semibold mb-4 ${headingClass}`}>Resources</h4>
            <ul className={`space-y-2 text-sm ${mutedClass}`}>
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className={`${hoverClass} transition-colors`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className={`font-semibold mb-4 ${headingClass}`}>Company</h4>
            <ul className={`space-y-2 text-sm ${mutedClass}`}>
              {companyLinks.map((link) => (
                <li key={link.label}>
                  {link.to ? (
                    <Link to={link.to} className={`${hoverClass} transition-colors`}>
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className={`${hoverClass} transition-colors`}>
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 className={`font-semibold mb-4 ${headingClass}`}>Legal</h4>
            <ul className={`space-y-2 text-sm ${mutedClass}`}>
              {legalLinks.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a href={link.href} className={`${hoverClass} transition-colors`}>
                      {link.label}
                    </a>
                  ) : (
                    <Link to={link.href} className={`${hoverClass} transition-colors`}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Security Trust Badges */}
        <div className={`mt-12 pt-8 border-t ${borderClass}`}>
          <SecurityBadges variant={variant} />
        </div>
      </div>

      {/* Bottom Bar */}
      <div className={`border-t ${borderClass}`}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className={`text-sm ${mutedClass}`}>
              © {new Date().getFullYear()} EBW2020. All rights reserved.
            </p>
            <div className={`flex gap-6 text-sm ${mutedClass}`}>
              <a href="https://twitter.com/ebwone" target="_blank" rel="noopener noreferrer" className={`${hoverClass} transition-colors`}>
                Twitter
              </a>
              <a href="https://linkedin.com/company/ebwone" target="_blank" rel="noopener noreferrer" className={`${hoverClass} transition-colors`}>
                LinkedIn
              </a>
              <a href="https://youtube.com/@ebwone" target="_blank" rel="noopener noreferrer" className={`${hoverClass} transition-colors`}>
                YouTube
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
export default Footer;
