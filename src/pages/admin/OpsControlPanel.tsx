import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Play, Eye, Loader2, CheckCircle, XCircle, Upload, ClipboardList, FileUp, Check, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface RunResult {
  status: "idle" | "loading" | "success" | "error";
  data?: any;
  error?: string;
}

interface OpsFunction {
  id: string;
  label: string;
  description: string;
  functionName: string;
  body: Record<string, unknown>;
  variant: "outline" | "default";
  icon: typeof Eye;
  confirm?: boolean;
}

const OPS_FUNCTIONS: OpsFunction[] = [
  {
    id: "backfill-dry",
    label: "Backfill Profiles — Dry Run",
    description: "Audit first 5 users. No writes.",
    functionName: "backfill-profiles",
    body: { batch_size: 5, dry_run: true },
    variant: "outline",
    icon: Eye,
  },
  {
    id: "backfill-write",
    label: "Backfill Profiles — Real Write",
    description: "Create/update profiles + pages + wallets for first 5 users.",
    functionName: "backfill-profiles",
    body: { batch_size: 5, dry_run: false },
    variant: "default",
    icon: Play,
    confirm: true,
  },
  {
    id: "repair-audit",
    label: "Assessment Data — Audit Quality",
    description: "Scan all full assessments and report narrative field completeness.",
    functionName: "repair-assessments",
    body: { action: "audit", batch_size: 50 },
    variant: "outline",
    icon: Eye,
  },
  {
    id: "orchestrator-dry",
    label: "Nightly Orchestrator — Dry Run",
    description: "Run matchmaker/opportunity/signal agents. No writes.",
    functionName: "nightly-orchestrator",
    body: { dry_run: true },
    variant: "outline",
    icon: Eye,
  },
  {
    id: "orchestrator-write",
    label: "Nightly Orchestrator — Real Run",
    description: "Run agents and write results through overnight-finds-writer.",
    functionName: "nightly-orchestrator",
    body: { dry_run: false },
    variant: "default",
    icon: Play,
    confirm: true,
  },
];

const INCOMPLETE_RECORDS = [
  { user_id: "bcfa87b0-a037-42de-95cf-7f06a3229217", source: "brilliant-legacy", score: 71, headline: "Systems-Level Impact Investing", business: null, quality: "minimal" },
  { user_id: "2e830621-a0ac-4ebe-beb7-629bac7da40d", source: "brilliant-legacy", score: 70, headline: null, business: null, quality: "minimal" },
  { user_id: "804a3386-3789-4cc7-9809-48d5025228c9", source: "brilliant-legacy", score: 66, headline: "Sales Training & Events", business: "Perfect Pitch Group", quality: "minimal" },
  { user_id: "b3874ebc-93f3-4e56-a5dc-80b006361dfc", source: "brilliant-legacy", score: 65, headline: null, business: null, quality: "minimal" },
  { user_id: "a8ef1a2c-bb44-45ea-9881-54bb4530754f", source: "brilliant-legacy", score: 65, headline: null, business: null, quality: "minimal" },
  { user_id: "ccfaa87f-07d2-449d-93d3-2405e07a39c4", source: "brilliant-legacy", score: 65, headline: null, business: null, quality: "minimal" },
  { user_id: "7d44f7a9-5043-4b59-a115-43c7365751c9", source: "brilliant-legacy", score: 65, headline: null, business: null, quality: "minimal" },
  { user_id: "b502c275-41fd-4eae-bff5-fbdf002e19f2", source: "brilliant-legacy", score: 65, headline: "Healthcare Leadership", business: "South Texas Physician Alliance", quality: "minimal" },
  { user_id: "f5d87dbb-d97c-4110-aabe-01edc743170e", source: "brilliant-legacy", score: 65, headline: "Fine Jewelry & Retail", business: "The Black Pearl Gallery", quality: "minimal" },
  { user_id: "d005ee76-90dd-4d24-a20c-2e721b91596d", source: "brilliant-legacy", score: 64, headline: "Film & Entertainment Venue", business: "Cinema Toast House", quality: "minimal" },
  { user_id: "a13bbe06-1a14-4e58-9fc6-e35e0b326917", source: "brilliant-legacy", score: 61, headline: "Community Foundation & Nonprofit Tech", business: null, quality: "minimal" },
  { user_id: "4c122a17-5602-4381-b2fe-f1dcc9499563", source: "brilliant-legacy", score: 61, headline: "Ghostwriting & Creative Services", business: "Creating with Words", quality: "minimal" },
  { user_id: "40ffbdd6-153f-43e7-962b-764b00f05fa5", source: "brilliant-legacy", score: 60, headline: "Publishing Entrepreneur", business: "Marigold Press Books", quality: "minimal" },
  { user_id: "9f86c6b6-2de5-4556-80d5-576e4318c0bd", source: "brilliant-legacy", score: 56, headline: "AI Automation Consulting", business: null, quality: "minimal" },
  { user_id: "8848da1d-6d58-400e-adff-e37a68815ec8", source: "brilliant-legacy", score: 55, headline: "Writing & Consulting for Mission-Driven Orgs", business: null, quality: "minimal" },
  { user_id: "9ec45647-659f-4de8-9130-12aa3c8fbdf9", source: "brilliant-legacy", score: 54, headline: "Tutoring & Educational Services", business: null, quality: "minimal" },
  { user_id: "2afd5c6d-b949-4c83-ba5f-902321958163", source: "brilliant-legacy", score: 53, headline: "Policy & Advocacy", business: null, quality: "minimal" },
  { user_id: "db22cdae-85b0-4125-902d-6fd2a9494104", source: "brilliant-legacy", score: 49, headline: "Women Community & Wellness", business: "Pink Lady Posse", quality: "minimal" },
  { user_id: "96210886-4ad7-4265-8c45-2390eaa90545", source: "brilliant-legacy", score: 47, headline: null, business: null, quality: "minimal" },
  { user_id: "9d5e17a9-3db1-4af0-8819-aa76e204fa51", source: "brilliant-legacy", score: 32, headline: "Education, AI Ethics & Authorship", business: null, quality: "minimal" },
  { user_id: "f682a64e-9c80-472d-bf89-b5668d4ec44d", source: "p2-blueprint", score: null, headline: null, business: null, quality: "minimal" },
  { user_id: "65d61f77-bd6c-4323-941e-ef9ebce82ec5", source: "p2-blueprint", score: null, headline: null, business: null, quality: "minimal" },
];

