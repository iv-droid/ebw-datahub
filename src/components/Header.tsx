import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import OneSignal from "@/components/OneSignal";

interface HeaderProps {
  variant?: "dark" | "light";
}

// Standardized navigation items
const navigationItems = [
  { label: "START HERE", href: "/discover" },
  { label: "ONE U.", href: "/a-bridge" },
  { label: "ENTERPRISE", href: "/enterprise" },
  { label: "CREATE", href: "/sampledashboard" },
  { label: "PRICING", href: "/pricing" },
  { label: "COMMUNITY", href: "/events" },
];

const Header = ({ variant = "light" }: HeaderProps) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDark = variant === "dark";

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 ${isDark ? 'bg-background/80' : 'bg-background/95'} backdrop-blur-md border-b border-border/50 shadow-sm`}>
      <div className="container mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <OneSignal size="sm" />
            <div className="flex flex-col">
              <span className="text-lg font-montserrat tracking-tight leading-tight">
                <span className={`font-bold ${isDark ? 'text-white' : 'text-primary'}`}>EBW</span>
                <span className={`font-light ${isDark ? 'text-white/80' : 'text-foreground'}`}>ONE</span>
              </span>
              <span className={`text-[8px] ${isDark ? 'text-white/50' : 'text-muted-foreground'} leading-none`}>
                Powered by EBW Networks
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-3 ml-auto mr-4">
            {navigationItems.map((item) => {
              const isActive = currentPath === item.href;
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`text-[10px] font-light font-montserrat tracking-wide whitespace-nowrap transition-colors ${
                    isActive
                      ? isDark ? "text-white font-medium" : "text-primary font-medium"
                      : isDark ? "text-white/70 hover:text-white" : "text-foreground hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <Link to="/auth">
              <Button 
                variant="ghost" 
                size="sm" 
                className={`text-[11px] ${isDark ? 'text-white/70 hover:text-white hover:bg-white/10' : ''}`}
              >
                Sign In
              </Button>
            </Link>
            <Link to="/assessment/lite">
              <Button size="sm" className="text-[11px]">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`sm:hidden p-2 ${isDark ? 'text-white' : 'text-foreground'}`}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className={`sm:hidden border-t border-border ${isDark ? 'bg-background/95' : 'bg-background'} mt-2`}>
            <nav className="flex flex-col py-4">
              {navigationItems.map((item) => {
                const isActive = currentPath === item.href;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? isDark ? "text-white bg-white/10" : "text-primary bg-muted/50"
                        : isDark ? "text-white/80 hover:text-white hover:bg-white/5" : "text-foreground hover:text-primary hover:bg-muted/50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="flex flex-col gap-2 px-4 pt-4 border-t border-border mt-2">
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/assessment/lite">
                  <Button className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
