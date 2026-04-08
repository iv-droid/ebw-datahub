import { supabase } from '@/integrations/supabase/client';

type FirecrawlResponse<T = any> = {
  success: boolean;
  error?: string;
  data?: T;
};

type ScrapeOptions = {
  formats?: (
    | 'markdown' | 'html' | 'rawHtml' | 'links' | 'screenshot' | 'branding' | 'summary'
    | { type: 'json'; schema?: object; prompt?: string }
  )[];
  onlyMainContent?: boolean;
  waitFor?: number;
  location?: { country?: string; languages?: string[] };
};

type SearchOptions = {
  limit?: number;
  lang?: string;
  country?: string;
  tbs?: string;
  scrapeOptions?: { formats?: ('markdown' | 'html')[] };
};

type MapOptions = {
  search?: string;
  limit?: number;
  includeSubdomains?: boolean;
};

export const firecrawlApi = {
  // Scrape a single URL - useful for getting investor firm details
  async scrape(url: string, options?: ScrapeOptions): Promise<FirecrawlResponse> {
    const { data, error } = await supabase.functions.invoke('firecrawl-scrape', {
      body: { url, options },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return data;
  },

  // Search the web - useful for discovering investor sources
  async search(query: string, options?: SearchOptions): Promise<FirecrawlResponse> {
    const { data, error } = await supabase.functions.invoke('firecrawl-search', {
      body: { query, options },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return data;
  },

  // Map a website to discover all URLs - useful for crawling VC directories
  async map(url: string, options?: MapOptions): Promise<FirecrawlResponse> {
    const { data, error } = await supabase.functions.invoke('firecrawl-map', {
      body: { url, options },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return data;
  },

  // Helper: Search for VCs by focus area
  async searchInvestors(focus: string, stage?: string): Promise<FirecrawlResponse> {
    const query = stage 
      ? `${focus} venture capital investors ${stage} stage`
      : `${focus} venture capital investors`;
    
    return this.search(query, { 
      limit: 20,
      scrapeOptions: { formats: ['markdown'] }
    });
  },

  // Helper: Scrape VC firm website for investment criteria
  async scrapeInvestorProfile(firmUrl: string): Promise<FirecrawlResponse> {
    return this.scrape(firmUrl, {
      formats: ['markdown', 'links'],
      onlyMainContent: true
    });
  },

  // Helper: Map a VC directory to find all investor pages
  async mapInvestorDirectory(directoryUrl: string, searchTerm?: string): Promise<FirecrawlResponse> {
    return this.map(directoryUrl, {
      search: searchTerm,
      limit: 500,
      includeSubdomains: true
    });
  }
};
