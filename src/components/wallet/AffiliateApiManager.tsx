import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Copy, Key, Plus, Trash2, Code, BarChart3, RefreshCw, Eye, EyeOff, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface AffiliateApiManagerProps {
  userId: string;
}

interface ApiKey {
  id: string;
  api_key: string;
  api_key_prefix: string;
  name: string;
  is_active: boolean;
  allowed_domains: string[];
  rate_limit_per_hour: number;
  last_used_at: string | null;
  total_requests: number;
  created_at: string;
}

export function AffiliateApiManager({ userId }: AffiliateApiManagerProps) {
  const queryClient = useQueryClient();
  const [newKeyName, setNewKeyName] = useState("Website Integration");
  const [newKeyDomains, setNewKeyDomains] = useState("");
  const [showFullKey, setShowFullKey] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const refCode = userId.slice(0, 8).toUpperCase();

  // Fetch API keys
  const { data: apiKeys, isLoading } = useQuery({
    queryKey: ["affiliate-api-keys", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("affiliate_api_keys")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as ApiKey[];
    },
  });

  // Fetch API events for stats
  const { data: apiStats } = useQuery({
    queryKey: ["affiliate-api-stats", userId],
    queryFn: async () => {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      
      const { count: clicks } = await supabase
        .from("affiliate_api_events")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("event_type", "click")
        .gte("created_at", thirtyDaysAgo);

      const { count: conversions } = await supabase
        .from("affiliate_api_events")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("event_type", "conversion")
        .gte("created_at", thirtyDaysAgo);

      return {
        clicks_30d: clicks || 0,
        conversions_30d: conversions || 0,
      };
    },
  });

  // Generate new API key
  const generateKeyMutation = useMutation({
    mutationFn: async () => {
      // Generate a secure API key
      const array = new Uint8Array(32);
      crypto.getRandomValues(array);
      const apiKey = "ebw_" + Array.from(array, b => b.toString(16).padStart(2, "0")).join("");
      const prefix = apiKey.slice(0, 12);

      const domains = newKeyDomains
        .split(",")
        .map(d => d.trim())
        .filter(d => d.length > 0);

      const { error } = await supabase.from("affiliate_api_keys").insert({
        user_id: userId,
        api_key: apiKey,
        api_key_prefix: prefix,
        name: newKeyName || "Website Integration",
        allowed_domains: domains,
      });

      if (error) throw error;
      return apiKey;
    },
    onSuccess: (newKey) => {
      queryClient.invalidateQueries({ queryKey: ["affiliate-api-keys"] });
      toast.success("API key created! Copy it now - it won't be shown again.");
      setShowFullKey(newKey);
      setCreateDialogOpen(false);
      setNewKeyName("Website Integration");
      setNewKeyDomains("");
    },
    onError: (error) => {
      toast.error("Failed to create API key: " + error.message);
    },
  });

  // Delete API key
  const deleteKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      const { error } = await supabase
        .from("affiliate_api_keys")
        .delete()
        .eq("id", keyId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affiliate-api-keys"] });
      toast.success("API key deleted");
    },
    onError: (error) => {
      toast.error("Failed to delete: " + error.message);
    },
  });

  // Toggle key active status
  const toggleKeyMutation = useMutation({
    mutationFn: async ({ keyId, isActive }: { keyId: string; isActive: boolean }) => {
      const { error } = await supabase
        .from("affiliate_api_keys")
        .update({ is_active: isActive })
        .eq("id", keyId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affiliate-api-keys"] });
      toast.success("API key updated");
    },
  });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const embedCode = `<!-- EBW Affiliate Widget -->
<script>
(function() {
  var apiKey = "YOUR_API_KEY_HERE";
  var refCode = "${refCode}";
  
  // Track page view as click
  fetch("https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/affiliate-api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      action: "track_click",
      source_url: window.location.href
    })
  });
  
  // Add referral code to all internal links
  document.querySelectorAll('a[href*="ebwnetworks.com"], a[href*="one.ebwnetworks.com"]').forEach(function(link) {
    var url = new URL(link.href);
    url.searchParams.set("ref", refCode);
    link.href = url.toString();
  });
})();
</script>`;

  const jsSnippet = `// Track a click
await fetch("https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/affiliate-api", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "YOUR_API_KEY"
  },
  body: JSON.stringify({ action: "track_click" })
});

// Track a conversion
await fetch("https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/affiliate-api", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "YOUR_API_KEY"
  },
  body: JSON.stringify({ 
    action: "track_conversion",
    conversion_type: "signup",
    conversion_value: 100
  })
});

// Get your stats
const stats = await fetch("https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/affiliate-api?action=get_stats", {
  headers: { "x-api-key": "YOUR_API_KEY" }
}).then(r => r.json());`;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-feature" />
              Affiliate API
            </CardTitle>
            <CardDescription>
              Integrate referral tracking into your own website
            </CardDescription>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Create API Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New API Key</DialogTitle>
                <DialogDescription>
                  Generate an API key to integrate with your website
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Key Name</Label>
                  <Input
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="e.g., Main Website, Landing Page"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Allowed Domains (optional)</Label>
                  <Input
                    value={newKeyDomains}
                    onChange={(e) => setNewKeyDomains(e.target.value)}
                    placeholder="e.g., mysite.com, blog.mysite.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    Comma-separated. Leave empty to allow all domains.
                  </p>
                </div>
                <Button 
                  onClick={() => generateKeyMutation.mutate()}
                  disabled={generateKeyMutation.isPending}
                  className="w-full"
                >
                  {generateKeyMutation.isPending ? "Generating..." : "Generate API Key"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-primary">{apiStats?.clicks_30d || 0}</p>
            <p className="text-xs text-muted-foreground">API Clicks (30d)</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-feature">{apiStats?.conversions_30d || 0}</p>
            <p className="text-xs text-muted-foreground">Conversions (30d)</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{apiKeys?.length || 0}</p>
            <p className="text-xs text-muted-foreground">Active Keys</p>
          </div>
        </div>

        {/* Show newly created key */}
        {showFullKey && (
          <div className="bg-feature/10 border border-feature/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-feature">🔑 Your New API Key</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFullKey(null)}
              >
                Dismiss
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-background p-2 rounded text-xs break-all">
                {showFullKey}
              </code>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(showFullKey, "API key")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              ⚠️ Save this key now! It won't be shown again.
            </p>
          </div>
        )}

        <Tabs defaultValue="keys">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="keys" className="gap-2">
              <Key className="h-4 w-4" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="embed" className="gap-2">
              <Code className="h-4 w-4" />
              Embed Code
            </TabsTrigger>
            <TabsTrigger value="docs" className="gap-2">
              <ExternalLink className="h-4 w-4" />
              API Docs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="keys" className="space-y-3 mt-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : apiKeys?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Key className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No API keys yet</p>
                <p className="text-sm">Create one to start tracking referrals from your website</p>
              </div>
            ) : (
              apiKeys?.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{key.name}</p>
                      <Badge variant={key.is_active ? "default" : "secondary"}>
                        {key.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <code className="text-xs text-muted-foreground">
                      {key.api_key_prefix}...
                    </code>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span>{key.total_requests} requests</span>
                      {key.last_used_at && (
                        <span>Last used: {new Date(key.last_used_at).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleKeyMutation.mutate({ 
                        keyId: key.id, 
                        isActive: !key.is_active 
                      })}
                    >
                      {key.is_active ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        if (confirm("Delete this API key? This cannot be undone.")) {
                          deleteKeyMutation.mutate(key.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          <TabsContent value="embed" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Quick Embed (Copy to your website)</Label>
              <div className="relative">
                <Textarea
                  value={embedCode}
                  readOnly
                  className="font-mono text-xs h-48"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(embedCode, "Embed code")}
                >
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Replace YOUR_API_KEY_HERE with your actual API key
              </p>
            </div>
          </TabsContent>

          <TabsContent value="docs" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>API Endpoint</Label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-muted p-2 rounded text-xs">
                  POST https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/affiliate-api
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(
                    "https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1/affiliate-api",
                    "API URL"
                  )}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Your Referral Code</Label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-muted p-2 rounded text-sm font-bold">
                  {refCode}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(refCode, "Referral code")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>JavaScript Examples</Label>
              <div className="relative">
                <Textarea
                  value={jsSnippet}
                  readOnly
                  className="font-mono text-xs h-64"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(jsSnippet, "Code examples")}
                >
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <p className="font-medium">Available Actions:</p>
              <ul className="text-sm space-y-1">
                <li><code className="bg-muted px-1 rounded">track_click</code> - Record a referral click (+1 credit for unique)</li>
                <li><code className="bg-muted px-1 rounded">track_conversion</code> - Record a conversion (+5 credits)</li>
                <li><code className="bg-muted px-1 rounded">get_stats</code> - Get your referral statistics</li>
                <li><code className="bg-muted px-1 rounded">get_widget_config</code> - Get your profile for widgets</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
