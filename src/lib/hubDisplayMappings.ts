// Hub → ONE Board Display Mappings

export const badgeLevelDisplayMap: Record<string, string> = {
  established: "DealMaker",
  black: "DealMaker",
  member: "Member",
  rising: "Rising",
  advisor: "Advisor",
  ambassador: "Ambassador",
};

export const beltColorDisplayMap: Record<string, string> = {
  blue: "Black Teal",
  teal: "Black Teal",
  gold: "Gold",
  platinum: "Platinum",
};

export const beltColorStyleMap: Record<string, string> = {
  blue: "hsl(180, 100%, 25%)",
  teal: "hsl(180, 100%, 25%)",
  gold: "hsl(45, 93%, 47%)",
  platinum: "hsl(0, 0%, 75%)",
};

export const BASELINE_RATING = 4.9;

export function getBadgeDisplayLabel(badgeLevel: string | null | undefined): string {
  if (!badgeLevel) return "Member";
  const normalized = badgeLevel.toLowerCase().trim();
  return badgeLevelDisplayMap[normalized] || badgeLevel;
}

export function getBeltDisplayLabel(beltColor: string | null | undefined): string {
  if (!beltColor) return "";
  const normalized = beltColor.toLowerCase().trim();
  return beltColorDisplayMap[normalized] || beltColor;
}

export function getBeltStyleColor(beltColor: string | null | undefined): string | undefined {
  if (!beltColor) return undefined;
  const normalized = beltColor.toLowerCase().trim();
  return beltColorStyleMap[normalized];
}

export function formatRateDisplay(hourlyRate: number | null | undefined): string {
  if (!hourlyRate) return "Contact for pricing";
  return `$${hourlyRate} / 15 min`;
}

export function formatRateCompact(hourlyRate: number | null | undefined): string {
  if (!hourlyRate) return "Contact";
  return `$${hourlyRate}/15min`;
}

// ============ CURRENCY LOCALIZATION ============

export const supportedCurrencies: Record<string, { symbol: string; name: string }> = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British Pound' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar' },
  AUD: { symbol: 'A$', name: 'Australian Dollar' },
  JPY: { symbol: '¥', name: 'Japanese Yen' },
  CHF: { symbol: 'CHF', name: 'Swiss Franc' },
  CNY: { symbol: '¥', name: 'Chinese Yuan' },
  INR: { symbol: '₹', name: 'Indian Rupee' },
  MXN: { symbol: '$', name: 'Mexican Peso' },
  BRL: { symbol: 'R$', name: 'Brazilian Real' },
  NGN: { symbol: '₦', name: 'Nigerian Naira' },
  ZAR: { symbol: 'R', name: 'South African Rand' },
  AED: { symbol: 'د.إ', name: 'UAE Dirham' },
  SGD: { symbol: 'S$', name: 'Singapore Dollar' },
  HKD: { symbol: 'HK$', name: 'Hong Kong Dollar' },
  KRW: { symbol: '₩', name: 'South Korean Won' },
  SEK: { symbol: 'kr', name: 'Swedish Krona' },
  NZD: { symbol: 'NZ$', name: 'New Zealand Dollar' },
  PHP: { symbol: '₱', name: 'Philippine Peso' },
};

const exchangeRatesToUSD: Record<string, number> = {
  USD: 1, EUR: 1.09, GBP: 1.27, CAD: 0.74, AUD: 0.65,
  JPY: 0.0067, CHF: 1.13, CNY: 0.14, INR: 0.012, MXN: 0.058,
  BRL: 0.20, NGN: 0.00065, ZAR: 0.053, AED: 0.27, SGD: 0.74,
  HKD: 0.13, KRW: 0.00073, SEK: 0.094, NZD: 0.60, PHP: 0.018,
};

export function getUserCurrency(): string {
  try {
    const locale = navigator.language || 'en-US';
    const localeToCurrency: Record<string, string> = {
      'en-US': 'USD', 'en-GB': 'GBP', 'en-CA': 'CAD', 'en-AU': 'AUD',
      'de-DE': 'EUR', 'fr-FR': 'EUR', 'es-ES': 'EUR', 'it-IT': 'EUR',
      'ja-JP': 'JPY', 'zh-CN': 'CNY', 'pt-BR': 'BRL', 'es-MX': 'MXN',
      'hi-IN': 'INR', 'de-CH': 'CHF', 'fr-CH': 'CHF', 'en-NG': 'NGN',
      'en-ZA': 'ZAR', 'ar-AE': 'AED', 'en-SG': 'SGD', 'zh-HK': 'HKD',
      'ko-KR': 'KRW', 'sv-SE': 'SEK', 'en-NZ': 'NZD', 'en-PH': 'PHP',
    };
    return localeToCurrency[locale] || 'USD';
  } catch {
    return 'USD';
  }
}

export function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
  const fromRate = exchangeRatesToUSD[fromCurrency] || 1;
  const toRate = exchangeRatesToUSD[toCurrency] || 1;
  const usdAmount = amount * fromRate;
  return Math.round(usdAmount / toRate);
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = supportedCurrencies[currencyCode];
  if (!currency) return `$${amount}`;

  try {
    return new Intl.NumberFormat(navigator.language || 'en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency.symbol}${amount.toLocaleString()}`;
  }
}

export function formatExpertRate(rate: number | null | undefined, currencyCode?: string): string {
  if (!rate) return "Contact for pricing";
  const code = currencyCode || 'USD';
  return `${formatCurrency(rate, code)} / 15 min`;
}

export function getConvertedRateDisplay(
  rate: number,
  expertCurrency: string,
  visitorCurrency: string
): { original: string; converted: string; showConversion: boolean } {
  const original = `${formatCurrency(rate, expertCurrency)} / 15 min`;

  if (expertCurrency === visitorCurrency) {
    return { original, converted: '', showConversion: false };
  }

  const convertedAmount = convertCurrency(rate, expertCurrency, visitorCurrency);
  const converted = `≈ ${formatCurrency(convertedAmount, visitorCurrency)}`;

  return { original, converted, showConversion: true };
}
