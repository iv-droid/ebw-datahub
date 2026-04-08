# Unified Navigation Specification

> **Purpose**: Master navigation structure for all public-facing satellite projects.
> **Last Updated**: 2026-01-08
> **Hub Domain**: ebw.one

---

## Canonical Hub Routes

All satellites link TO these Hub pages using absolute URLs:

| Page | Hub URL | Source |
|------|---------|--------|
| About | `https://ebw.one/about` | ebw.one/about-us |
| FoundHERS | `https://ebw.one/solutions/foundhers` | community.ebw.one/solutions/entrepreneurs |
| FundHERS | `https://ebw.one/solutions/fundhers` | community.ebw.one/solutions/fundhers |
| Enterprise | `https://ebw.one/enterprise` | community.ebw.one/enterprise |
| Pricing | `https://ebw.one/pricing` | community.ebw.one/pricing |
| Community | `https://ebw.one/community` | community.ebw.one/events |
| Get Started | `https://ebw.one/get-started` | ebw.one/one-signal |
| Our Promise | `https://ebw.one/promise` | community.ebw.one/our-promise |
| Dashboard | `https://ebw.one/dashboard` | (authenticated users) |
| **ONETV** | `https://ebw.one/onetv-schedule` | ebw.one/onetv-schedule |

---

## Copy-Paste Navigation Data

Use this exact code in each satellite project's navbar component:

```tsx
const navigationItems = [
  { label: 'About', href: 'https://ebw.one/about' },
  {
    label: 'Solutions',
    children: [
      { 
        label: 'FoundHERS', 
        href: 'https://ebw.one/solutions/foundhers', 
        description: 'For entrepreneurs building their vision' 
      },
      { 
        label: 'FundHERS', 
        href: 'https://ebw.one/solutions/fundhers', 
        description: 'For investors seeking aligned opportunities' 
      },
    ],
  },
  { label: 'Enterprise', href: 'https://ebw.one/enterprise' },
  { label: 'Pricing', href: 'https://ebw.one/pricing' },
  { label: 'Community', href: 'https://ebw.one/community' },
];

// Right side items
const rightNavItems = {
  promise: { label: 'Our Promise', href: 'https://ebw.one/promise' },
  getStarted: { label: 'Get Started', href: 'https://ebw.one/get-started' },
  dashboard: { label: 'Dashboard', href: 'https://ebw.one/dashboard' },
};
```

---

## Link Component Pattern

For external Hub links, use anchor tags with `target` and `rel` attributes:

```tsx
// For Hub links from satellites (opens in same tab, no security issues)
<a 
  href="https://ebw.one/about"
  className="your-link-classes"
>
  About
</a>

// OR if using React Router's Link-like styling but external:
<a 
  href={item.href}
  className={cn(
    'group inline-flex h-9 w-max items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
    'hover:bg-accent hover:text-accent-foreground'
  )}
>
  {item.label}
</a>
```

---

## Logo Specification

- **Logo**: EBW.ONE wordmark
- **Logo click**: Returns to homepage of current satellite (NOT the Hub)
- **Tagline**: "Powered by EBW Networks" (optional, for trust)

---

## Styling Requirements

### Desktop (>1024px)
- Logo: Left-aligned
- Menu items: Center or left-of-center
- "Get Started": Right-aligned, styled as CTA button (primary color)
- Font: Uppercase optional, tracking-wide
- Hover: Underline or color change

### Mobile (<1024px)
- Hamburger menu (right side)
- Logo: Left-aligned
- Full-screen or slide-out menu drawer

### Colors (use semantic tokens)
```css
/* From Hub design system */
--nav-background: hsl(var(--background));
--nav-text: hsl(var(--foreground));
--nav-text-hover: hsl(var(--primary));
--cta-background: hsl(var(--primary));
--cta-text: hsl(var(--primary-foreground));
```

---

## Satellite-Specific Internal Routes

Each satellite keeps its OWN internal routes for specialized functionality:

