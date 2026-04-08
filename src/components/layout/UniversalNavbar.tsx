import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X, ChevronDown, Gift, MessageSquareHeart, Wallet } from 'lucide-react';
import OneSignal from '@/components/layout/OneSignal';
import { GiftCardRedemptionModal } from '@/components/GiftCardRedemptionModal';

type DropdownItem = { label: string; desc: string; href: string };

const solutionsItems: DropdownItem[] = [
  { label: 'For Creators & Entrepreneurs', desc: 'Build, grow, and scale your business', href: '/your-path' },
  { label: 'For Investors', desc: 'Discover signal-driven deal flow', href: '/solutions/investors' },
  { label: 'For Philanthropists', desc: 'Deploy capital with measurable impact', href: '/solutions/philanthropists' },
  { label: 'For Community Builders', desc: 'Grow and monetize your network', href: '/solutions/community-builders' },
  // Enterprise
  { label: '── Enterprise ──', desc: '', href: '#' },
  { label: 'Fortune 2000', desc: 'Innovation, procurement & growth pipelines', href: '/enterprise/fortune-2000' },
  { label: 'Governments', desc: 'Economic empowerment infrastructure', href: '/enterprise/governments' },
  { label: 'EBW Networks', desc: 'License & scale the ONE platform', href: '/enterprise/networks' },
];

type NavItem =
  | { label: string; href: string; items?: undefined }
  | { label: string; items: DropdownItem[]; href?: undefined };

const productItems: DropdownItem[] = [
  { label: 'Start Here', desc: 'Mentor IV is your 24/7 always-on daily guidance system who will get you set up with your ONE Badge & Signal', href: '/product#start-here' },
  { label: 'ONE Badge & Signal', desc: 'Your achievement badge and opportunity magnet', href: '/product#badge' },
  { label: 'ONE Blueprint', desc: 'Your personalized playbook for success', href: '/product#blueprint' },
  { label: 'ONE U: 7-Step Framework', desc: '7-Step A BRIDGE System', href: '/a-bridge' },
  { label: 'IVONE', desc: 'Always-on 24/7 guidance with Mentor IV', href: '/ivone' },
  { label: 'ONE Profile', desc: 'Your profile to be found inside ONE', href: '/product#profile' },
  { label: 'ONE Dashboard', desc: 'Daily checklist and progress dashboard', href: '/sampledashboard' },
];

const shopItems: DropdownItem[] = [
  { label: 'ONE Shopping Network', desc: 'Shop and support women-owned businesses', href: '/osn' },
  { label: 'ONE TV', desc: 'Watch and stream original content', href: '/onetv-schedule' },
  { label: 'ONE Board', desc: 'Discover opportunities and listings', href: '/one-board' },
];

const resourceItems: DropdownItem[] = [
  { label: '── About ──', desc: '', href: '#' },
  { label: 'About Us', desc: 'Our mission, story, and team', href: '/about-us' },
  { label: 'The ONE Ecosystem', desc: 'Explore the full ecosystem map', href: '/discover' },
  { label: 'How It Works', desc: 'See how it all comes together', href: '/how-it-works' },
  { label: '── Resources ──', desc: '', href: '#' },
  { label: 'Help Center & Tutorials', desc: 'Guides, how-tos, and getting started resources', href: '/help' },
  { label: 'Customer Stories', desc: 'Real stories from our community', href: '/customer-stories' },
  { label: 'White Papers', desc: 'Data-driven research and insights', href: '/whitepapers' },
  { label: 'Women Helping Women', desc: 'Read & write reviews of funders and supporters', href: '/women-helping-women' },
  { label: 'Submit a Ticket', desc: 'Get help from our support team', href: '/support' },
];

const navLinks: NavItem[] = [
  { label: 'Product', items: productItems },
  { label: 'Solutions & Enterprise', items: solutionsItems },
  { label: 'Resources', items: resourceItems },
  { label: 'Shop', items: shopItems },
  { label: 'Community', href: '/events' },
  { label: 'Pricing', href: '/plans' },
];

