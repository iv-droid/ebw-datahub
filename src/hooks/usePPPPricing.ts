import { useState, useEffect } from 'react';

/**
 * PPP Pricing Tiers - Based on GDP per Capita (PPP) relative to US
 * 
 * Data Sources: World Bank GDP PPP 2024, industry SaaS pricing benchmarks
 * US Baseline: ~$76,000 GDP per capita (PPP)
 */

export interface PPPTier {
  name: string;
  discount: number; // 0 = full price, 0.5 = 50% off
  multiplier: number; // price multiplier (1 - discount)
  description: string;
}

export interface CountryPPPData {
  code: string;
  name: string;
  tier: number;
  gdpPPP: number; // approximate GDP per capita PPP
  discount: number;
  currency?: string;
}

// Tier definitions with reasoning
export const PPP_TIERS: Record<number, PPPTier> = {
  1: { 
    name: 'List Price', 
    discount: 0, 
    multiplier: 1, 
    description: 'Full price - High income economies ($50K+ GDP PPP)' 
  },
  2: { 
    name: 'Developed', 
    discount: 0.20, 
    multiplier: 0.80, 
    description: '20% off - Upper-middle income ($35K-$50K GDP PPP)' 
  },
  3: { 
    name: 'Growing', 
    discount: 0.40, 
    multiplier: 0.60, 
    description: '40% off - Middle income economies ($20K-$35K GDP PPP)' 
  },
  4: { 
    name: 'Emerging', 
    discount: 0.55, 
    multiplier: 0.45, 
    description: '55% off - Lower-middle income ($10K-$20K GDP PPP)' 
  },
  5: { 
    name: 'Developing', 
    discount: 0.70, 
    multiplier: 0.30, 
    description: '70% off - Low income economies (<$10K GDP PPP)' 
  },
};

/**
 * Comprehensive country-to-tier mapping based on GDP per Capita (PPP)
 * 
 * TIER 1 (Full Price): $50K+ GDP PPP
 * TIER 2 (20% off): $35K-$50K GDP PPP  
 * TIER 3 (40% off): $20K-$35K GDP PPP
 * TIER 4 (55% off): $10K-$20K GDP PPP
 * TIER 5 (70% off): <$10K GDP PPP
 */
