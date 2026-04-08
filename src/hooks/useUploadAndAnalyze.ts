/**
 * useUploadAndAnalyze Hook
 * 
 * Handles the complete upload → analyze → persist flow.
 * Supports batch mode: queue multiple files before triggering analysis.
 */

import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export type AnalysisStatus = 
  | "idle"
  | "queuing"      // Files being added to queue
  | "uploading"
  | "analyzing"
  | "complete"
  | "error";

interface UploadedFile {
  name: string;
  type: string;
  size: number;
  storagePath?: string;
  content?: string;
}

interface QueuedFile {
  file: File;
  name: string;
  type: string;
  size: number;
}

interface AnalysisResult {
  artifactId: string;
  executive_summary?: {
    headline: string;
    bullets: string[];
    overall_assessment: string;
  };
  current_state?: {
    key_metrics: Array<{
      label: string;
      value: string;
      trend: "up" | "down" | "stable";
      note: string;
    }>;
    strengths: string[];
    concerns: string[];
  };
  gap_analysis?: {
    vision_gap: string;
    resource_gaps: string[];
    knowledge_gaps: string[];
    risk_factors: string[];
  };
  recommendations?: {
    immediate: Array<{ action: string; why: string; expected_impact: string }>;
    thirty_days: Array<{ action: string; why: string; expected_impact: string }>;
    ninety_days: Array<{ action: string; why: string; expected_impact: string }>;
  };
  cfo_readout?: {
    financial_truth: string;
    key_drivers: string[];
    burn_runway_assessment: string;
    top_concerns: string[];
    scenario_suggestions: string[];
  };
}

interface UseUploadAndAnalyzeReturn {
  status: AnalysisStatus;
  progress: string;
  uploadedFiles: UploadedFile[];
  queuedFiles: QueuedFile[];
  analysisResult: AnalysisResult | null;
  error: string | null;
  // Queue files without analyzing (batch mode)
  queueFiles: (files: File[]) => void;
  // Remove a file from queue
  removeFromQueue: (fileName: string) => void;
  // Clear the queue
  clearQueue: () => void;
  // Trigger analysis on all queued files
  analyzeQueued: () => Promise<AnalysisResult | null>;
  // Legacy: upload and analyze immediately
  uploadAndAnalyze: (files: File[]) => Promise<AnalysisResult | null>;
  reset: () => void;
}

// Read file as text (for PDF/DOCX/XLSX we'll extract what we can)
async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      // For text-based files, return as-is
      if (file.type.includes("text") || file.name.endsWith(".csv")) {
        resolve(reader.result as string);
      } else {
        // For binary files, we'll note they need server-side parsing
        resolve(`[Binary file: ${file.name} - ${file.type}. File uploaded for analysis.]`);
      }
    };
    
    reader.onerror = () => reject(new Error("Failed to read file"));
    
    if (file.type.includes("text") || file.name.endsWith(".csv")) {
      reader.readAsText(file);
    } else {
      // For binary, still try text read to see if there's embedded text
      reader.readAsText(file);
    }
  });
}

