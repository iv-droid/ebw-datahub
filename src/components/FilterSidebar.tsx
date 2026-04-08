import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { industries, badgeTypes, locations, expertise } from "@/data/industries";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export interface Filters {
  industries: string[];
  badges: string[];
  locations: string[];
  expertise: string[];
}

interface FilterSidebarProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onClose?: () => void;
  isMobile?: boolean;
}

const FilterSection = ({
  title,
  items,
  selected,
  onToggle,
  defaultOpen = false,
}: {
  title: string;
  items: { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border pb-3 mb-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full py-2 text-left font-medium"
      >
        <span>{title}</span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 pt-2">
              {items.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-2 text-sm cursor-pointer hover:text-foreground text-muted-foreground"
                >
                  <Checkbox
                    checked={selected.includes(item.id)}
                    onCheckedChange={() => onToggle(item.id)}
                    className="border-muted-foreground data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FilterSidebar = ({ filters, onFiltersChange, onClose, isMobile }: FilterSidebarProps) => {
  const toggleFilter = (category: keyof Filters, id: string) => {
    const current = filters[category];
    const updated = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    onFiltersChange({ ...filters, [category]: updated });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      industries: [],
      badges: [],
      locations: [],
      expertise: [],
    });
  };

  const activeFilterCount =
    filters.industries.length +
    filters.badges.length +
    filters.locations.length +
    filters.expertise.length;

  return (
    <div className="p-4 h-full bg-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">Filters</h3>
          {activeFilterCount > 0 && (
            <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              Clear all
            </Button>
          )}
          {isMobile && onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <FilterSection
        title="Industry"
        items={industries.map((i) => ({ id: i.id, label: i.name }))}
        selected={filters.industries}
        onToggle={(id) => toggleFilter("industries", id)}
        defaultOpen
      />
      <FilterSection
        title="Badge Level"
        items={badgeTypes.map((b) => ({ id: b, label: b }))}
        selected={filters.badges}
        onToggle={(id) => toggleFilter("badges", id)}
      />
      <FilterSection
        title="Location"
        items={locations.map((l) => ({ id: l, label: l }))}
        selected={filters.locations}
        onToggle={(id) => toggleFilter("locations", id)}
      />
      <FilterSection
        title="Expertise"
        items={expertise.map((e) => ({ id: e, label: e }))}
        selected={filters.expertise}
        onToggle={(id) => toggleFilter("expertise", id)}
      />
    </div>
  );
};

export default FilterSidebar;
