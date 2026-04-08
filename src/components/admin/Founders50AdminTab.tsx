/**
 * Founders 50 Admin Roster Tab
 * Shows live reconciliation view for all F50 members
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

interface F50Member {
  user_id: string;
  full_name: string | null;
  email: string | null;
  assessment_id: string | null;
  assessment_source: string | null;
  assessment_status: string | null;
  has_lite: boolean;
  wallet_credits: number;
  duplicate_flag: boolean;
  orphan_flag: boolean;
}

export function Founders50AdminTab() {
  const { data: members, isLoading } = useQuery({
    queryKey: ["admin-f50-roster"],
    queryFn: async () => {
      // Get all F50 profiles
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, foundhers50")
        .eq("foundhers50", true)
        .order("full_name");

      if (error) throw error;
      if (!profiles) return [];

      // Batch fetch related data
      const userIds = profiles.map((p) => p.id);

      const [assessments, wallets, liteResponses, emailDupes] = await Promise.all([
        supabase
          .from("assessment_data")
          .select("user_id, id, source, status")
          .in("user_id", userIds),
        supabase
          .from("wallet_balances")
          .select("user_id, credits")
          .in("user_id", userIds),
        supabase
          .from("assessment_responses")
          .select("user_id")
          .in("user_id", userIds),
        // Check for duplicate emails
        supabase
          .from("profiles")
          .select("email")
          .in("email", profiles.map((p) => p.email).filter(Boolean) as string[]),
      ]);

      // Build email count map for duplicate detection
      const emailCounts: Record<string, number> = {};
      emailDupes.data?.forEach((p) => {
        if (p.email) emailCounts[p.email] = (emailCounts[p.email] || 0) + 1;
      });

      // Build maps
      const assessmentMap = new Map<string, typeof assessments.data extends (infer T)[] ? T : never>();
      assessments.data?.forEach((a) => {
        // Keep the most relevant (completed > uploaded > imported)
        const existing = assessmentMap.get(a.user_id);
        if (!existing || a.status === "completed") {
          assessmentMap.set(a.user_id, a);
        }
      });

      const walletMap = new Map<string, number>();
      wallets.data?.forEach((w) => walletMap.set(w.user_id, w.credits));

      const liteSet = new Set<string>();
      liteResponses.data?.forEach((r) => { if (r.user_id) liteSet.add(r.user_id); });

      return profiles.map((p): F50Member => {
        const assessment = assessmentMap.get(p.id);
        return {
          user_id: p.id,
          full_name: p.full_name,
          email: p.email,
          assessment_id: assessment?.id ?? null,
          assessment_source: assessment?.source ?? null,
          assessment_status: assessment?.status ?? null,
          has_lite: liteSet.has(p.id),
          wallet_credits: walletMap.get(p.id) ?? 0,
          duplicate_flag: (p.email && emailCounts[p.email] > 1) || false,
          orphan_flag: false,
        };
      });
    },
    staleTime: 30_000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-muted-foreground">Loading Founders 50 roster...</span>
      </div>
    );
  }

  const ready = members?.filter((m) => m.assessment_status === "completed") ?? [];
  const needsReview = members?.filter((m) => m.duplicate_flag || (m.assessment_status && m.assessment_status !== "completed")) ?? [];
  const missing = members?.filter((m) => !m.assessment_id) ?? [];

  const StatusIcon = ({ status }: { status: string | null }) => {
    if (status === "completed") return <CheckCircle2 className="w-4 h-4 text-primary" />;
    if (status === "uploaded" || status === "processing") return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    return <XCircle className="w-4 h-4 text-muted-foreground" />;
  };

  const renderRow = (m: F50Member) => (
    <TableRow key={m.user_id}>
      <TableCell className="font-medium">{m.full_name || "—"}</TableCell>
      <TableCell className="text-xs">{m.email}</TableCell>
      <TableCell>
        <div className="flex items-center gap-1.5">
          <StatusIcon status={m.assessment_status} />
          <span className="text-xs">{m.assessment_status || "None"}</span>
        </div>
      </TableCell>
      <TableCell className="text-xs">{m.assessment_source || "—"}</TableCell>
      <TableCell className="text-center">
        {m.has_lite ? <CheckCircle2 className="w-4 h-4 text-primary mx-auto" /> : <span className="text-muted-foreground">—</span>}
      </TableCell>
      <TableCell className="text-right font-mono text-xs">{m.wallet_credits}</TableCell>
      <TableCell>
        <div className="flex gap-1">
          {m.duplicate_flag && <Badge variant="destructive" className="text-[10px] px-1.5">DUPE</Badge>}
          {m.assessment_status === "uploaded" && <Badge variant="secondary" className="text-[10px] px-1.5">REVIEW</Badge>}
        </div>
      </TableCell>
    </TableRow>
  );

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-primary">{ready.length}</div>
          <div className="text-xs text-muted-foreground">Fully Ready</div>
        </div>
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{needsReview.length}</div>
          <div className="text-xs text-muted-foreground">Needs Review</div>
        </div>
        <div className="bg-muted border border-border rounded-lg p-4 text-center">
          <div className="text-2xl font-bold">{missing.length}</div>
          <div className="text-xs text-muted-foreground">No Assessment</div>
        </div>
      </div>

      {/* Full Table */}
      <ScrollArea className="h-[500px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Full Assessment</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="text-center">Lite</TableHead>
              <TableHead className="text-right">BANXX</TableHead>
              <TableHead>Flags</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members?.map(renderRow)}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
