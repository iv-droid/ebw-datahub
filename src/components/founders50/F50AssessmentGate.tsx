import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useF50AssessmentCheck } from "@/hooks/useF50AssessmentCheck";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, ArrowRight, CheckCircle2, FileText, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface F50AssessmentGateProps {
  userId: string;
  userName: string;
  onContinue: () => void;
}

/**
 * Founders 50 Assessment Gate
 * 
 * Decision tree (all based on Supabase truth):
 *   - Full assessment found → "We found your assessment" → route to lite
 *   - No assessment → Upload or Continue with lite
 * 
 * Lovable is the interface ONLY. Supabase is the source of truth.
 */
export function F50AssessmentGate({ userId, userName, onContinue }: F50AssessmentGateProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasFullAssessment, assessmentSource, assessmentStatus, isLoading } = useF50AssessmentCheck(userId);
  const [uploading, setUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error("File must be under 20MB");
      return;
    }

    setUploading(true);
    setDuplicateWarning(false);

    try {
      // 1. Check for existing assessment (duplicate prevention)
      const { data: existing } = await supabase
        .from("assessment_data")
        .select("id, status")
        .eq("user_id", userId)
        .in("status", ["completed", "processing", "uploaded"])
        .maybeSingle();

      if (existing) {
        setDuplicateWarning(true);
        setUploading(false);
        toast.warning("A full assessment already exists for your account. Contact support if you need to replace it.");
        return;
      }

      // 2. Upload PDF to Supabase Storage
      const storagePath = `founders50/${userId}/${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("assessment-documents")
        .upload(storagePath, file, { upsert: false });

      if (uploadError) {
        // If file already exists, try with timestamp
        if (uploadError.message?.includes("already exists")) {
          const ts = Date.now();
          const fallbackPath = `founders50/${userId}/${ts}-${file.name}`;
          const { error: retryError } = await supabase.storage
            .from("assessment-documents")
            .upload(fallbackPath, file, { upsert: true });
          if (retryError) throw retryError;
        } else {
          throw uploadError;
        }
      }

      // 3. Get user email
      const { data: profile } = await supabase
        .from("profiles")
        .select("email")
        .eq("id", userId)
        .maybeSingle();

      // 4. Create assessment_data record tied to authenticated user_id
      const { error: insertError } = await supabase
        .from("assessment_data")
        .insert({
          user_id: userId,
          source: "member_upload",
          status: "uploaded",
          pdf_filename: file.name,
          pdf_url: storagePath,
          raw_data: {
            upload_method: "f50_gate",
            uploaded_by_email: profile?.email,
            uploaded_at: new Date().toISOString(),
          },
        });

      if (insertError) throw insertError;

      // 5. Log activity
      await supabase.from("config_audit_log").insert({
        config_key: "f50_assessment_upload",
        changed_by: userId,
        old_value: null,
        new_value: { filename: file.name, storage_path: storagePath },
        change_reason: "Founders 50 member uploaded full assessment PDF",
      });

      // 6. Invalidate cache so the check refreshes
      queryClient.invalidateQueries({ queryKey: ["f50-assessment-check", userId] });

      setUploadComplete(true);
      toast.success("Assessment uploaded successfully!");
    } catch (err: any) {
      console.error("[F50Gate] Upload error:", err);
      toast.error("Upload failed: " + (err.message || "Please try again"));
    } finally {
      setUploading(false);
    }
  }, [userId, queryClient]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Checking your records...</span>
      </div>
    );
  }

  // ── FOUND: Assessment already linked ──
  if (hasFullAssessment && !uploadComplete) {
    return (
      <Card className="max-w-lg mx-auto border-primary/20 bg-primary/5">
        <CardContent className="p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
          <h2 className="text-xl font-semibold">Welcome back, {userName}!</h2>
          <p className="text-muted-foreground">
            We found your full assessment on file
            {assessmentSource && (
              <span className="text-xs ml-1 text-muted-foreground/70">
                (source: {assessmentSource})
              </span>
            )}
          </p>
          <p className="text-sm text-muted-foreground">
            Let's capture where you are <span className="font-medium">right now</span> with a quick check-in.
          </p>
          <Button onClick={() => navigate("/assessment")} className="w-full">
            Continue to Quick Assessment <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onContinue} className="text-xs">
            Skip to Dashboard
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ── UPLOAD COMPLETE ──
  if (uploadComplete) {
    return (
      <Card className="max-w-lg mx-auto border-primary/20 bg-primary/5">
        <CardContent className="p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
          <h2 className="text-xl font-semibold">Assessment Uploaded!</h2>
          <p className="text-muted-foreground">
            Your full assessment has been securely stored. Our team will review it shortly.
          </p>
          <Button onClick={() => navigate("/assessment")} className="w-full">
            Continue to Quick Assessment <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onContinue} className="text-xs">
            Skip to Dashboard
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ── NOT FOUND: Offer upload or skip ──
  return (
    <Card className="max-w-lg mx-auto">
      <CardContent className="p-8 space-y-6">
        <div className="text-center space-y-2">
          <FileText className="w-10 h-10 text-primary mx-auto" />
          <h2 className="text-xl font-semibold">Welcome back, {userName}!</h2>
          <p className="text-muted-foreground text-sm">
            We don't have a full assessment on file for you yet.
            If you have your assessment PDF, you can upload it now — or continue with a quick assessment.
          </p>
        </div>

        {duplicateWarning && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>An assessment already exists. Contact support to replace it.</span>
          </div>
        )}

        <div className="space-y-3">
          <label className="block">
            <input
              type="file"
              accept="application/pdf"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
            <Button
              variant="outline"
              className="w-full justify-center gap-2"
              disabled={uploading}
              onClick={(e) => {
                const input = (e.currentTarget as HTMLElement).previousElementSibling as HTMLInputElement;
                input?.click();
              }}
            >
              {uploading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
              ) : (
                <><Upload className="w-4 h-4" /> Upload My Full Assessment (PDF)</>
              )}
            </Button>
          </label>

          <Button onClick={() => navigate("/assessment")} className="w-full">
            Continue with Quick Assessment <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <Button variant="ghost" size="sm" onClick={onContinue} className="w-full text-xs">
            Skip to Dashboard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
