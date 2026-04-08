/**
 * DailyInspirationCards
 * 
 * Two side-by-side cards:
 * - Left: Daily Bible verse with inspiring image
 * - Right: Related overcoming quote from a famous person
 * 
 * Includes a toggle to hide the Bible verse card.
 * Rotates daily based on the day of the year.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { BookOpen, Quote } from 'lucide-react';

// Local inspiration images
import imgMountainSunrise from '@/assets/inspiration/mountain-sunrise.jpg';
import imgOceanSunrise from '@/assets/inspiration/ocean-sunrise.jpg';
import imgForestPath from '@/assets/inspiration/forest-path.jpg';
import imgWheatField from '@/assets/inspiration/wheat-field.jpg';
import imgCalmLake from '@/assets/inspiration/calm-lake.jpg';
import imgSunriseClouds from '@/assets/inspiration/sunrise-clouds.jpg';
import imgDawnBreaking from '@/assets/inspiration/dawn-breaking.jpg';

interface DailyPair {
  verse: string;
  verseRef: string;
  quote: string;
  quoteAuthor: string;
  image: string;
}

const DAILY_PAIRS: DailyPair[] = [
  {
    verse: "I can do all things through Christ who strengthens me.",
    verseRef: "Philippians 4:13",
    quote: "Strength does not come from winning. Your struggles develop your strengths.",
    quoteAuthor: "Arnold Schwarzenegger",
    image: imgMountainSunrise,
  },
  {
    verse: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
    verseRef: "Jeremiah 29:11",
    quote: "The only impossible journey is the one you never begin.",
    quoteAuthor: "Tony Robbins",
    image: imgOceanSunrise,
  },
  {
    verse: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
    verseRef: "Joshua 1:9",
    quote: "Courage is not the absence of fear, but the triumph over it.",
    quoteAuthor: "Nelson Mandela",
    image: imgForestPath,
  },
  {
    verse: "And we know that in all things God works for the good of those who love him.",
    verseRef: "Romans 8:28",
    quote: "Turn your wounds into wisdom.",
    quoteAuthor: "Oprah Winfrey",
    image: imgWheatField,
  },
  {
    verse: "Trust in the Lord with all your heart and lean not on your own understanding.",
    verseRef: "Proverbs 3:5",
    quote: "Faith is taking the first step even when you don't see the whole staircase.",
    quoteAuthor: "Martin Luther King Jr.",
    image: imgMountainSunrise,
  },
  {
    verse: "The Lord is my shepherd, I lack nothing.",
    verseRef: "Psalm 23:1",
    quote: "It is during our darkest moments that we must focus to see the light.",
    quoteAuthor: "Aristotle",
    image: imgForestPath,
  },
  {
    verse: "But those who hope in the Lord will renew their strength. They will soar on wings like eagles.",
    verseRef: "Isaiah 40:31",
    quote: "You were born with wings, why prefer to crawl through life?",
    quoteAuthor: "Rumi",
    image: imgSunriseClouds,
  },
  {
    verse: "Cast all your anxiety on him because he cares for you.",
    verseRef: "1 Peter 5:7",
    quote: "You gain strength, courage, and confidence by every experience in which you stop to look fear in the face.",
    quoteAuthor: "Eleanor Roosevelt",
    image: imgCalmLake,
  },
  {
    verse: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
    verseRef: "Psalm 34:18",
    quote: "Out of suffering have emerged the strongest souls; the most massive characters are seared with scars.",
    quoteAuthor: "Khalil Gibran",
    image: imgSunriseClouds,
  },
  {
    verse: "God is our refuge and strength, an ever-present help in trouble.",
    verseRef: "Psalm 46:1",
    quote: "The human spirit is stronger than anything that can happen to it.",
    quoteAuthor: "C.C. Scott",
    image: imgMountainSunrise,
  },
  {
    verse: "He gives strength to the weary and increases the power of the weak.",
    verseRef: "Isaiah 40:29",
    quote: "Persistence and resilience only come from having been given the chance to work through difficult problems.",
    quoteAuthor: "Gever Tulley",
    image: imgWheatField,
  },
  {
    verse: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.",
    verseRef: "Philippians 4:6",
    quote: "Almost everything will work again if you unplug it for a few minutes, including you.",
    quoteAuthor: "Anne Lamott",
    image: imgForestPath,
  },
  {
    verse: "When you pass through the waters, I will be with you.",
    verseRef: "Isaiah 43:2",
    quote: "A smooth sea never made a skilled sailor.",
    quoteAuthor: "Franklin D. Roosevelt",
    image: imgOceanSunrise,
  },
  {
    verse: "Weeping may stay for the night, but rejoicing comes in the morning.",
    verseRef: "Psalm 30:5",
    quote: "The darkest hour has only sixty minutes.",
    quoteAuthor: "Morris Mandel",
    image: imgDawnBreaking,
  },
];

function getDailyIndex(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return dayOfYear % DAILY_PAIRS.length;
}

const STORAGE_KEY = 'ebw-show-bible-verse';

export function DailyInspirationCards() {
  const [showBible, setShowBible] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored !== null ? stored === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(showBible));
  }, [showBible]);

  const pair = DAILY_PAIRS[getDailyIndex()];

  return (
    <div className="space-y-2">
      {/* Toggle */}
      <div className="flex items-center justify-end gap-2">
        <Label htmlFor="bible-toggle" className="text-xs text-muted-foreground cursor-pointer">
          {showBible ? 'Scripture & Quote' : 'Quote Only'}
        </Label>
        <Switch
          id="bible-toggle"
          checked={showBible}
          onCheckedChange={setShowBible}
          className="data-[state=checked]:bg-primary"
        />
      </div>

      <div className={`grid gap-3 ${showBible ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        {/* Left: Bible Verse Card */}
        {showBible && (
          <Card className="overflow-hidden border-none shadow-md">
            <div className="relative h-32 sm:h-36">
              <img
                src={pair.image}
                alt="Inspiring landscape"
                className="w-full h-full object-cover object-bottom"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <BookOpen className="w-3.5 h-3.5 text-white/80" />
                  <span className="text-[10px] uppercase tracking-wider text-white/70 font-medium">
                    Daily Verse
                  </span>
                </div>
                <p className="text-white text-sm font-medium leading-snug line-clamp-3">
                  "{pair.verse}"
                </p>
                <p className="text-white/60 text-xs mt-1.5 font-medium">— {pair.verseRef}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Right: Overcoming Quote Card */}
        <Card className="border border-border bg-gradient-to-br from-white to-[hsl(30,20%,96%)] shadow-md">
          <CardContent className="p-4 flex flex-col justify-center h-32 sm:h-36">
            <div className="flex items-center gap-1.5 mb-2">
              <Quote className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                On Overcoming
              </span>
            </div>
            <p className="text-foreground text-sm font-medium leading-snug mb-2 line-clamp-3">
              "{pair.quote}"
            </p>
            <p className="text-muted-foreground text-xs font-medium">— {pair.quoteAuthor}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
