/**
 * DeckTheme - Single source of truth for pitch deck styling
 * 
 * This ensures visual consistency across all slide components
 * with locked typography, colors, spacing, and layout rules.
 */

export const DeckTheme = {
  // Typography
  fonts: {
    title: 'font-display', // Cal Sans - headlines
    body: 'font-sans',     // Inter - body text
    accent: 'font-serif',  // Playfair Display - quotes/emphasis
  },
  
  // Font sizes (Tailwind classes)
  typography: {
    slideTitle: 'text-3xl md:text-4xl lg:text-5xl font-bold',
    slideSubtitle: 'text-lg md:text-xl',
    sectionTitle: 'text-2xl md:text-3xl font-bold',
    bodyLarge: 'text-lg md:text-xl',
    bodyMedium: 'text-base md:text-lg',
    bodySmall: 'text-sm',
    caption: 'text-xs',
    metric: 'text-4xl md:text-5xl lg:text-6xl font-bold',
    metricLabel: 'text-sm md:text-base font-medium',
  },
  
  // Spacing scale (used for consistent padding/margins)
  spacing: {
    slideInner: 'p-8 md:p-12 lg:p-16',
    sectionGap: 'gap-8 md:gap-12',
    itemGap: 'gap-4 md:gap-6',
    bulletGap: 'space-y-4 md:space-y-6',
  },
  
  // Corner radius
  radius: {
    card: 'rounded-2xl',
    button: 'rounded-xl',
    badge: 'rounded-full',
    slide: 'rounded-xl',
  },
  
  // Background style variants
  backgrounds: {
    light: 'bg-background',
    dark: 'bg-foreground text-background',
    gradient: 'bg-gradient-to-br from-background via-background to-primary/5',
    gradientDark: 'bg-gradient-to-br from-foreground via-foreground to-primary/20',
    accentLight: 'bg-primary/5',
    accentMedium: 'bg-primary/10',
  },
  
  // Accent colors (using semantic tokens)
  colors: {
    primary: 'text-primary',
    primaryBg: 'bg-primary',
    muted: 'text-muted-foreground',
    success: 'text-green-600',
    warning: 'text-amber-600',
    info: 'text-blue-600',
  },
  
  // Logo placement rules
  logo: {
    position: 'absolute top-6 left-6',
    size: 'h-8 md:h-10',
  },
  
  // Slide footer rules
  footer: {
    position: 'absolute bottom-4 left-6 right-6',
    layout: 'flex items-center justify-between',
    text: 'text-xs text-muted-foreground/50',
  },
  
  // Decorative elements
  decorations: {
    accentLine: 'w-1/3 h-1 bg-gradient-to-r from-primary to-transparent',
    cornerGlow: 'w-1/3 h-1/3 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full',
    cardShadow: 'shadow-lg shadow-primary/5',
  },
  
  // Animation presets
  animations: {
    fadeIn: { initial: { opacity: 0 }, animate: { opacity: 1 } },
    slideUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } },
    slideRight: { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 } },
    scale: { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 } },
  },
  
  // Slide aspect ratio
  aspectRatio: 'aspect-[16/9]',
} as const;

// Helper to generate consistent slide wrapper classes
export function getSlideWrapperClasses(variant: 'light' | 'dark' | 'gradient' = 'light') {
  return `w-full h-full flex flex-col ${DeckTheme.spacing.slideInner} ${DeckTheme.backgrounds[variant]} relative overflow-hidden`;
}

// Helper for footer content
export function getSlideFooter(companyName?: string, slideNumber?: number, totalSlides?: number) {
  return {
    left: companyName || '',
    right: slideNumber && totalSlides ? `${slideNumber} / ${totalSlides}` : '',
  };
}

export type BackgroundVariant = keyof typeof DeckTheme.backgrounds;