| Satellite | Internal Routes (keep local) |
|-----------|------------------------------|
| lite.ebw.one | `/assessment`, `/results` |
| community.ebw.one | `/members`, `/chapters` |
| one-board | `/experts`, `/book` |

---

## Implementation Checklist

### For each satellite project:
- [ ] Copy navigation data above into navbar component
- [ ] Replace internal `/about`, `/pricing`, etc. with Hub absolute URLs
- [ ] Ensure logo links to LOCAL homepage (not Hub)
- [ ] Style "Get Started" as CTA button
- [ ] Test mobile hamburger menu
- [ ] Verify dropdown menus have solid backgrounds (not transparent)
- [ ] Publish satellite after changes

---

## Quick Reference: Full Navbar Component

Here's a complete navbar component satellites can adapt:

```tsx
import { useState } from 'react';
import { Menu, ArrowRight, ChevronDown } from 'lucide-react';

const HUB_URL = 'https://ebw.one';

const navigationItems = [
  { label: 'About', href: `${HUB_URL}/about` },
  {
    label: 'Solutions',
    children: [
      { label: 'FoundHERS', href: `${HUB_URL}/solutions/foundhers`, description: 'For entrepreneurs' },
      { label: 'FundHERS', href: `${HUB_URL}/solutions/fundhers`, description: 'For investors' },
    ],
  },
  { label: 'Enterprise', href: `${HUB_URL}/enterprise` },
  { label: 'Pricing', href: `${HUB_URL}/pricing` },
  { label: 'Community', href: `${HUB_URL}/community` },
];

export function SatelliteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo - links to LOCAL homepage */}
        <a href="/" className="text-2xl font-bold">
          <span className="text-primary">EBW</span>.ONE
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {navigationItems.map((item) => (
            <div key={item.label} className="relative group">
              {item.children ? (
                <>
                  <button className="flex items-center gap-1 text-sm font-medium hover:text-primary">
                    {item.label}
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <div className="absolute top-full left-0 pt-2 hidden group-hover:block">
                    <div className="bg-background border rounded-lg shadow-lg p-2 min-w-[200px]">
                      {item.children.map((child) => (
                        <a
                          key={child.href}
                          href={child.href}
                          className="block px-3 py-2 rounded hover:bg-accent"
                        >
                          <div className="font-medium">{child.label}</div>
                          <div className="text-sm text-muted-foreground">{child.description}</div>
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <a href={item.href} className="text-sm font-medium hover:text-primary">
                  {item.label}
                </a>
              )}
            </div>
          ))}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          <a 
            href={`${HUB_URL}/promise`} 
            className="hidden md:block text-sm text-muted-foreground hover:text-foreground"
          >
            Our Promise
          </a>
          <a
            href={`${HUB_URL}/get-started`}
            className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
          >
            Get Started
            <ArrowRight className="ml-1 h-4 w-4" />
          </a>
          
          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t bg-background p-4">
          {navigationItems.map((item) => (
            <div key={item.label} className="py-2">
              {item.children ? (
                <div>
                  <div className="text-sm font-semibold text-muted-foreground uppercase mb-2">
                    {item.label}
                  </div>
                  {item.children.map((child) => (
                    <a
                      key={child.href}
                      href={child.href}
                      className="block py-2 pl-4 text-foreground hover:text-primary"
                    >
                      {child.label}
                    </a>
                  ))}
                </div>
              ) : (
                <a href={item.href} className="block py-2 text-foreground hover:text-primary">
                  {item.label}
                </a>
              )}
            </div>
          ))}
          <div className="border-t mt-4 pt-4">
            <a href={`${HUB_URL}/promise`} className="block py-2 text-muted-foreground">
              Our Promise
            </a>
            <a
              href={`${HUB_URL}/get-started`}
              className="block mt-2 text-center py-2 bg-primary text-primary-foreground rounded-md"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
```

---

## Notes

- **ONELOVE Dashboard** is internal/authenticated—NOT in public nav
- Satellites can add "Log In" next to "Get Started" if needed
- Keep nav simple—7-8 items max for scannability
- **CRITICAL**: Content on Hub pages was copied VERBATIM from satellite sources—do NOT rewrite
