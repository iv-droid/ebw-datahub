import { useState, useEffect } from "react";
import { Link2, Plus, Copy, Check, Trash2, Loader2, ExternalLink, DollarSign, Package, GraduationCap, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface PaymentLink {
  id: string;
  url: string;
  active: boolean;
  productName: string;
  productType: string;
  amount: number;
  currency: string;
  createdAt: string;
}

const productTypes = [
  { value: "service", label: "Service", icon: Calendar },
  { value: "product", label: "Product", icon: Package },
  { value: "course", label: "Course", icon: GraduationCap },
  { value: "session", label: "Session", icon: Calendar },
];

export const PaymentLinkGenerator = () => {
  const [links, setLinks] = useState<PaymentLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stripeNotSetup, setStripeNotSetup] = useState(false);
  
  // Form state
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [productType, setProductType] = useState("service");

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    setIsLoading(true);
    setStripeNotSetup(false);
    try {
      const { data, error } = await supabase.functions.invoke("generate-payment-link", {
        body: { action: "list" },
      });

      if (error) {
        // Check if the error is about Stripe Connect not being set up
        const errorMessage = error.message || '';
        if (errorMessage.includes('Stripe Connect') || errorMessage.includes('connect your Stripe')) {
          setStripeNotSetup(true);
          setLinks([]);
          return; // Don't show error toast for this expected state
        }
        throw error;
      }
      setLinks(data?.paymentLinks || []);
    } catch (err: any) {
      // Check error response for Stripe Connect issues
      const errorMsg = err?.message || err?.context?.body?.error || '';
      if (errorMsg.includes('Stripe Connect') || errorMsg.includes('connect your Stripe') || errorMsg.includes('Expert profile not found')) {
        setStripeNotSetup(true);
        setLinks([]);
        return; // Don't show error toast for this expected state
      }
      console.error("Error fetching payment links:", err);
      toast({
        title: "Error",
        description: "Could not load your payment links",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!productName.trim() || !amount) {
      toast({
        title: "Missing Information",
        description: "Please enter a product name and amount",
        variant: "destructive",
      });
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-payment-link", {
        body: {
          action: "create",
          productName: productName.trim(),
          productDescription: productDescription.trim() || undefined,
          amount: parsedAmount,
          currency,
          productType,
        },
      });

      if (error) throw error;

      if (data?.paymentLink) {
        toast({
          title: "Payment Link Created! 🎉",
          description: "Your hosted checkout link is ready to share",
        });
        
        // Add to local list
        setLinks(prev => [{
          id: data.paymentLink.id,
          url: data.paymentLink.url,
          active: true,
          productName: data.paymentLink.productName,
          productType: data.paymentLink.productType,
          amount: data.paymentLink.amount,
          currency: data.paymentLink.currency,
          createdAt: new Date().toISOString(),
        }, ...prev]);

        // Reset form and close dialog
        setProductName("");
        setProductDescription("");
        setAmount("");
        setProductType("service");
        setIsDialogOpen(false);
      }
    } catch (err) {
      console.error("Error creating payment link:", err);
      toast({
        title: "Creation Failed",
        description: err instanceof Error ? err.message : "Could not create payment link",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopy = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      toast({
        title: "Copied!",
        description: "Payment link copied to clipboard",
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleDeactivate = async (linkId: string) => {
    try {
      const { error } = await supabase.functions.invoke("generate-payment-link", {
        body: { action: "deactivate", paymentLinkId: linkId },
      });

      if (error) throw error;

      setLinks(prev => prev.map(link => 
        link.id === linkId ? { ...link, active: false } : link
      ));

      toast({
        title: "Link Deactivated",
        description: "This payment link is no longer active",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not deactivate payment link",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getTypeIcon = (type: string) => {
    const typeConfig = productTypes.find(t => t.value === type);
    return typeConfig?.icon || Package;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  // Show setup prompt if Stripe Connect isn't configured
  if (stripeNotSetup) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Hosted Payment Links</CardTitle>
          </div>
          <CardDescription>
            Create checkout links for your products and services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Stripe Connect Required</p>
              <p className="text-sm text-muted-foreground mt-1">
                Connect your Stripe account to start creating payment links and receiving payments.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Ask Alexandra to help you set up Stripe Connect for your profile.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Hosted Payment Links</CardTitle>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Create Link
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Payment Link</DialogTitle>
                <DialogDescription>
                  Generate a hosted checkout link for your product or service. 
                  You keep 80%, EBW receives 20% with the EBW Guarantee.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="productType">Type</Label>
                  <Select value={productType} onValueChange={setProductType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {productTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <type.icon className="h-4 w-4" />
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productName">Product/Service Name *</Label>
                  <Input
                    id="productName"
                    placeholder="e.g., Business Strategy Consultation"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productDescription">Description (optional)</Label>
                  <Textarea
                    id="productDescription"
                    placeholder="What's included in this offering..."
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Price *</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="amount"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="99.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="CAD">CAD</SelectItem>
                        <SelectItem value="AUD">AUD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-3 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-muted-foreground">You receive (80%)</span>
                    <span className="font-medium text-green-600">
                      {amount ? formatCurrency(parseFloat(amount) * 0.8, currency) : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">EBW Guarantee Fee (20%)</span>
                    <span className="font-medium">
                      {amount ? formatCurrency(parseFloat(amount) * 0.2, currency) : "—"}
                    </span>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4 mr-2" />
                      Create Link
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <CardDescription>
          Create payment links to embed on your website. Payments auto-split 80/20.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {links.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <Link2 className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No payment links yet</p>
            <p className="text-xs mt-1">Create your first hosted checkout link</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {links.map((link) => {
              const TypeIcon = getTypeIcon(link.productType);
              return (
                <div 
                  key={link.id} 
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    link.active ? "bg-background" : "bg-muted/50 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <TypeIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{link.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(link.amount, link.currency)}
                        {!link.active && " • Inactive"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy(link.url, link.id)}
                      disabled={!link.active}
                    >
                      {copiedId === link.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => window.open(link.url, "_blank")}
                      disabled={!link.active}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    {link.active && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDeactivate(link.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
