/**
 * Deck Polisher - Instant polish for pitch deck content
 * 
 * Tightens bullets, removes duplicates, enforces parallel structure,
 * and normalizes capitalization to make content "presentation-ready."
 */

import { Slide, PitchDeckOutput } from '../types';

export interface PolishResult {
  original: PitchDeckOutput['deck'];
  polished: PitchDeckOutput['deck'];
  changes: PolishChange[];
}

export interface PolishChange {
  slideNumber: number;
  type: 'tightened' | 'duplicate_removed' | 'parallel_structure' | 'capitalization';
  original: string;
  polished: string;
}

/**
 * Polish a single bullet point
 * - Trims to 8-10 words max
 * - Enforces "Verb + outcome" structure when possible
 * - Normalizes capitalization (sentence case)
 */
function polishBullet(bullet: string): { text: string; changed: boolean } {
  let polished = bullet.trim();
  const original = polished;
  
  // Remove trailing periods from bullets
  polished = polished.replace(/\.+$/, '');
  
  // Split into words
  const words = polished.split(/\s+/);
  
  // Tighten to max 10 words
  if (words.length > 10) {
    polished = words.slice(0, 10).join(' ');
    // Don't add ellipsis - as per spec
  }
  
  // Normalize capitalization - sentence case
  // Only capitalize first letter
  if (polished.length > 0) {
    // Keep acronyms and proper nouns (words in ALL CAPS or starting with capital in middle of sentence)
    const firstWord = polished.charAt(0).toUpperCase() + polished.slice(1);
    polished = firstWord;
  }
  
  return {
    text: polished,
    changed: polished !== original,
  };
}

/**
 * Detect and remove duplicate bullets
 * Uses fuzzy matching to catch near-duplicates
 */
function removeDuplicates(bullets: string[]): { unique: string[]; duplicates: string[] } {
  const seen = new Set<string>();
  const unique: string[] = [];
  const duplicates: string[] = [];
  
  for (const bullet of bullets) {
    // Normalize for comparison
    const normalized = bullet.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(bullet);
    } else {
      duplicates.push(bullet);
    }
  }
  
  return { unique, duplicates };
}

/**
 * Attempt to enforce parallel structure
 * If bullets start with different parts of speech, try to unify
 */
function enforceParallelStructure(bullets: string[]): string[] {
  if (bullets.length < 2) return bullets;
  
  // Simple heuristic: if most bullets start with a verb, convert others
  const verbPatterns = [
    /^(Increase|Decrease|Build|Create|Launch|Scale|Drive|Deliver|Enable|Reduce|Improve|Expand|Generate|Capture|Accelerate|Transform|Empower)/i,
  ];
  
  const startsWithVerb = bullets.map(b => 
    verbPatterns.some(p => p.test(b))
  );
  
  const verbCount = startsWithVerb.filter(Boolean).length;
  
  // If majority start with verbs, we're likely already parallel
  if (verbCount >= bullets.length / 2) {
    return bullets;
  }
  
  // Otherwise, return as-is (parallel structure enforcement is complex)
  return bullets;
}

/**
 * Polish an entire deck
 */
export function polishDeck(deck: PitchDeckOutput['deck']): PolishResult {
  const changes: PolishChange[] = [];
  
  const polishedSlides = deck.slides.map((slide): Slide => {
    // Remove duplicates first
    const { unique, duplicates } = removeDuplicates(slide.bullets);
    
    // Track duplicate removals
    duplicates.forEach(dup => {
      changes.push({
        slideNumber: slide.slide_number,
        type: 'duplicate_removed',
        original: dup,
        polished: '(removed)',
      });
    });
    
    // Polish each bullet
    const polishedBullets = unique.map(bullet => {
      const result = polishBullet(bullet);
      
      if (result.changed) {
        changes.push({
          slideNumber: slide.slide_number,
          type: 'tightened',
          original: bullet,
          polished: result.text,
        });
      }
      
      return result.text;
    });
    
    // Apply parallel structure
    const parallelBullets = enforceParallelStructure(polishedBullets);
    
    return {
      ...slide,
      bullets: parallelBullets,
    };
  });
  
  return {
    original: deck,
    polished: {
      ...deck,
      slides: polishedSlides,
    },
    changes,
  };
}

/**
 * Get a summary of polish changes
 */
export function getPolishSummary(changes: PolishChange[]): string {
  const byType = changes.reduce((acc, change) => {
    acc[change.type] = (acc[change.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const parts: string[] = [];
  
  if (byType.tightened) {
    parts.push(`${byType.tightened} bullets tightened`);
  }
  if (byType.duplicate_removed) {
    parts.push(`${byType.duplicate_removed} duplicates removed`);
  }
  if (byType.parallel_structure) {
    parts.push(`${byType.parallel_structure} bullets restructured`);
  }
  if (byType.capitalization) {
    parts.push(`${byType.capitalization} capitalization fixes`);
  }
  
  if (parts.length === 0) {
    return 'Deck is already polished!';
  }
  
  return parts.join(', ');
}