/* ── Desktop Dropdown ─────────────────────────── */
const DesktopDropdown = ({ label, items, align = 'center' }: { label: string; items: DropdownItem[]; align?: 'center' | 'right' }) => {
  const [open, setOpen] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>();

  const enter = () => { clearTimeout(timeout.current); setOpen(true); };
  const leave = () => { timeout.current = setTimeout(() => setOpen(false), 150); };

  useEffect(() => () => clearTimeout(timeout.current), []);

  const posClass = align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';

  return (
    <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button className="flex items-center gap-1 text-[11px] font-montserrat font-light uppercase tracking-[0.2em] text-white/70 hover:text-white transition-colors duration-200">
        {label}
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className={`absolute top-full ${posClass} pt-3 z-50`}>
          <div className="bg-[hsl(var(--ebw-charcoal))] border border-white/10 rounded-xl shadow-2xl shadow-black/40 min-w-[280px] py-2 backdrop-blur-md">
            {items.map((item) => {
              if (item.href === '#') {
                return (
                  <div key={item.label} className="px-5 pt-4 pb-1 border-t border-white/10 mt-1">
                    <span className="text-[10px] font-montserrat font-bold uppercase tracking-[0.2em] text-white/40">
                      {item.label.replace(/─/g, '').trim()}
                    </span>
                  </div>
                );
              }
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className="block px-5 py-3 hover:bg-white/5 transition-colors duration-150"
                >
                  <span className="block text-xs font-montserrat font-semibold text-white tracking-wide">
                    {item.label}
                  </span>
                  {item.desc && (
                    <span className="block text-[10px] font-body text-white/50 mt-0.5">
                      {item.desc}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Mobile Accordion ────────────────────────────── */
const MobileAccordion = ({ label, items, onClose }: { label: string; items: DropdownItem[]; onClose: () => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-xs font-montserrat font-light uppercase tracking-[0.2em] text-white/70 hover:text-white w-full"
      >
        {label}
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="pl-4 mt-2 flex flex-col gap-2">
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              onClick={onClose}
              className="text-[11px] font-montserrat text-white/60 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Navbar ───────────────────────────────────────── */
export function UniversalNavbar() {
  const [giftCardOpen, setGiftCardOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isEmbed = new URLSearchParams(window.location.search).get('embed') === 'true';

  if (isEmbed) return null;

  const handleNavClick = (href: string) => {
    if (href.startsWith('/#')) {
      if (location.pathname === '/') {
        const el = document.getElementById(href.replace('/#', ''));
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav className="sticky top-0 z-50">
      {/* Top bar — brand */}
      <div className="bg-[hsl(var(--ebw-charcoal))] border-b border-white/10">
        <div className="container flex items-center justify-between py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <OneSignal size="sm" />
            <div className="flex flex-col">
              <span className="font-montserrat text-xl tracking-tight text-white leading-none">
                <span className="font-black">EBW</span><span className="font-light">ONE</span>
              </span>
              <span className="font-montserrat text-[8px] tracking-[0.1em] text-white/40 leading-tight">
                Powered by EBW Networks
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/auth"
              className="text-[11px] font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white transition-colors duration-200"
            >
              Sign In
            </Link>
            <span className="text-white/20">·</span>
            <Link
              to="/feedback"
              className="text-[11px] font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white transition-colors duration-200 flex items-center gap-1"
            >
              <MessageSquareHeart className="w-3 h-3" />
              Feedback
            </Link>
            <span className="text-white/20">·</span>
            <Link
              to="/wallet"
              className="text-[11px] font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white transition-colors duration-200 flex items-center gap-1"
            >
              <Wallet className="w-3 h-3" />
              Wallet
            </Link>
            <span className="text-white/20">·</span>
            <button
              onClick={() => setGiftCardOpen(true)}
              className="text-[11px] font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white transition-colors duration-200 flex items-center gap-1"
            >
              <Gift className="w-3 h-3" />
              Gift Card
            </button>
            <Link to="/assessment/lite">
              <Button className="bg-[hsl(var(--ebw-hotpink))] hover:bg-[hsl(var(--ebw-hotpink))]/90 text-white font-montserrat font-semibold text-xs uppercase tracking-[0.15em] px-7 py-2.5 rounded-full">
                Start by Getting Your ONE Signal Free
              </Button>
            </Link>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden text-white"
            aria-label="Toggle menu"
          >
            {open ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Bottom bar — nav links (desktop) */}
      <div className="hidden md:block bg-[hsl(var(--ebw-charcoal))]/95 backdrop-blur-sm border-b border-white/5">
        <div className="container flex items-center justify-center gap-10 py-2">
          {navLinks.map((link) =>
            link.items ? (
              <DesktopDropdown key={link.label} label={link.label} items={link.items} align={link.label === 'About' ? 'right' : 'center'} />
            ) : (
              <Link
                key={link.label}
                to={link.href!}
                onClick={() => handleNavClick(link.href!)}
                className="relative text-[11px] font-montserrat font-light uppercase tracking-[0.2em] text-white/70 hover:text-white transition-colors duration-200 after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-[1px] after:bottom-[-3px] after:left-0 after:bg-white/60 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
              >
                {link.label}
              </Link>
            )
          )}
        
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[hsl(var(--ebw-charcoal))] border-b border-white/10 container pb-6 pt-2 flex flex-col gap-4">
          {navLinks.map((link) =>
            link.items ? (
              <MobileAccordion key={link.label} label={link.label} items={link.items} onClose={() => setOpen(false)} />
            ) : (
              <Link
                key={link.label}
                to={link.href!}
                onClick={() => { handleNavClick(link.href!); setOpen(false); }}
                className="text-xs font-montserrat font-light uppercase tracking-[0.2em] text-white/70 hover:text-white"
              >
                {link.label}
              </Link>
            )
          )}
          <Link to="/auth" onClick={() => setOpen(false)} className="text-xs font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white">
            Sign In
          </Link>
          <Link to="/wallet" onClick={() => setOpen(false)} className="text-xs font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white flex items-center gap-1">
            <Wallet className="w-3 h-3" />
            Wallet
          </Link>
          <button
            onClick={() => { setGiftCardOpen(true); setOpen(false); }}
            className="text-xs font-montserrat font-light uppercase tracking-[0.2em] text-white/50 hover:text-white text-left flex items-center gap-1"
          >
            <Gift className="w-3 h-3" />
            Gift Card
          </button>
          <Link
            to="/assessment/lite"
            onClick={() => setOpen(false)}
            className="bg-[hsl(var(--ebw-hotpink))] text-white font-montserrat font-semibold text-xs uppercase tracking-[0.15em] px-6 py-2.5 rounded-full text-center hover:brightness-110 active:scale-[0.97] transition-all duration-200 mt-2"
          >
            Start by Getting Your ONE Signal Free
          </Link>
        </div>
      )}

      <GiftCardRedemptionModal open={giftCardOpen} onOpenChange={setGiftCardOpen} />
    </nav>
  );
}
