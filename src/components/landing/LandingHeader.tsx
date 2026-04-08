import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import OneSignal from "@/components/OneSignal";

const navigationItems = [
  { label: "START HERE", href: "/discover" },
  { label: "CUSTOMIZED PLAN", href: "/customized-plan" },
  { label: "7-STEPS", href: "/a-bridge" },
  { label: "CREATE", href: "/sampledashboard" },
  { label: "PRICING", href: "/pricing" },
  { label: "COMMUNITY", href: "/events" },
];

const LandingHeader = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50 shadow-sm">
      <div className="container mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <OneSignal size="sm" />
            <div className="flex flex-col">
              <span className="text-lg font-montserrat tracking-tight leading-tight">
                <span className="font-bold text-primary">EBW</span>
                <span className="font-light text-foreground">ONE</span>
              </span>
              <span className="text-[8px] text-muted-foreground leading-none">
                Powered by EBW Networks
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-3 ml-auto mr-4">
            {navigationItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="text-[10px] font-light font-montserrat text-foreground hover:text-primary transition-colors tracking-wide whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="text-[11px]">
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
            onClick={() => setIsOpen(!isOpen)}
            className="sm:hidden p-2 text-foreground"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="sm:hidden border-t border-border bg-background mt-2">
            <nav className="flex flex-col py-4">
              {navigationItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-foreground hover:text-primary hover:bg-muted/50 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 px-4 pt-4 border-t border-border mt-2">
                <Link to="/auth" onClick={() => setIsOpen(false)}>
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

export default LandingHeader;