export const COUNTRY_PPP_DATA: Record<string, CountryPPPData> = {
  // === TIER 1: PREMIUM - $50K+ (Full Price) ===
  US: { code: 'US', name: 'United States', tier: 1, gdpPPP: 76000, discount: 0, currency: 'USD' },
  CH: { code: 'CH', name: 'Switzerland', tier: 1, gdpPPP: 78000, discount: 0, currency: 'CHF' },
  NO: { code: 'NO', name: 'Norway', tier: 1, gdpPPP: 77000, discount: 0, currency: 'NOK' },
  SG: { code: 'SG', name: 'Singapore', tier: 1, gdpPPP: 72000, discount: 0, currency: 'SGD' },
  IE: { code: 'IE', name: 'Ireland', tier: 1, gdpPPP: 68000, discount: 0, currency: 'EUR' },
  LU: { code: 'LU', name: 'Luxembourg', tier: 1, gdpPPP: 65000, discount: 0, currency: 'EUR' },
  QA: { code: 'QA', name: 'Qatar', tier: 1, gdpPPP: 62000, discount: 0, currency: 'QAR' },
  AE: { code: 'AE', name: 'UAE', tier: 1, gdpPPP: 58000, discount: 0, currency: 'AED' },
  HK: { code: 'HK', name: 'Hong Kong', tier: 1, gdpPPP: 56000, discount: 0, currency: 'HKD' },
  DK: { code: 'DK', name: 'Denmark', tier: 1, gdpPPP: 55000, discount: 0, currency: 'DKK' },
  NL: { code: 'NL', name: 'Netherlands', tier: 1, gdpPPP: 53000, discount: 0, currency: 'EUR' },
  SE: { code: 'SE', name: 'Sweden', tier: 1, gdpPPP: 52000, discount: 0, currency: 'SEK' },
  AU: { code: 'AU', name: 'Australia', tier: 1, gdpPPP: 51000, discount: 0, currency: 'AUD' },
  AT: { code: 'AT', name: 'Austria', tier: 1, gdpPPP: 50000, discount: 0, currency: 'EUR' },
  BH: { code: 'BH', name: 'Bahrain', tier: 1, gdpPPP: 50000, discount: 0, currency: 'BHD' },
  BN: { code: 'BN', name: 'Brunei', tier: 1, gdpPPP: 65000, discount: 0, currency: 'BND' },
  
  // === TIER 2: DEVELOPED - $35K-$50K (20% off) ===
  DE: { code: 'DE', name: 'Germany', tier: 2, gdpPPP: 48000, discount: 0.20, currency: 'EUR' },
  CA: { code: 'CA', name: 'Canada', tier: 2, gdpPPP: 47000, discount: 0.20, currency: 'CAD' },
  BE: { code: 'BE', name: 'Belgium', tier: 2, gdpPPP: 46000, discount: 0.20, currency: 'EUR' },
  FI: { code: 'FI', name: 'Finland', tier: 2, gdpPPP: 45000, discount: 0.20, currency: 'EUR' },
  GB: { code: 'GB', name: 'United Kingdom', tier: 2, gdpPPP: 44000, discount: 0.20, currency: 'GBP' },
  FR: { code: 'FR', name: 'France', tier: 2, gdpPPP: 43000, discount: 0.20, currency: 'EUR' },
  JP: { code: 'JP', name: 'Japan', tier: 2, gdpPPP: 42000, discount: 0.20, currency: 'JPY' },
  NZ: { code: 'NZ', name: 'New Zealand', tier: 2, gdpPPP: 41000, discount: 0.20, currency: 'NZD' },
  IL: { code: 'IL', name: 'Israel', tier: 2, gdpPPP: 40000, discount: 0.20, currency: 'ILS' },
  KR: { code: 'KR', name: 'South Korea', tier: 2, gdpPPP: 39000, discount: 0.20, currency: 'KRW' },
  IT: { code: 'IT', name: 'Italy', tier: 2, gdpPPP: 38000, discount: 0.20, currency: 'EUR' },
  ES: { code: 'ES', name: 'Spain', tier: 2, gdpPPP: 37000, discount: 0.20, currency: 'EUR' },
  CZ: { code: 'CZ', name: 'Czech Republic', tier: 2, gdpPPP: 36000, discount: 0.20, currency: 'CZK' },
  PT: { code: 'PT', name: 'Portugal', tier: 2, gdpPPP: 35000, discount: 0.20, currency: 'EUR' },
  
  // === TIER 3: GROWING - $20K-$35K (40% off) ===
  PL: { code: 'PL', name: 'Poland', tier: 3, gdpPPP: 34000, discount: 0.40, currency: 'PLN' },
  HU: { code: 'HU', name: 'Hungary', tier: 3, gdpPPP: 32000, discount: 0.40, currency: 'HUF' },
  GR: { code: 'GR', name: 'Greece', tier: 3, gdpPPP: 30000, discount: 0.40, currency: 'EUR' },
  CL: { code: 'CL', name: 'Chile', tier: 3, gdpPPP: 28000, discount: 0.40, currency: 'CLP' },
  HR: { code: 'HR', name: 'Croatia', tier: 3, gdpPPP: 27000, discount: 0.40, currency: 'EUR' },
  RO: { code: 'RO', name: 'Romania', tier: 3, gdpPPP: 26000, discount: 0.40, currency: 'RON' },
  TR: { code: 'TR', name: 'Turkey', tier: 3, gdpPPP: 25000, discount: 0.40, currency: 'TRY' },
  MY: { code: 'MY', name: 'Malaysia', tier: 3, gdpPPP: 24000, discount: 0.40, currency: 'MYR' },
  RU: { code: 'RU', name: 'Russia', tier: 3, gdpPPP: 24000, discount: 0.40, currency: 'RUB' },
  MX: { code: 'MX', name: 'Mexico', tier: 3, gdpPPP: 23000, discount: 0.40, currency: 'MXN' },
  CN: { code: 'CN', name: 'China', tier: 3, gdpPPP: 23000, discount: 0.40, currency: 'CNY' },
  TH: { code: 'TH', name: 'Thailand', tier: 3, gdpPPP: 21000, discount: 0.40, currency: 'THB' },
  AR: { code: 'AR', name: 'Argentina', tier: 3, gdpPPP: 20000, discount: 0.40, currency: 'ARS' },
  KZ: { code: 'KZ', name: 'Kazakhstan', tier: 3, gdpPPP: 30000, discount: 0.40, currency: 'KZT' },
  
  // === TIER 4: EMERGING - $10K-$20K (55% off) ===
  BR: { code: 'BR', name: 'Brazil', tier: 4, gdpPPP: 19600, discount: 0.55, currency: 'BRL' },
  CO: { code: 'CO', name: 'Colombia', tier: 4, gdpPPP: 18000, discount: 0.55, currency: 'COP' },
  ZA: { code: 'ZA', name: 'South Africa', tier: 4, gdpPPP: 16000, discount: 0.55, currency: 'ZAR' },
  UA: { code: 'UA', name: 'Ukraine', tier: 4, gdpPPP: 16300, discount: 0.55, currency: 'UAH' },
  PE: { code: 'PE', name: 'Peru', tier: 4, gdpPPP: 15600, discount: 0.55, currency: 'PEN' },
  ID: { code: 'ID', name: 'Indonesia', tier: 4, gdpPPP: 15000, discount: 0.55, currency: 'IDR' },
  EG: { code: 'EG', name: 'Egypt', tier: 4, gdpPPP: 16800, discount: 0.55, currency: 'EGP' },
  JO: { code: 'JO', name: 'Jordan', tier: 4, gdpPPP: 12000, discount: 0.55, currency: 'JOD' },
  VN: { code: 'VN', name: 'Vietnam', tier: 4, gdpPPP: 14000, discount: 0.55, currency: 'VND' },
  PH: { code: 'PH', name: 'Philippines', tier: 4, gdpPPP: 11000, discount: 0.55, currency: 'PHP' },
  MA: { code: 'MA', name: 'Morocco', tier: 4, gdpPPP: 10000, discount: 0.55, currency: 'MAD' },
  BA: { code: 'BA', name: 'Bosnia and Herzegovina', tier: 4, gdpPPP: 18000, discount: 0.55, currency: 'BAM' },
  
  // === TIER 5: DEVELOPING - <$10K (70% off) ===
  IN: { code: 'IN', name: 'India', tier: 5, gdpPPP: 9800, discount: 0.70, currency: 'INR' },
  LR: { code: 'LR', name: 'Liberia', tier: 5, gdpPPP: 1600, discount: 0.70, currency: 'LRD' },
  NG: { code: 'NG', name: 'Nigeria', tier: 5, gdpPPP: 5600, discount: 0.70, currency: 'NGN' },
  PK: { code: 'PK', name: 'Pakistan', tier: 5, gdpPPP: 5500, discount: 0.70, currency: 'PKR' },
  BD: { code: 'BD', name: 'Bangladesh', tier: 5, gdpPPP: 7800, discount: 0.70, currency: 'BDT' },
  KE: { code: 'KE', name: 'Kenya', tier: 5, gdpPPP: 5800, discount: 0.70, currency: 'KES' },
  GH: { code: 'GH', name: 'Ghana', tier: 5, gdpPPP: 6500, discount: 0.70, currency: 'GHS' },
  NP: { code: 'NP', name: 'Nepal', tier: 5, gdpPPP: 5000, discount: 0.70, currency: 'NPR' },
  ET: { code: 'ET', name: 'Ethiopia', tier: 5, gdpPPP: 3000, discount: 0.70, currency: 'ETB' },
  TZ: { code: 'TZ', name: 'Tanzania', tier: 5, gdpPPP: 3400, discount: 0.70, currency: 'TZS' },
  UG: { code: 'UG', name: 'Uganda', tier: 5, gdpPPP: 2800, discount: 0.70, currency: 'UGX' },
  RW: { code: 'RW', name: 'Rwanda', tier: 5, gdpPPP: 2600, discount: 0.70, currency: 'RWF' },
  MM: { code: 'MM', name: 'Myanmar', tier: 5, gdpPPP: 5200, discount: 0.70, currency: 'MMK' },
  KH: { code: 'KH', name: 'Cambodia', tier: 5, gdpPPP: 4800, discount: 0.70, currency: 'KHR' },
  LK: { code: 'LK', name: 'Sri Lanka', tier: 5, gdpPPP: 8000, discount: 0.70, currency: 'LKR' },
  ZM: { code: 'ZM', name: 'Zambia', tier: 5, gdpPPP: 3900, discount: 0.70, currency: 'ZMW' },
  MW: { code: 'MW', name: 'Malawi', tier: 5, gdpPPP: 1500, discount: 0.70, currency: 'MWK' },
  SN: { code: 'SN', name: 'Senegal', tier: 5, gdpPPP: 4200, discount: 0.70, currency: 'XOF' },
};

