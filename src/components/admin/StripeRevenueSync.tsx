import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, DollarSign, TrendingUp, CreditCard, AlertCircle, CheckCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface RevenueSummary {
  totalRevenue: number;
  subscriptionRevenue: number;
  oneTimeRevenue: number;
  commissionsPaid: number;
  netRevenue: number;
  transactionCount: number;
  lastSynced: string | null;
}

interface RevenueEvent {
  id: string;
  event_type: string;
  amount: number;
  currency: string;
  customer_email: string | null;
  product_name: string | null;
  created_at: string;
}

export const StripeRevenueSync = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);

  // Fetch revenue summary
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["revenue-summary"],
    queryFn: async (): Promise<RevenueSummary> => {
      // Get all revenue events
      const { data: events, error } = await supabase
        .from("revenue_events")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      
      const totalRevenue = events?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
      const subscriptionRevenue = events?.filter(e => e.event_type === 'subscription').reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
      const oneTimeRevenue = totalRevenue - subscriptionRevenue;
      
      // Estimate 20% commission
      const commissionsPaid = totalRevenue * 0.20;
      
      return {
        totalRevenue,
        subscriptionRevenue,
        oneTimeRevenue,
        commissionsPaid,
        netRevenue: totalRevenue - commissionsPaid,
        transactionCount: events?.length || 0,
        lastSynced: events?.[0]?.synced_at || null,
      };
    },
  });

  // Fetch recent transactions
  const { data: recentEvents, isLoading: eventsLoading } = useQuery({
    queryKey: ["revenue-events-recent"],
    queryFn: async (): Promise<RevenueEvent[]> => {
      const { data, error } = await supabase
        .from("revenue_events")
        .select("id, event_type, amount, currency, customer_email, product_name, created_at")
        .order("created_at", { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return data || [];
    },
  });

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("stripe-sync", {
        body: { action: "sync_recent" },
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["revenue-summary"] });
      queryClient.invalidateQueries({ queryKey: ["revenue-events-recent"] });
      toast({
        title: "Sync Complete",
        description: `Synced ${data?.chargesSynced || 0} charges and ${data?.invoicesSynced || 0} invoices from Stripe.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await syncMutation.mutateAsync();
    } finally {
      setIsSyncing(false);
    }
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "MMM d, yyyy h:mm a");
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
          <CardHeader className="pb-2">
            <CardDescription>Total Revenue</CardDescription>
            <CardTitle className="text-2xl">
              {summaryLoading ? "..." : formatCurrency(summary?.totalRevenue || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Subscriptions</CardDescription>
            <CardTitle className="text-2xl">
              {summaryLoading ? "..." : formatCurrency(summary?.subscriptionRevenue || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>One-Time</CardDescription>
            <CardTitle className="text-2xl">
              {summaryLoading ? "..." : formatCurrency(summary?.oneTimeRevenue || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="border-amber-500/30">
          <CardHeader className="pb-2">
            <CardDescription>Commissions Paid</CardDescription>
            <CardTitle className="text-2xl text-amber-500">
              -{summaryLoading ? "..." : formatCurrency(summary?.commissionsPaid || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
          <CardHeader className="pb-2">
            <CardDescription>Net Revenue</CardDescription>
            <CardTitle className="text-2xl">
              {summaryLoading ? "..." : formatCurrency(summary?.netRevenue || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Sync Controls */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Stripe Data Sync
            </CardTitle>
            <CardDescription>
              {summary?.lastSynced 
                ? `Last synced: ${formatDate(summary.lastSynced)}`
                : "No data synced yet"
              }
            </CardDescription>
          </div>
          <Button onClick={handleSync} disabled={isSyncing} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? "Syncing..." : "Sync from Stripe"}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>{summary?.transactionCount || 0} transactions synced</span>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              <span>Auto-sync on webhook events</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Latest payments from Stripe</CardDescription>
        </CardHeader>
        <CardContent>
          {eventsLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : recentEvents && recentEvents.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="text-muted-foreground">
                      {formatDate(event.created_at)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={event.event_type === 'subscription' ? 'default' : 'secondary'}>
                        {event.event_type}
                      </Badge>
                    </TableCell>
                    <TableCell>{event.product_name || '-'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {event.customer_email || '-'}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(event.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No transactions synced yet.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Click "Sync from Stripe" to pull in your payment data.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
