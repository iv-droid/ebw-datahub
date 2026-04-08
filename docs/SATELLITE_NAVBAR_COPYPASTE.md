# Satellite Navbar - Copy/Paste Code

> Copy this ENTIRE file into each satellite project as `src/components/layout/SatelliteNavbar.tsx`
> Then import and use `<SatelliteNavbar />` in your pages.

---

## ARCHITECTURE NOTE

The **Hub (ebw.one)** is the canonical source for these pages:
- `/pricing` - All pricing tiers, badges, and credits
- `/promise` - EBW Guarantee and legal disclosures
- `/about`, `/enterprise`, `/get-started`

**Satellites** should link to the Hub for these routes. The only exception is `Community & Events` which remains local to `community.ebw.one`.

---

## FILE: src/components/layout/SatelliteNavbar.tsx

```tsx
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import OneSignal from '@/components/OneSignal';

const HUB_URL = 'https://ebw.one';

// Navigation items - mix of local and Hub routes
const navLinks = [
  { to: '/about-us', label: 'Who We Are' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/dashboard', label: 'Create' },
  { to: 'https://community.ebw.one', label: 'Community & Events', external: true },
  { to: `${HUB_URL}/onetv-schedule`, label: 'ONETV', external: true }, // Hub-hosted
  { to: `${HUB_URL}/one-board`, label: 'ONEBOARD', external: true },
  { to: '/banxx', label: 'BANXX' },
  // CANONICAL HUB ROUTES - Always point to Hub
  { to: `${HUB_URL}/pricing`, label: 'Pricing', external: true },
  { to: `${HUB_URL}/promise`, label: 'EBW Guarantee', external: true },
  { to: `${HUB_URL}/get-started`, label: 'Get Started', cta: true, external: true },
];

const SatelliteNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isHomePage = currentPath === '/';

  const NavItem = ({ link }: { link: typeof navLinks[0] }) => {
    const isActive = currentPath === link.to;
    const isCta = 'cta' in link && link.cta;

    const baseClasses = isCta
      ? 'bg-primary text-primary-foreground px-3 py-1 rounded-md text-[10px] font-medium hover:bg-primary/90 transition-colors whitespace-nowrap'
      : `text-[10px] tracking-wide transition-colors whitespace-nowrap ${
          isActive
            ? 'text-foreground font-medium'
            : 'text-muted-foreground hover:text-foreground'
        }`;

    if ('external' in link && link.external) {
      return (
        <a
          href={link.to}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClasses}
          onClick={() => setMobileMenuOpen(false)}
        >
          {link.label}
        </a>
      );
    }

    return (
      <Link
        to={link.to}
        className={baseClasses}
        onClick={() => setMobileMenuOpen(false)}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-4">
          {!isHomePage && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => navigate(-1)}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                  aria-label="Go back"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Go back</TooltipContent>
            </Tooltip>
          )}

          {/* Logo with pulsating badge */}
          <Link to="/" className="flex items-center gap-2">
            <OneSignal size="md" />
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight leading-tight">
                <span className="text-primary">EBW</span>
                <span className="text-foreground font-light">ONE</span>
              </span>
              <span className="text-[10px] text-muted-foreground leading-none">
                Powered by EBW Networks
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-4">
          {navLinks.map((link) => (
            <NavItem key={link.label} link={link} />
          ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container py-4 flex flex-col gap-3">
            {navLinks.map((link) => (
              <NavItem key={link.label} link={link} />
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default SatelliteNavbar;
```

---

## FILE: src/components/OneSignal.tsx

```tsx
import oneBadge from '@/assets/one-badge.png';

interface OneSignalProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const OneSignal = ({ size = 'md', className = '' }: OneSignalProps) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const rippleSizes = {
    sm: { first: 'w-6 h-6', second: 'w-8 h-8', third: 'w-10 h-10' },
    md: { first: 'w-12 h-12', second: 'w-16 h-16', third: 'w-20 h-20' },
    lg: { first: 'w-16 h-16', second: 'w-20 h-20', third: 'w-24 h-24' }
  };

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Ripple waves */}
      <span className={`absolute ${rippleSizes[size].first} rounded-full bg-primary/20 animate-[ping_2s_ease-in-out_infinite]`} />
      <span className={`absolute ${rippleSizes[size].second} rounded-full bg-primary/10 animate-[ping_2s_ease-in-out_0.5s_infinite]`} />
      <span className={`absolute ${rippleSizes[size].third} rounded-full bg-primary/5 animate-[ping_2s_ease-in-out_1s_infinite]`} />
      
      {/* Badge */}
      <img 
        src={oneBadge} 
        alt="ONE Signal" 
        className={`${sizeClasses[size]} relative z-10 animate-pulse`} 
      />
    </div>
  );
};

export default OneSignal;
```

---

## REQUIRED ASSET

Download the `one-badge.png` image and place it in `src/assets/one-badge.png`.

---

## USAGE IN PAGES

```tsx
import SatelliteNavbar from '@/components/layout/SatelliteNavbar';

export default function YourPage() {
  return (
    <div className="min-h-screen bg-background">
      <SatelliteNavbar />
      {/* Your page content */}
    </div>
  );
}
```

---

## QUICK CHECKLIST

After pasting into each satellite:

- [ ] Create `src/components/layout/SatelliteNavbar.tsx`
- [ ] Create `src/components/OneSignal.tsx`
- [ ] Add `one-badge.png` to `src/assets/`
- [ ] Update page imports to use `SatelliteNavbar`
- [ ] Test mobile hamburger menu
- [ ] Verify Hub links open correctly
- [ ] Publish the satellite

---

## URL REFERENCE

| Link | Points To | Type |
|------|-----------|------|
| Who We Are | `/about-us` | Local |
| Solutions | `/solutions` | Local |
| Create | `/dashboard` | Local |
| Community & Events | https://community.ebw.one | External |
| ONEBOARD | https://ebw.one/one-board | Hub |
| BANXX | `/banxx` | Local |
| Pricing | https://ebw.one/pricing | Hub |
| EBW Guarantee | https://ebw.one/promise | Hub |
| Get Started | https://ebw.one/get-started | Hub |

---

## SATELLITE-SPECIFIC ADAPTATIONS

For community.ebw.one, keep Events local:

```tsx
const navLinks = [
  { to: '/events', label: 'Community & Events' }, // LOCAL
  { to: `${HUB_URL}/dashboard`, label: 'BANXX', external: true },
  { to: `${HUB_URL}/pricing`, label: 'Pricing', external: true },
  { to: `${HUB_URL}/promise`, label: 'Our Promise', external: true },
];
```

The key rule: **Pricing, Promise, and Get Started always point to Hub.**