// Default to US if country not found
const DEFAULT_COUNTRY: CountryPPPData = { 
  code: 'US', 
  name: 'United States', 
  tier: 1, 
  gdpPPP: 76000, 
  discount: 0,
  currency: 'USD'
};

interface PPPPricingState {
  isLoading: boolean;
  country: CountryPPPData;
  tier: PPPTier;
  getAdjustedPrice: (basePrice: number) => number;
  formatPrice: (price: number) => string;
  showPPPBadge: boolean;
}

/**
 * Hook to detect user's country and calculate PPP-adjusted pricing
 * Uses free IP geolocation API (no API key required)
 */
export function usePPPPricing(): PPPPricingState {
  const [isLoading, setIsLoading] = useState(true);
  const [country, setCountry] = useState<CountryPPPData>(DEFAULT_COUNTRY);

  useEffect(() => {
    const detectCountry = async () => {
      try {
        // Try to get from localStorage first (cache for 24 hours)
        const cached = localStorage.getItem('ppp_country');
        if (cached) {
          const { code, timestamp } = JSON.parse(cached);
          const twentyFourHours = 24 * 60 * 60 * 1000;
          if (Date.now() - timestamp < twentyFourHours && COUNTRY_PPP_DATA[code]) {
            setCountry(COUNTRY_PPP_DATA[code]);
            setIsLoading(false);
            return;
          }
        }

        // Use free IP geolocation service
        const response = await fetch('https://ipapi.co/json/', {
          headers: { 'Accept': 'application/json' }
        });
        
        if (!response.ok) throw new Error('Geolocation failed');
        
        const data = await response.json();
        const countryCode = data.country_code?.toUpperCase();
        
        if (countryCode && COUNTRY_PPP_DATA[countryCode]) {
          setCountry(COUNTRY_PPP_DATA[countryCode]);
          // Cache the result
          localStorage.setItem('ppp_country', JSON.stringify({
            code: countryCode,
            timestamp: Date.now()
          }));
        }
      } catch (error) {
        console.log('PPP detection fallback to default:', error);
        // Default to US pricing if detection fails
      } finally {
        setIsLoading(false);
      }
    };

    detectCountry();
  }, []);

  const tier = PPP_TIERS[country.tier] || PPP_TIERS[1];

  const getAdjustedPrice = (basePrice: number): number => {
    return Math.round(basePrice * tier.multiplier);
  };

  const formatPrice = (price: number): string => {
    return `$${price}`;
  };

  return {
    isLoading,
    country,
    tier,
    getAdjustedPrice,
    formatPrice,
    showPPPBadge: country.tier > 1, // Show badge if not full price
  };
}

/**
 * Get recommended discount for a country code
 */
export function getCountryDiscount(countryCode: string): number {
  const data = COUNTRY_PPP_DATA[countryCode.toUpperCase()];
  return data?.discount ?? 0;
}

/**
 * Get tier info for a country
 */
export function getCountryTier(countryCode: string): PPPTier {
  const data = COUNTRY_PPP_DATA[countryCode.toUpperCase()];
  return PPP_TIERS[data?.tier ?? 1];
}
