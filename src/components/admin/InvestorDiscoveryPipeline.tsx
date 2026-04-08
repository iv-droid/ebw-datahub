import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Search, Globe, Database, CheckCircle, Loader2, ExternalLink, Building2, MapPin, DollarSign } from 'lucide-react';

interface SearchResult {
  url: string;
  title: string;
  description?: string;
  hasContent: boolean;
}

interface ExtractedInvestor {
  name: string;
  firm_name?: string;
  source_type: string;
  website_url?: string;
  linkedin_url?: string;
  investment_stages?: string[];
  industries?: string[];
  check_size_min?: number;
  check_size_max?: number;
  firm_location?: string;
  target_geographies?: string[];
  investment_thesis?: string;
  focus_areas?: string[];
  invests_in_women_founders?: boolean;
  invests_in_underrepresented?: boolean;
  parent_company?: string;
  innovation_program_name?: string;
  program_type?: string;
}

const sourceTypeLabels: Record<string, string> = {
  vc_fund: 'VC Fund',
  angel: 'Angel Investor',
  corporate_venture: 'Corporate VC',
  family_office: 'Family Office',
  accelerator: 'Accelerator',
  corporate_innovation: 'Corporate Innovation'
};

const stageLabels: Record<string, string> = {
  pre_seed: 'Pre-Seed',
  seed: 'Seed',
  series_a: 'Series A',
  series_b: 'Series B',
  series_c_plus: 'Series C+',
  growth: 'Growth',
  any: 'Any Stage'
};

