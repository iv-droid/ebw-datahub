import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Filter, 
  Globe, 
  LayoutGrid, 
  X, 
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Users,
  Sparkles,
  ChevronDown
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useExperts } from "@/hooks/useExperts";
import { Expert } from "@/data/experts";
import { Industry, industries } from "@/data/industries";
import FilterSidebar, { Filters } from "@/components/FilterSidebar";
import CategoryGrid from "@/components/CategoryGrid";
import GlobalMap from "@/components/GlobalMap";
import BookingModal from "@/components/BookingModal";
import { formatCurrency } from "@/lib/hubDisplayMappings";

import { InnerPageHeader } from "@/components/layout/InnerPageHeader";
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';

type ViewMode = "grid" | "map" | "categories";

const OneBoard = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get('embed') === 'true';
  const [viewMode, setViewMode] = useState<ViewMode>("categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    industries: [],
    badges: [],
    locations: [],
    expertise: [],
  });

  // If the browser restores this page from back/forward cache after Stripe,
  // React can be resumed in a partially-loaded state. Detect that case and hard refresh once.
  useEffect(() => {
    const FLAG_KEY = "ebw_stripe_checkout_pending";

    // If we landed here via a *fresh* navigation from Stripe, clear the flag (no reload needed).
    const referrer = document.referrer || "";
    if (localStorage.getItem(FLAG_KEY) && /stripe\.com/i.test(referrer)) {
      localStorage.removeItem(FLAG_KEY);
    }

    const getNavType = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      return nav?.type;
    };

    const maybeReload = (persisted: boolean) => {
      const hasFlag = !!localStorage.getItem(FLAG_KEY);
      if (!hasFlag) return;

      const navType = getNavType();
      const isBackForward = navType === "back_forward";

      // Only force a reload when the browser is restoring the SPA (BFCache/back-forward).
      if (persisted || isBackForward) {
        localStorage.removeItem(FLAG_KEY);
        window.location.reload();
      }
    };

    const onPageShow = (e: PageTransitionEvent) => {
      maybeReload(!!e.persisted);
    };

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const { experts, isLoading } = useExperts({
    industry: selectedIndustry,
    search: searchQuery,
  });

  // Filter experts based on sidebar filters
  const filteredExperts = useMemo(() => {
    return experts.filter((expert) => {
      // Industry filter
      if (filters.industries.length > 0) {
        if (!expert.industry || !filters.industries.some(i => 
          expert.industry?.toLowerCase().includes(i.toLowerCase())
        )) {
          return false;
        }
      }

      // Badge filter
      if (filters.badges.length > 0) {
        const expertBadge = expert.badge_level || expert.primary_role || "Member";
        if (!filters.badges.some(b => expertBadge.toLowerCase().includes(b.toLowerCase()))) {
          return false;
        }
      }

      // Location filter
      if (filters.locations.length > 0) {
        if (!expert.location || !filters.locations.some(l => 
          expert.location?.toLowerCase().includes(l.toLowerCase())
        )) {
          return false;
        }
      }

      // Expertise filter
      if (filters.expertise.length > 0) {
        if (!expert.expertise || !filters.expertise.some(e => 
          expert.expertise?.some(exp => exp.toLowerCase().includes(e.toLowerCase()))
        )) {
          return false;
        }
      }

      return true;
    });
  }, [experts, filters]);

  // Find the matching industry name from the industryMatch array for database filtering
  const getIndustryFilterValue = (industry: Industry): string => {
    // Use the first industryMatch value as the primary database filter
    // These should match the exact values in experts.industry column
    return industry.industryMatch[0] || industry.name;
  };

  const handleSelectIndustry = (industry: Industry) => {
    // Pass the actual industry name that matches the database, not the ID
    const filterValue = getIndustryFilterValue(industry);
    console.log("[OneBoard] Selected industry:", industry.name, "-> filter:", filterValue);
    setSelectedIndustry(selectedIndustry === filterValue ? null : filterValue);
    setViewMode("grid");
  };

  const handleSelectExpert = (expert: Expert) => {
    setSelectedExpert(expert);
  };

  const handleBookExpert = () => {
    if (selectedExpert) {
      setShowBooking(true);
    }
  };

  const activeFilterCount = 
    filters.industries.length + 
    filters.badges.length + 
    filters.locations.length + 
    filters.expertise.length;

  return (
    <div className="min-h-screen bg-background">
      {!isEmbed && <UniversalNavbar />}
      {!isEmbed && <InnerPageHeader title="ONE Board" subtitle="Expert marketplace & discovery" icon={<Star className="w-4 h-4 text-primary" />} />}
      
      {/* Sub Header */}
      <div className={`sticky ${isEmbed ? 'top-0' : 'top-[53px]'} z-40 bg-background border-b border-border`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <h1 className="text-2xl tracking-tight" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                <span className="font-bold bg-gradient-to-r from-[#F5A623] via-[#E88A30] to-[#EB6D1A] bg-clip-text text-transparent">ONE</span>
                <span className="font-light bg-gradient-to-r from-[#F5A623] via-[#E88A30] to-[#EB6D1A] bg-clip-text text-transparent">BOARD</span>
              </h1>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search with key words (by Expertise, Name, ONE Badge type, Industry, Location etc)"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    // Switch to grid view when searching
                    if (e.target.value.trim()) {
                      setViewMode("grid");
                    }
                  }}
                  className="pl-12 h-12 bg-gray-100 border-0 rounded-full text-gray-900 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </div>

            {/* View Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "categories" || viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode(viewMode === "grid" ? "categories" : "grid")}
                className={`h-10 w-10 rounded-full ${
                  viewMode === "categories" || viewMode === "grid" 
                    ? "bg-[#3D9A8B] text-white hover:bg-[#3D9A8B]/90" 
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <LayoutGrid className="h-5 w-5" />
              </Button>
              <Button
                variant={viewMode === "map" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("map")}
                className={`h-10 w-10 rounded-full ${
                  viewMode === "map" 
                    ? "bg-[#3D9A8B] text-white hover:bg-[#3D9A8B]/90" 
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Globe className="h-5 w-5" />
              </Button>
            </div>
          </div>
          
          {/* Scroll Down CTA - below sticky header */}
          <button
            onClick={() => document.getElementById("category-grid")?.scrollIntoView({ behavior: "smooth" })}
            className="w-full mt-4 py-3 bg-[#FF6B1A] hover:bg-[#FF5500] text-white font-bold text-sm md:text-base rounded-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-orange-500/30"
          >
            <ChevronDown className="h-5 w-5 animate-bounce" />
            Scroll down to shop EBWONE Certified Experts & Hosts Backed by the Powerful EBW Guarantee
            <ChevronDown className="h-5 w-5 animate-bounce" />
          </button>

          {/* Selected Industry Badge */}
          {selectedIndustry && (
            <div className="mt-3 flex items-center gap-2">
              <Badge variant="secondary" className="gap-1 bg-gray-100 text-gray-800 hover:bg-gray-200">
                {industries.find(i => i.id === selectedIndustry)?.name}
                <button 
                  onClick={() => {
                    setSelectedIndustry(null);
                    setViewMode("categories");
                  }}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
              <span className="text-sm text-gray-500">
                {filteredExperts.length} experts found
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex">
        {/* Filter Sidebar */}
        <AnimatePresence>
          {showFilters && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-r border-gray-200 overflow-hidden bg-white"
            >
              <FilterSidebar
                filters={filters}
                onFiltersChange={setFilters}
                onClose={() => setShowFilters(false)}
              />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Content Area */}
        <main className="flex-1 p-6 bg-white">
          {/* Categories View */}
          {viewMode === "categories" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <CategoryGrid
                onSelectIndustry={handleSelectIndustry}
                selectedIndustry={selectedIndustry}
              />
            </motion.div>
          )}

          {/* Grid View */}
          {viewMode === "grid" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="aspect-[3/4] rounded-xl bg-muted animate-pulse" />
                  ))}
                </div>
              ) : filteredExperts.length === 0 ? (
                <div className="text-center py-12">
                  <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No experts found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your filters or search query
                  </p>
                  <Button onClick={() => {
                    setFilters({ industries: [], badges: [], locations: [], expertise: [] });
                    setSelectedIndustry(null);
                    setSearchQuery("");
                  }}>
                    Clear all filters
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {filteredExperts.map((expert) => (
                      <ExpertCard
                        key={expert.id}
                        expert={expert}
                        onClick={() => handleSelectExpert(expert)}
                      />
                    ))}
                  </div>
                  {/* Scroll indicator */}
                  {filteredExperts.length > 6 && (
                    <div className="flex justify-center mt-6 animate-bounce">
                      <div className="flex flex-col items-center text-muted-foreground text-sm">
                        <span>Scroll for more</span>
                        <svg className="w-5 h-5 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* Map View */}
          {viewMode === "map" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-[calc(100vh-180px)] rounded-xl overflow-hidden"
            >
              <GlobalMap
                filteredExperts={filteredExperts}
                onSelectExpert={handleSelectExpert}
              />
            </motion.div>
          )}
        </main>
      </div>

      {/* Expert Detail Modal */}
      <AnimatePresence>
        {selectedExpert && !showBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedExpert(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <ExpertDetailView
                expert={selectedExpert}
                onClose={() => setSelectedExpert(null)}
                onBook={handleBookExpert}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBooking && selectedExpert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowBooking(false)}
          >
            <BookingModal
              expert={{
                name: selectedExpert.name,
                email: selectedExpert.email,
                imageUrl: selectedExpert.image_url || undefined,
                hourlyRate: selectedExpert.hourly_rate || 0,
                rateCurrency: selectedExpert.rate_currency,
                stripeConnectAccountId: selectedExpert.stripe_connect_account_id || undefined,
              }}
              onClose={() => {
                setShowBooking(false);
                setSelectedExpert(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Expert Card Component
function ExpertCard({ expert, onClick }: { expert: Expert; onClick: () => void }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-xl bg-card border border-border hover:border-primary/30 transition-all cursor-pointer shadow-sm hover:shadow-md"
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative aspect-[4/5] sm:aspect-[3/4] overflow-hidden">
        {expert.image_url ? (
          <img
            src={expert.image_url}
            alt={expert.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <span className="text-5xl font-display font-bold text-muted-foreground/30">
              {expert.name?.[0]?.toUpperCase() || "?"}
            </span>
          </div>
        )}

        {/* Availability Badge */}
        {expert.is_available && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-green-500 hover:bg-green-600 text-white gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Available
            </Badge>
          </div>
        )}

        {/* Ambassador Badge */}
        {expert.is_ambassador && (
          <div className="absolute top-3 left-3">
            <Badge className="bg-amber-500 hover:bg-amber-600 text-white">
              Ambassador
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-lg truncate">{expert.name}</h3>
        <p className="text-sm text-muted-foreground truncate">
          {expert.primary_role || expert.title || "Expert"}
        </p>

        {/* Location */}
        {expert.location && (
          <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{expert.location}</span>
          </div>
        )}

        {/* Rating & Rate */}
        <div className="flex items-center justify-between mt-3">
          {expert.rating && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-medium">{expert.rating.toFixed(1)}</span>
            </div>
          )}
          {expert.show_pricing !== false && expert.hourly_rate && (
            <div className="text-sm font-semibold text-primary">
              {formatCurrency(expert.hourly_rate, expert.rate_currency || "USD")}/15min
            </div>
          )}
        </div>

        {/* Expertise Tags */}
        {expert.expertise && expert.expertise.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {expert.expertise.slice(0, 3).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {expert.expertise.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{expert.expertise.length - 3}
              </Badge>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Expert Detail View Component
function ExpertDetailView({ 
  expert, 
  onClose, 
  onBook 
}: { 
  expert: Expert; 
  onClose: () => void; 
  onBook: () => void;
}) {
  return (
    <div>
      {/* Header with Image */}
      <div className="relative h-48 overflow-hidden">
        {expert.banner_url || expert.image_url ? (
          <img
            src={expert.banner_url || expert.image_url || ""}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 bg-background/80 hover:bg-background"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Profile Info */}
      <div className="px-6 -mt-16 relative">
        <div className="flex items-end gap-4">
          {expert.image_url ? (
            <img
              src={expert.image_url}
              alt={expert.name}
              className="w-24 h-24 rounded-xl object-cover border-4 border-card shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-xl bg-muted flex items-center justify-center border-4 border-card shadow-lg">
              <span className="text-3xl font-bold text-muted-foreground">
                {expert.name?.[0]?.toUpperCase()}
              </span>
            </div>
          )}
          <div className="pb-2">
            <h2 className="text-2xl font-display font-bold">{expert.name}</h2>
            <p className="text-muted-foreground">
              {expert.primary_role || expert.title}
            </p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mt-4">
          {expert.is_ambassador && (
            <Badge className="bg-amber-500 text-white">Ambassador</Badge>
          )}
          {expert.badge_level && (
            <Badge variant="secondary">{expert.badge_level}</Badge>
          )}
          {expert.is_available && (
            <Badge className="bg-green-500 text-white">Available Now</Badge>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 p-4 bg-muted/50 rounded-xl">
          {expert.rating && (
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <span className="text-xl font-bold">{expert.rating.toFixed(1)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Rating</p>
            </div>
          )}
          {expert.sessions_completed !== undefined && expert.sessions_completed > 0 && (
            <div className="text-center">
              <div className="text-xl font-bold">{expert.sessions_completed}</div>
              <p className="text-xs text-muted-foreground">Sessions</p>
            </div>
          )}
          {expert.show_pricing !== false && expert.hourly_rate && (
            <div className="text-center">
              <div className="text-xl font-bold text-primary">
                {formatCurrency(expert.hourly_rate, expert.rate_currency || "USD")}
              </div>
              <p className="text-xs text-muted-foreground">per 15 min</p>
            </div>
          )}
        </div>

        {/* Bio */}
        {expert.bio && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">About</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {expert.bio}
            </p>
          </div>
        )}

        {/* Location */}
        {expert.location && (
          <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {expert.location}
          </div>
        )}

        {/* Expertise */}
        {expert.expertise && expert.expertise.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">Expertise</h3>
            <div className="flex flex-wrap gap-2">
              {expert.expertise.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Credentials */}
        {expert.credentials && expert.credentials.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">Credentials</h3>
            <p className="text-sm text-muted-foreground">
              {Array.isArray(expert.credentials) 
                ? expert.credentials.join(", ") 
                : expert.credentials}
            </p>
          </div>
        )}

        {/* Book Button */}
        <div className="mt-6 pb-6">
          <Button onClick={onBook} className="w-full" size="lg">
            <Clock className="h-4 w-4 mr-2" />
            Book a Session
          </Button>
        </div>
      </div>
    </div>
  );
}

export default OneBoard;