export function useUploadAndAnalyze(): UseUploadAndAnalyzeReturn {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [progress, setProgress] = useState<string>("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setProgress("");
    setUploadedFiles([]);
    setQueuedFiles([]);
    setAnalysisResult(null);
    setError(null);
  }, []);

  // Queue files without analyzing (batch mode)
  const queueFiles = useCallback((files: File[]) => {
    const newQueued: QueuedFile[] = files.map(file => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    
    setQueuedFiles(prev => {
      // Avoid duplicates by name
      const existingNames = new Set(prev.map(f => f.name));
      const unique = newQueued.filter(f => !existingNames.has(f.name));
      return [...prev, ...unique];
    });
    
    setStatus("queuing");
    
    toast({
      title: `${files.length} file(s) queued`,
      description: "Add more files or click 'Analyze All' when ready.",
    });
  }, [toast]);

  // Remove a file from queue
  const removeFromQueue = useCallback((fileName: string) => {
    setQueuedFiles(prev => prev.filter(f => f.name !== fileName));
  }, []);

  // Clear the queue
  const clearQueue = useCallback(() => {
    setQueuedFiles([]);
    setStatus("idle");
  }, []);

  // Core analysis function (used by both analyzeQueued and uploadAndAnalyze)
  const runAnalysis = useCallback(async (files: File[]): Promise<AnalysisResult | null> => {
    if (!user) {
      setError("Please sign in to analyze documents");
      return null;
    }

    if (files.length === 0) {
      setError("No files to analyze");
      return null;
    }

    try {
      setStatus("uploading");
      setError(null);
      setProgress(`Preparing ${files.length} file(s)...`);

      // Create artifact record first
      const artifactTitle = files.length === 1 
        ? `Analysis: ${files[0].name}` 
        : `Analysis: ${files.length} Documents`;

      const { data: artifact, error: createError } = await supabase
        .from("analysis_artifacts")
        .insert({
          user_id: user.id,
          title: artifactTitle,
          artifact_type: "document_analysis",
          status: "processing",
          created_by_agent: "command_center",
          uploaded_files: files.map(f => ({
            name: f.name,
            type: f.type,
            size: f.size,
          })),
        })
        .select()
        .single();

      if (createError || !artifact) {
        throw new Error("Failed to create analysis record");
      }

      // Upload files to storage and read content
      const fileContents: { fileName: string; fileType: string; content: string }[] = [];
      const uploadedFilesList: UploadedFile[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress(`Uploading ${file.name} (${i + 1}/${files.length})...`);

        // Upload to storage
        const storagePath = `${user.id}/${artifact.id}/${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from("assessment-documents")
          .upload(storagePath, file, { upsert: true });

        if (uploadError) {
          console.warn(`Failed to upload ${file.name}:`, uploadError);
        }

        // Read file content for analysis
        let content = "";
        try {
          content = await readFileAsText(file);
        } catch (readError) {
          content = `[Could not read file content: ${file.name}]`;
        }

        fileContents.push({
          fileName: file.name,
          fileType: file.type || "unknown",
          content,
        });

        uploadedFilesList.push({
          name: file.name,
          type: file.type,
          size: file.size,
          storagePath,
          content: content.substring(0, 500), // Preview only
        });
      }

      setUploadedFiles(uploadedFilesList);
      setStatus("analyzing");
      setProgress("EBW AI Gateway is analyzing your documents...");

      // Call analysis edge function
      const { data: analysisData, error: analysisError } = await supabase.functions.invoke(
        "analyze-documents",
        {
          body: {
            artifactId: artifact.id,
            fileContents,
            isUnifiedAnalysis: files.length > 1, // Enable unified analysis for multiple docs
          },
        }
      );

      if (analysisError) {
        throw new Error(analysisError.message || "Analysis failed");
      }

      if (!analysisData?.success) {
        throw new Error(analysisData?.error || "Analysis returned no results");
      }

      const result: AnalysisResult = {
        artifactId: artifact.id,
        ...analysisData.analysis,
      };

      setAnalysisResult(result);
      setStatus("complete");
      setProgress("");
      setQueuedFiles([]); // Clear queue after successful analysis

      toast({
        title: "Analysis Complete",
        description: `${files.length} document(s) analyzed and saved to your profile.`,
      });

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      setStatus("error");
      setProgress("");
      
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
      
      return null;
    }
  }, [user, toast]);

  // Analyze all queued files
  const analyzeQueued = useCallback(async (): Promise<AnalysisResult | null> => {
    const files = queuedFiles.map(q => q.file);
    return runAnalysis(files);
  }, [queuedFiles, runAnalysis]);

  // Legacy: upload and analyze immediately
  const uploadAndAnalyze = useCallback(async (files: File[]): Promise<AnalysisResult | null> => {
    return runAnalysis(files);
  }, [runAnalysis]);

  return {
    status,
    progress,
    uploadedFiles,
    queuedFiles,
    analysisResult,
    error,
    queueFiles,
    removeFromQueue,
    clearQueue,
    analyzeQueued,
    uploadAndAnalyze,
    reset,
  };
}