export function InvestorDiscoveryPipeline() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceType, setSourceType] = useState<string>('');
  const [stage, setStage] = useState<string>('');
  const [industry, setIndustry] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isExtracting, setIsExtracting] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<string | null>(null);
  
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [extractedData, setExtractedData] = useState<Record<string, ExtractedInvestor | null>>({});
  const [savedUrls, setSavedUrls] = useState<Set<string>>(new Set());

  const handleSearch = async () => {
    setIsSearching(true);
    setSearchResults([]);
    setExtractedData({});
    setSavedUrls(new Set());

    try {
      const { data, error } = await supabase.functions.invoke('investor-discovery', {
        body: {
          action: 'search',
          query: searchQuery,
          sourceType: sourceType || undefined,
          stage: stage || undefined,
          industry: industry || undefined,
          limit: 15
        }
      });

      if (error) throw error;

      if (data.success) {
        setSearchResults(data.data.results);
        toast.success(`Found ${data.data.results.length} potential investor sources`);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error('Search error:', err);
      toast.error('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleExtract = async (url: string) => {
    setIsExtracting(url);

    try {
      const { data, error } = await supabase.functions.invoke('investor-discovery', {
        body: {
          action: 'extract',
          url
        }
      });

      if (error) throw error;

      if (data.success && data.data.extracted) {
        setExtractedData(prev => ({ ...prev, [url]: data.data.extracted }));
        toast.success('Investor data extracted successfully');
      } else if (data.data?.raw_content) {
        toast.info('Page scraped but AI extraction failed. Raw content available.');
        setExtractedData(prev => ({ ...prev, [url]: null }));
      } else {
        throw new Error(data.error || 'Extraction failed');
      }
    } catch (err) {
      console.error('Extract error:', err);
      toast.error('Failed to extract investor data');
    } finally {
      setIsExtracting(null);
    }
  };

  const handleSave = async (url: string) => {
    const investor = extractedData[url];
    if (!investor) return;

    setIsSaving(url);

    try {
      const { data, error } = await supabase.functions.invoke('investor-discovery', {
        body: {
          action: 'save',
          investorData: investor,
          sourceUrl: url
        }
      });

      if (error) throw error;

      if (data.success) {
        setSavedUrls(prev => new Set([...prev, url]));
        toast.success(`${investor.name} saved to investor sources`);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save investor source');
    } finally {
      setIsSaving(null);
    }
  };

  const formatCheckSize = (min?: number, max?: number) => {
    if (!min && !max) return null;
    const format = (n: number) => {
      if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
      if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
      return `$${n}`;
    };
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `${format(min)}+`;
    if (max) return `Up to ${format(max)}`;
    return null;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Investor Discovery Pipeline
          </CardTitle>
          <CardDescription>
            Search the web for investor sources, extract structured data with AI, and save to database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Custom Search Query</Label>
              <Input
                placeholder="e.g., climate tech venture capital"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Source Type</Label>
              <Select value={sourceType} onValueChange={setSourceType}>
                <SelectTrigger>
                  <SelectValue placeholder="Any type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any type</SelectItem>
                  <SelectItem value="vc_fund">VC Fund</SelectItem>
                  <SelectItem value="corporate_venture">Corporate VC</SelectItem>
                  <SelectItem value="corporate_innovation">Corporate Innovation</SelectItem>
                  <SelectItem value="accelerator">Accelerator</SelectItem>
                  <SelectItem value="angel">Angel Network</SelectItem>
                  <SelectItem value="family_office">Family Office</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Investment Stage</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger>
                  <SelectValue placeholder="Any stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any stage</SelectItem>
                  <SelectItem value="pre-seed">Pre-Seed</SelectItem>
                  <SelectItem value="seed">Seed</SelectItem>
                  <SelectItem value="series-a">Series A</SelectItem>
                  <SelectItem value="series-b">Series B</SelectItem>
                  <SelectItem value="growth">Growth</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Industry Focus</Label>
              <Input
                placeholder="e.g., fintech, healthcare"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleSearch} disabled={isSearching} className="w-full md:w-auto">
            {isSearching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Globe className="mr-2 h-4 w-4" />
                Search for Investors
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results ({searchResults.length})</CardTitle>
            <CardDescription>
              Extract investor data from each result, then save to your database
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-4">
                {searchResults.map((result, index) => {
                  const extracted = extractedData[result.url];
                  const isSaved = savedUrls.has(result.url);

                  return (
                    <Card key={index} className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm truncate">{result.title}</h4>
                            <a 
                              href={result.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                            >
                              {result.url.substring(0, 60)}...
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          <div className="flex gap-2">
                            {!extracted && !isSaved && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleExtract(result.url)}
                                disabled={isExtracting === result.url}
                              >
                                {isExtracting === result.url ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  'Extract'
                                )}
                              </Button>
                            )}
                            {extracted && !isSaved && (
                              <Button
                                size="sm"
                                onClick={() => handleSave(result.url)}
                                disabled={isSaving === result.url}
                              >
                                {isSaving === result.url ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    <Database className="mr-1 h-4 w-4" />
                                    Save
                                  </>
                                )}
                              </Button>
                            )}
                            {isSaved && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Saved
                              </Badge>
                            )}
                          </div>
                        </div>

                        {result.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {result.description}
                          </p>
                        )}

                        {extracted && (
                          <>
                            <Separator />
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="secondary">
                                  <Building2 className="mr-1 h-3 w-3" />
                                  {extracted.name}
                                </Badge>
                                <Badge variant="outline">
                                  {sourceTypeLabels[extracted.source_type] || extracted.source_type}
                                </Badge>
                                {extracted.firm_location && (
                                  <Badge variant="outline">
                                    <MapPin className="mr-1 h-3 w-3" />
                                    {extracted.firm_location}
                                  </Badge>
                                )}
                                {formatCheckSize(extracted.check_size_min, extracted.check_size_max) && (
                                  <Badge variant="outline">
                                    <DollarSign className="mr-1 h-3 w-3" />
                                    {formatCheckSize(extracted.check_size_min, extracted.check_size_max)}
                                  </Badge>
                                )}
                              </div>

                              {extracted.investment_stages && extracted.investment_stages.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-xs text-muted-foreground">Stages:</span>
                                  {extracted.investment_stages.map((s, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      {stageLabels[s] || s}
                                    </Badge>
                                  ))}
                                </div>
                              )}

                              {extracted.industries && extracted.industries.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-xs text-muted-foreground">Industries:</span>
                                  {extracted.industries.slice(0, 5).map((ind, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      {ind}
                                    </Badge>
                                  ))}
                                  {extracted.industries.length > 5 && (
                                    <span className="text-xs text-muted-foreground">
                                      +{extracted.industries.length - 5} more
                                    </span>
                                  )}
                                </div>
                              )}

                              {extracted.investment_thesis && (
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {extracted.investment_thesis}
                                </p>
                              )}

                              <div className="flex gap-2">
                                {extracted.invests_in_women_founders && (
                                  <Badge className="bg-pink-500/10 text-pink-600 border-pink-500/20">
                                    Women Founders
                                  </Badge>
                                )}
                                {extracted.invests_in_underrepresented && (
                                  <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20">
                                    Diversity Focus
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