export default function OpsControlPanel() {
  const { user, loading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const [results, setResults] = useState<Record<string, RunResult>>({});
  const [batchJson, setBatchJson] = useState("");
  const [batchResult, setBatchResult] = useState<RunResult>({ status: "idle" });
  const [showChecklist, setShowChecklist] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberResults, setMemberResults] = useState<any[]>([]);
  const [searchingMembers, setSearchingMembers] = useState(false);

  // PDF import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pdfStatus, setPdfStatus] = useState<"idle" | "parsing" | "parsed" | "repairing" | "done" | "error">("idle");
  const [pdfExtracted, setPdfExtracted] = useState<any>(null);
  const [pdfError, setPdfError] = useState<string>("");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [pdfFilename, setPdfFilename] = useState("");
  const [repairResult, setRepairResult] = useState<any>(null);

  const searchMembers = async () => {
    if (!memberSearch.trim()) return;
    setSearchingMembers(true);
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .or(`full_name.ilike.%${memberSearch}%,email.ilike.%${memberSearch}%`)
        .limit(10);
      setMemberResults(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setSearchingMembers(false);
    }
  };

  // Manual badge review state
  const [reviewUserId, setReviewUserId] = useState("");
  const [reviewBeltColor, setReviewBeltColor] = useState("");
  const [reviewBadgeLevel, setReviewBadgeLevel] = useState("");
  const [reviewPriorExp, setReviewPriorExp] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewStatus, setReviewStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [reviewResult, setReviewResult] = useState<any>(null);
  const [reviewLookup, setReviewLookup] = useState<any>(null);

  const BELT_OPTIONS = ['white', 'yellow', 'orange', 'green', 'blue', 'purple', 'black'];
  const BADGE_LEVEL_OPTIONS = ['emerging', 'rising', 'established', 'growing', 'leading', 'visionary', 'pioneer', 'trailblazer', 'owning', 'deal_maker', 'proven', 'scaling'];

  const lookupUser = async () => {
    if (!reviewUserId.trim()) return;
    setReviewStatus("loading");
    try {
      const { data: ad } = await supabase.from('assessment_data').select('user_id, overall_score, business_name, reviewed_belt_color, reviewed_badge_level, reviewed_prior_experience_level, reviewed_status_source, reviewed_notes').eq('user_id', reviewUserId.trim()).maybeSingle();
      const { data: np } = await supabase.from('network_profiles').select('user_id, display_name, effective_belt_color, effective_badge_level, reviewed_belt_color, reviewed_badge_level, business_name').eq('user_id', reviewUserId.trim()).maybeSingle();
      setReviewLookup({ assessment: ad, profile: np });
      if (ad?.reviewed_belt_color) setReviewBeltColor(ad.reviewed_belt_color);
      if (ad?.reviewed_badge_level) setReviewBadgeLevel(ad.reviewed_badge_level);
      if (ad?.reviewed_prior_experience_level) setReviewPriorExp(ad.reviewed_prior_experience_level);
      if (ad?.reviewed_notes) setReviewNotes(ad.reviewed_notes);
      setReviewStatus("idle");
    } catch (err: any) {
      setReviewStatus("error");
      setReviewResult({ error: err.message });
    }
  };

  const submitReview = async () => {
    if (!reviewUserId.trim() || !reviewBeltColor) return;
    if (!window.confirm(`Write reviewed badge/belt for ${reviewUserId.slice(0, 8)}…?`)) return;
    setReviewStatus("loading");
    try {
      // Update assessment_data
      const { error: adErr } = await supabase.from('assessment_data').update({
        reviewed_belt_color: reviewBeltColor,
        reviewed_badge_level: reviewBadgeLevel || null,
        reviewed_prior_experience_level: reviewPriorExp || null,
        reviewed_status_source: 'manual_review',
        reviewed_at: new Date().toISOString(),
        reviewed_by: 'admin_manual',
        reviewed_notes: reviewNotes || null,
      }).eq('user_id', reviewUserId.trim());
      if (adErr) throw adErr;

      // Update network_profiles reviewed values (trigger computes effective_*)
      const npUpdate: Record<string, any> = {
        reviewed_belt_color: reviewBeltColor,
        reviewed_at: new Date().toISOString(),
        reviewed_by: 'admin_manual',
        reviewed_notes: reviewNotes || null,
      };
      if (reviewBadgeLevel) {
        npUpdate.reviewed_badge_level = reviewBadgeLevel;
      }
      const { error: npErr } = await supabase.from('network_profiles').update(npUpdate).eq('user_id', reviewUserId.trim());
      if (npErr) throw npErr;

      setReviewResult({ success: true, belt: reviewBeltColor, badge: reviewBadgeLevel });
      setReviewStatus("success");
    } catch (err: any) {
      setReviewStatus("error");
      setReviewResult({ error: err.message });
    }
  };

  const runFunction = async (op: (typeof OPS_FUNCTIONS)[number]) => {
    if (op.confirm && !window.confirm(`⚠️ This will perform REAL WRITES. Continue?`)) return;
    setResults((prev) => ({ ...prev, [op.id]: { status: "loading" } }));
    try {
      const { data, error } = await supabase.functions.invoke(op.functionName, { body: op.body });
      if (error) throw error;
      setResults((prev) => ({ ...prev, [op.id]: { status: "success", data } }));
    } catch (err: any) {
      setResults((prev) => ({ ...prev, [op.id]: { status: "error", error: err.message || String(err) } }));
    }
  };

  const runBatchRepair = async () => {
    let payloads: any[];
    try {
      payloads = JSON.parse(batchJson);
      if (!Array.isArray(payloads)) payloads = [payloads];
    } catch {
      setBatchResult({ status: "error", error: "Invalid JSON. Must be an array of payloads." });
      return;
    }
    if (payloads.length === 0) { setBatchResult({ status: "error", error: "Empty payload array." }); return; }
    if (payloads.length > 10) { setBatchResult({ status: "error", error: "Max 10 per batch." }); return; }
    const missing = payloads.filter((p) => !p.user_id);
    if (missing.length) { setBatchResult({ status: "error", error: `${missing.length} payload(s) missing user_id.` }); return; }
    if (!window.confirm(`⚠️ Replay ${payloads.length} assessment(s)? This writes to the Data Hub.`)) return;
    setBatchResult({ status: "loading" });
    try {
      const { data, error } = await supabase.functions.invoke("repair-assessments", { body: { action: "batch_repair", payloads } });
      if (error) throw error;
      setBatchResult({ status: "success", data });
    } catch (err: any) {
      setBatchResult({ status: "error", error: err.message || String(err) });
    }
  };

  // ─── PDF Upload + Parse ────────────────────
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfFilename(file.name);
    setPdfStatus("parsing");
    setPdfExtracted(null);
    setPdfError("");
    setRepairResult(null);
    setSelectedUserId("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-assessment-pdf`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${session?.access_token}` },
          body: formData,
        }
      );
      const result = await resp.json();
      if (!resp.ok) throw new Error(result.error || "Parse failed");

      setPdfExtracted(result);
      setPdfStatus("parsed");

      // Auto-match by name or business
      const name = (result.extracted?.name || "").toLowerCase();
      const biz = (result.extracted?.business_name || "").toLowerCase();
      const match = INCOMPLETE_RECORDS.find((r) => {
        const rBiz = (r.business || "").toLowerCase();
        const rHead = (r.headline || "").toLowerCase();
        return (biz && rBiz && rBiz.includes(biz.slice(0, 8))) ||
               (biz && rHead && rHead.includes(biz.slice(0, 8))) ||
               (name && rHead && rHead.toLowerCase().includes(name.slice(0, 6)));
      });
      if (match) setSelectedUserId(match.user_id);
    } catch (err: any) {
      setPdfStatus("error");
      setPdfError(err.message || String(err));
    }

    // Reset file input so same file can be re-uploaded
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const confirmPdfRepair = async () => {
    if (!selectedUserId || !pdfExtracted?.extracted) return;
    if (!window.confirm(`Write extracted data to user ${selectedUserId.slice(0, 8)}…? Only empty fields will be filled.`)) return;

    setPdfStatus("repairing");
    try {
      const payload = { ...pdfExtracted.extracted, user_id: selectedUserId };
      // Remove non-assessment fields
      delete payload.name;
      delete payload.email;

      const { data, error } = await supabase.functions.invoke("repair-assessments", {
        body: { action: "repair", payload },
      });
      if (error) throw error;
      setRepairResult(data);
      setPdfStatus("done");
    } catch (err: any) {
      setPdfStatus("error");
      setPdfError(err.message || String(err));
    }
  };

  const resetPdfImport = () => {
    setPdfStatus("idle");
    setPdfExtracted(null);
    setPdfError("");
    setSelectedUserId("");
    setPdfFilename("");
    setRepairResult(null);
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin" /></div>;
  if (!user || !isHubAdmin) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-muted-foreground">Hub admin access required.</p></div>;
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-5xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" onClick={() => navigate("/admin")} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Ops Control Panel</h1>
          <p className="text-sm text-muted-foreground">Trigger backfill, orchestrator, and assessment repair runs.</p>
        </div>
      </div>

      {/* ─── View as Member ──────────────── */}
      <Card className="mb-10 border-primary/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2"><Eye className="w-5 h-5" /> View as Member</CardTitle>
          <CardDescription>Preview any member's dashboard, wallet, and matches without logging out.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search by name or email..."
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchMembers()}
              className="flex-1"
            />
            <Button onClick={searchMembers} disabled={searchingMembers} variant="outline">
              {searchingMembers ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
            </Button>
          </div>
          {memberResults.length > 0 && (
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {memberResults.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-2 rounded hover:bg-muted/50 text-sm">
                  <div>
                    <span className="font-medium">{m.full_name || 'No name'}</span>
                    <span className="text-muted-foreground ml-2 text-xs">{m.email}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate(`/dashboard?view_as=${m.id}`)}>
                      Dashboard
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => navigate(`/wallet?view_as=${m.id}`)}>
                      Wallet
                    </Button>
                    <Button size="sm" variant="ghost" onClick={async () => {
                      const { data } = await supabase.from('network_profiles').select('display_name').eq('user_id', m.id).maybeSingle();
                      if (data?.display_name) navigate(`/u/${data.display_name}`);
                    }}>
                      Profile
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─── Standard Ops Functions ──────────────── */}
      <div className="grid gap-4 mb-10">
        {OPS_FUNCTIONS.map((op) => {
          const result = results[op.id] || { status: "idle" };
          const Icon = op.icon;
          return (
            <Card key={op.id} className={op.confirm ? "border-amber-500/30" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{op.label}</CardTitle>
                    <CardDescription>{op.description}</CardDescription>
                  </div>
                  <Button variant={op.variant} onClick={() => runFunction(op)} disabled={result.status === "loading"} className="gap-2 min-w-[120px]">
                    {result.status === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : result.status === "success" ? <CheckCircle className="w-4 h-4 text-primary" /> : result.status === "error" ? <XCircle className="w-4 h-4 text-destructive" /> : <Icon className="w-4 h-4" />}
                    {result.status === "loading" ? "Running…" : "Run"}
                  </Button>
                </div>
              </CardHeader>
              {(result.status === "success" || result.status === "error") && (
                <CardContent>
                  <pre className="bg-muted/50 rounded-lg p-4 text-xs overflow-auto max-h-96 whitespace-pre-wrap">
                    {result.status === "error" ? `❌ Error: ${result.error}` : JSON.stringify(result.data, null, 2)}
                  </pre>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* ─── PDF Assessment Import ────────────────── */}
      <Card className="mb-6 border-primary/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><FileUp className="w-5 h-5" /> PDF Assessment Import</CardTitle>
          <CardDescription>
            Upload a Brilliant Legacy / Blueprint PDF. AI extracts narrative fields automatically.
            Select the matching user → confirm → repair.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {pdfStatus === "idle" && (
            <div>
              <input ref={fileInputRef} type="file" accept=".pdf" onChange={handlePdfUpload} className="hidden" />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
                <FileUp className="w-4 h-4" /> Upload Assessment PDF
              </Button>
            </div>
          )}

          {pdfStatus === "parsing" && (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Parsing <span className="font-mono">{pdfFilename}</span> with AI…
            </div>
          )}

          {pdfStatus === "error" && (
            <div className="space-y-2">
              <p className="text-sm text-destructive">❌ {pdfError}</p>
              <Button variant="outline" size="sm" onClick={resetPdfImport}>Try Again</Button>
            </div>
          )}

          {(pdfStatus === "parsed" || pdfStatus === "repairing") && pdfExtracted && (
            <div className="space-y-4">
              {/* Extraction quality badge */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Extracted from: <span className="font-mono">{pdfFilename}</span></span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  pdfExtracted.extraction_quality?.quality === "complete" ? "bg-primary/10 text-primary" :
                  pdfExtracted.extraction_quality?.quality === "partial" ? "bg-amber-500/10 text-amber-600" :
                  "bg-destructive/10 text-destructive"
                }`}>
                  {pdfExtracted.extraction_quality?.required_populated}/{pdfExtracted.extraction_quality?.required_total} required fields
                </span>
              </div>

              {/* Extracted fields preview */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-xs max-h-80 overflow-auto">
                {/* Identity */}
                {pdfExtracted.extracted?.name && <div><span className="font-semibold text-muted-foreground">Name:</span> {pdfExtracted.extracted.name}</div>}
                {pdfExtracted.extracted?.business_name && <div><span className="font-semibold text-muted-foreground">Business:</span> {pdfExtracted.extracted.business_name}</div>}
                {pdfExtracted.extracted?.industry && <div><span className="font-semibold text-muted-foreground">Industry:</span> {pdfExtracted.extracted.industry}</div>}
                {pdfExtracted.extracted?.location && <div><span className="font-semibold text-muted-foreground">Location:</span> {pdfExtracted.extracted.location}</div>}

                {/* Badge & Scores */}
                {(pdfExtracted.extracted?.belt_color || pdfExtracted.extracted?.badge_level || pdfExtracted.extracted?.overall_score != null) && (
                  <div className="border-t border-border pt-2 mt-2">
                    <div className="font-semibold text-muted-foreground mb-1">📊 Badge & Scores</div>
                    {pdfExtracted.extracted?.belt_color && <div><span className="font-semibold text-muted-foreground">Belt Color:</span> <span className="uppercase font-bold">{pdfExtracted.extracted.belt_color}</span></div>}
                    {pdfExtracted.extracted?.badge_level && <div><span className="font-semibold text-muted-foreground">Badge Level:</span> {pdfExtracted.extracted.badge_level}</div>}
                    {pdfExtracted.extracted?.overall_score != null && <div><span className="font-semibold text-muted-foreground">Overall Score:</span> {pdfExtracted.extracted.overall_score}</div>}
                    {pdfExtracted.extracted?.vision_score != null && <span className="mr-3">Vision: {pdfExtracted.extracted.vision_score}</span>}
                    {pdfExtracted.extracted?.deal_maker_score != null && <span className="mr-3">Deal Maker: {pdfExtracted.extracted.deal_maker_score}</span>}
                    {pdfExtracted.extracted?.current_state_score != null && <span className="mr-3">Current State: {pdfExtracted.extracted.current_state_score}</span>}
                    {pdfExtracted.extracted?.funding_readiness_score != null && <span className="mr-3">Funding: {pdfExtracted.extracted.funding_readiness_score}</span>}
                    {pdfExtracted.extracted?.business_development_score != null && <span className="mr-3">Biz Dev: {pdfExtracted.extracted.business_development_score}</span>}
                    {pdfExtracted.extracted?.coachability_score != null && <span className="mr-3">Coachability: {pdfExtracted.extracted.coachability_score}</span>}
                    {pdfExtracted.extracted?.access_level_score != null && <span className="mr-3">Access: {pdfExtracted.extracted.access_level_score}</span>}
                  </div>
                )}

                {/* Financial */}
                {(pdfExtracted.extracted?.current_revenue || pdfExtracted.extracted?.prior_raise || pdfExtracted.extracted?.raising_amount || pdfExtracted.extracted?.burn_rate || pdfExtracted.extracted?.customer_count) && (
                  <div className="border-t border-border pt-2 mt-2">
                    <div className="font-semibold text-muted-foreground mb-1">💰 Financial & Traction</div>
                    {pdfExtracted.extracted?.current_revenue && <div><span className="font-semibold text-muted-foreground">Revenue:</span> {pdfExtracted.extracted.current_revenue}</div>}
                    {pdfExtracted.extracted?.target_revenue && <div><span className="font-semibold text-muted-foreground">Target:</span> {pdfExtracted.extracted.target_revenue}</div>}
                    {pdfExtracted.extracted?.prior_raise && <div><span className="font-semibold text-muted-foreground">Prior Raise:</span> {pdfExtracted.extracted.prior_raise}</div>}
                    {pdfExtracted.extracted?.raising_amount && <div><span className="font-semibold text-muted-foreground">Raising:</span> {pdfExtracted.extracted.raising_amount}</div>}
                    {pdfExtracted.extracted?.revenue_model && <div><span className="font-semibold text-muted-foreground">Model:</span> {pdfExtracted.extracted.revenue_model}</div>}
                    {pdfExtracted.extracted?.burn_rate && <div><span className="font-semibold text-muted-foreground">Burn Rate:</span> {pdfExtracted.extracted.burn_rate}</div>}
                    {pdfExtracted.extracted?.runway_months != null && <div><span className="font-semibold text-muted-foreground">Runway:</span> {pdfExtracted.extracted.runway_months} months</div>}
                    {pdfExtracted.extracted?.customer_count && <div><span className="font-semibold text-muted-foreground">Customers:</span> {pdfExtracted.extracted.customer_count}</div>}
                    {pdfExtracted.extracted?.growth_rate && <div><span className="font-semibold text-muted-foreground">Growth:</span> {pdfExtracted.extracted.growth_rate}</div>}
                    {pdfExtracted.extracted?.team_size && <div><span className="font-semibold text-muted-foreground">Team:</span> {pdfExtracted.extracted.team_size}</div>}
                  </div>
                )}

                {/* Narratives */}
                <div className="border-t border-border pt-2 mt-2">
                  <div className="font-semibold text-muted-foreground mb-1">📝 Narratives</div>
                  {pdfExtracted.extracted?.the_one && <div><span className="font-semibold text-muted-foreground">The One:</span> {String(pdfExtracted.extracted.the_one).slice(0, 120)}…</div>}
                  {pdfExtracted.extracted?.vision && <div><span className="font-semibold text-muted-foreground">Vision:</span> {String(pdfExtracted.extracted.vision).slice(0, 120)}…</div>}
                  {pdfExtracted.extracted?.business_description && <div><span className="font-semibold text-muted-foreground">Business Desc:</span> {String(pdfExtracted.extracted.business_description).slice(0, 120)}…</div>}
                  {Array.isArray(pdfExtracted.extracted?.strengths) && <div><span className="font-semibold text-muted-foreground">Strengths:</span> {pdfExtracted.extracted.strengths.join(", ")}</div>}
                  {Array.isArray(pdfExtracted.extracted?.growth_areas) && <div><span className="font-semibold text-muted-foreground">Growth Areas:</span> {pdfExtracted.extracted.growth_areas.join(", ")}</div>}
                  {Array.isArray(pdfExtracted.extracted?.action_items) && <div><span className="font-semibold text-muted-foreground">Action Items:</span> {pdfExtracted.extracted.action_items.join(", ")}</div>}
                  {pdfExtracted.extracted?.goals_12_months && <div><span className="font-semibold text-muted-foreground">12-Month Goals:</span> {String(pdfExtracted.extracted.goals_12_months).slice(0, 120)}…</div>}
                </div>

                {/* Needs & Offers */}
                {(Array.isArray(pdfExtracted.extracted?.looking_for) || Array.isArray(pdfExtracted.extracted?.can_offer) || Array.isArray(pdfExtracted.extracted?.key_hires_needed)) && (
                  <div className="border-t border-border pt-2 mt-2">
                    <div className="font-semibold text-muted-foreground mb-1">🤝 Needs & Offers</div>
                    {Array.isArray(pdfExtracted.extracted?.looking_for) && <div><span className="font-semibold text-muted-foreground">Looking For:</span> {pdfExtracted.extracted.looking_for.join(", ")}</div>}
                    {Array.isArray(pdfExtracted.extracted?.can_offer) && <div><span className="font-semibold text-muted-foreground">Can Offer:</span> {pdfExtracted.extracted.can_offer.join(", ")}</div>}
                    {Array.isArray(pdfExtracted.extracted?.key_hires_needed) && <div><span className="font-semibold text-muted-foreground">Key Hires:</span> {pdfExtracted.extracted.key_hires_needed.join(", ")}</div>}
                  </div>
                )}

                {pdfExtracted.extraction_quality?.missing_fields?.length > 0 && (
                  <div className="text-destructive mt-2">⚠ Missing: {pdfExtracted.extraction_quality.missing_fields.join(", ")}</div>
                )}
              </div>

              {/* User ID selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Match to user:</label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">— Select user —</option>
                  {INCOMPLETE_RECORDS.map((r) => (
                    <option key={r.user_id} value={r.user_id}>
                      {r.user_id.slice(0, 8)}… | {r.business || r.headline || "No identifier"} | Score: {r.score ?? "—"}
                    </option>
                  ))}
                </select>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <Button onClick={confirmPdfRepair} disabled={!selectedUserId || pdfStatus === "repairing"} className="gap-2">
                  {pdfStatus === "repairing" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {pdfStatus === "repairing" ? "Writing…" : "Confirm & Repair"}
                </Button>
                <Button variant="outline" onClick={resetPdfImport}>Cancel</Button>
              </div>
            </div>
          )}

          {pdfStatus === "done" && repairResult && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle className="w-4 h-4" /> Successfully repaired {selectedUserId.slice(0, 8)}…
              </div>
              <pre className="bg-muted/50 rounded-lg p-4 text-xs overflow-auto max-h-48 whitespace-pre-wrap">
                {JSON.stringify(repairResult, null, 2)}
              </pre>
              <Button variant="outline" onClick={resetPdfImport} className="gap-2">
                <FileUp className="w-4 h-4" /> Upload Next PDF
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─── Manual Badge/Belt Review ────────────────── */}
      <Card className="mb-6 border-amber-500/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Shield className="w-5 h-5" /> Manual Badge/Belt Review</CardTitle>
          <CardDescription>
            Override extracted badge/belt values with manual review data. Reviewed values become the source of truth for all system logic.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label className="text-xs">User ID</Label>
              <Input value={reviewUserId} onChange={(e) => setReviewUserId(e.target.value)} placeholder="a8b311c1-9b87-4f43-8b25-bc947288dd4a" className="font-mono text-xs" />
            </div>
            <Button variant="outline" onClick={lookupUser} disabled={reviewStatus === "loading"} className="gap-2">
              {reviewStatus === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />} Lookup
            </Button>
          </div>

          {reviewLookup && (
            <div className="bg-muted/50 rounded-lg p-3 text-xs space-y-1">
              <div><span className="font-semibold">Name:</span> {reviewLookup.profile?.display_name || '—'} | <span className="font-semibold">Business:</span> {reviewLookup.profile?.business_name || reviewLookup.assessment?.business_name || '—'}</div>
              <div><span className="font-semibold">Current belt:</span> <span className="uppercase font-bold">{reviewLookup.profile?.belt_color || '—'}</span> | <span className="font-semibold">Current badge:</span> {reviewLookup.profile?.badge_level || '—'}</div>
              <div><span className="font-semibold">Score:</span> {reviewLookup.assessment?.overall_score || '—'} | <span className="font-semibold">Review status:</span> {reviewLookup.assessment?.reviewed_status_source || 'extracted'}</div>
              {reviewLookup.assessment?.reviewed_belt_color && (
                <div className="text-primary font-semibold">✅ Already reviewed: {reviewLookup.assessment.reviewed_belt_color} / {reviewLookup.assessment.reviewed_badge_level}</div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Reviewed Belt Color *</Label>
              <select value={reviewBeltColor} onChange={(e) => setReviewBeltColor(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm">
                <option value="">— Select —</option>
                {BELT_OPTIONS.map(b => <option key={b} value={b}>{b.charAt(0).toUpperCase() + b.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Reviewed Badge Level</Label>
              <select value={reviewBadgeLevel} onChange={(e) => setReviewBadgeLevel(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm">
                <option value="">— Select —</option>
                {BADGE_LEVEL_OPTIONS.map(b => <option key={b} value={b}>{b.replace('_', ' ').charAt(0).toUpperCase() + b.replace('_', ' ').slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div>
            <Label className="text-xs">Prior Experience Level (stripe color)</Label>
            <select value={reviewPriorExp} onChange={(e) => setReviewPriorExp(e.target.value)} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm">
              <option value="">— None —</option>
              {BELT_OPTIONS.map(b => <option key={b} value={b}>{b.charAt(0).toUpperCase() + b.slice(1)}</option>)}
            </select>
          </div>

          <div>
            <Label className="text-xs">Review Notes</Label>
            <Textarea value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} placeholder="Source: Manual review PowerPoint. Reason for override..." className="text-xs" rows={2} />
          </div>

          <Button onClick={submitReview} disabled={!reviewUserId || !reviewBeltColor || reviewStatus === "loading"} className="gap-2">
            {reviewStatus === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            Save Reviewed Badge/Belt
          </Button>

          {reviewStatus === "success" && reviewResult?.success && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <CheckCircle className="w-4 h-4" /> Saved: {reviewResult.belt} / {reviewResult.badge}
            </div>
          )}
          {reviewStatus === "error" && reviewResult?.error && (
            <p className="text-sm text-destructive">❌ {reviewResult.error}</p>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2"><ClipboardList className="w-5 h-5" /> Incomplete Assessment Records ({INCOMPLETE_RECORDS.length})</CardTitle>
              <CardDescription>Records needing replay from Brilliant Legacy / Blueprint source exports.</CardDescription>
            </div>
            <Button variant="outline" onClick={() => setShowChecklist(!showChecklist)} className="gap-2">
              {showChecklist ? "Hide" : "Show"} Checklist
            </Button>
          </div>
        </CardHeader>
        {showChecklist && (
          <CardContent className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">user_id</TableHead>
                  <TableHead className="text-xs">Source</TableHead>
                  <TableHead className="text-xs">Score</TableHead>
                  <TableHead className="text-xs">Headline</TableHead>
                  <TableHead className="text-xs">Business</TableHead>
                  <TableHead className="text-xs">Quality</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INCOMPLETE_RECORDS.map((r) => (
                  <TableRow key={r.user_id}>
                    <TableCell className="font-mono text-xs">{r.user_id.slice(0, 8)}…</TableCell>
                    <TableCell className="text-xs">{r.source}</TableCell>
                    <TableCell className="text-xs">{r.score ?? "—"}</TableCell>
                    <TableCell className="text-xs max-w-[200px] truncate">{r.headline ?? "—"}</TableCell>
                    <TableCell className="text-xs max-w-[160px] truncate">{r.business ?? "—"}</TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${r.quality === "minimal" ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-600"}`}>
                        {r.quality}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        )}
      </Card>

      {/* ─── Batch Replay Helper ──────────────────── */}
      <Card className="border-amber-500/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Upload className="w-5 h-5" /> Batch Assessment Replay (Manual JSON)</CardTitle>
          <CardDescription>
            Paste a JSON array of assessment payloads (max 10 per batch). Each must have <code className="text-xs bg-muted px-1 rounded">user_id</code> plus narrative fields.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            value={batchJson}
            onChange={(e) => setBatchJson(e.target.value)}
            placeholder={`[\n  {\n    "user_id": "bcfa87b0-...",\n    "vision": "...",\n    "business_description": "...",\n    "strengths": ["..."],\n    "growth_areas": ["..."],\n    "the_one": "...",\n    "goals_12_months": "...",\n    "action_items": ["..."]\n  }\n]`}
            className="w-full h-48 bg-muted/50 border border-border rounded-lg p-4 font-mono text-xs resize-y focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex items-center gap-4">
            <Button onClick={runBatchRepair} disabled={batchResult.status === "loading" || !batchJson.trim()} className="gap-2">
              {batchResult.status === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {batchResult.status === "loading" ? "Replaying…" : "Replay Batch"}
            </Button>
            <span className="text-xs text-muted-foreground">Then run "Audit Quality" above to verify.</span>
          </div>
          {(batchResult.status === "success" || batchResult.status === "error") && (
            <pre className="bg-muted/50 rounded-lg p-4 text-xs overflow-auto max-h-96 whitespace-pre-wrap">
              {batchResult.status === "error" ? `❌ ${batchResult.error}` : JSON.stringify(batchResult.data, null, 2)}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
