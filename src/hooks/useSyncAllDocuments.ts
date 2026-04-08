/**
 * useSyncAllDocuments Hook
 * 
 * Fetches ALL documents from user's storage and re-analyzes them together
 * for holistic context-aware intelligence.
 */

import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export type SyncStatus = 
  | "idle"
  | "fetching"
  | "analyzing"
  | "complete"
  | "error";

interface SyncResult {
  artifactId: string;
  documentCount: number;
  analysis: any;
}

interface UseSyncAllDocumentsReturn {
  status: SyncStatus;
  progress: string;
  documentCount: number;
  result: SyncResult | null;
  error: string | null;
  syncAndReanalyze: () => Promise<SyncResult | null>;
  reset: () => void;
}

export function useSyncAllDocuments(): UseSyncAllDocumentsReturn {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [status, setStatus] = useState<SyncStatus>("idle");
  const [progress, setProgress] = useState<string>("");
  const [documentCount, setDocumentCount] = useState<number>(0);
  const [result, setResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setProgress("");
    setDocumentCount(0);
    setResult(null);
    setError(null);
  }, []);

  const syncAndReanalyze = useCallback(async (): Promise<SyncResult | null> => {
    if (!user) {
      setError("Please sign in to sync documents");
      return null;
    }

    try {
      setStatus("fetching");
      setError(null);
      setProgress("Fetching all your documents from storage...");

      // List all files in user's storage folder
      const { data: folders, error: listError } = await supabase.storage
        .from("assessment-documents")
        .list(user.id, { limit: 100 });

      if (listError) {
        throw new Error("Failed to access document storage");
      }

      // Get all files from all artifact folders
      const allFiles: { name: string; path: string; artifactId: string }[] = [];
      
      for (const folder of folders || []) {
        if (folder.id) {
          // This is a folder (artifact ID)
          const { data: files } = await supabase.storage
            .from("assessment-documents")
            .list(`${user.id}/${folder.name}`, { limit: 50 });
          
          for (const file of files || []) {
            if (file.name && !file.id) {
              // This is a file, not a folder
              allFiles.push({
                name: file.name,
                path: `${user.id}/${folder.name}/${file.name}`,
                artifactId: folder.name,
              });
            }
          }
        }
      }

      if (allFiles.length === 0) {
        setError("No documents found in storage. Upload some documents first.");
        setStatus("error");
        return null;
      }

      setDocumentCount(allFiles.length);
      setProgress(`Found ${allFiles.length} documents. Downloading content...`);

      // Download and read each file's content
      const fileContents: { fileName: string; fileType: string; content: string }[] = [];
      
      for (let i = 0; i < allFiles.length; i++) {
        const file = allFiles[i];
        setProgress(`Reading ${file.name} (${i + 1}/${allFiles.length})...`);
        
        const { data: fileData, error: downloadError } = await supabase.storage
          .from("assessment-documents")
          .download(file.path);
        
        if (downloadError || !fileData) {
          console.warn(`Failed to download ${file.name}:`, downloadError);
          continue;
        }

        // Try to read as text
        let content = "";
        try {
          content = await fileData.text();
          if (content.length < 10 || content.includes("\u0000")) {
            // Likely binary, note it
            content = `[Binary file: ${file.name}. Contains data that requires server-side parsing.]`;
          }
        } catch {
          content = `[Binary file: ${file.name}. File uploaded for analysis.]`;
        }

        fileContents.push({
          fileName: file.name,
          fileType: file.name.split('.').pop() || "unknown",
          content,
        });
      }

      if (fileContents.length === 0) {
        setError("Could not read any document content.");
        setStatus("error");
        return null;
      }

      setStatus("analyzing");
      setProgress(`Analyzing ${fileContents.length} documents together for holistic intelligence...`);

      // Create a new unified analysis artifact
      const { data: artifact, error: createError } = await supabase
        .from("analysis_artifacts")
        .insert({
          user_id: user.id,
          title: `Unified Analysis: ${fileContents.length} Documents`,
          artifact_type: "unified_analysis",
          status: "processing",
          created_by_agent: "sync_all",
          uploaded_files: fileContents.map(f => ({
            name: f.fileName,
            type: f.fileType,
            size: f.content.length,
          })),
        })
        .select()
        .single();

      if (createError || !artifact) {
        throw new Error("Failed to create unified analysis record");
      }

      // Call the analysis edge function with ALL documents
      const { data: analysisData, error: analysisError } = await supabase.functions.invoke(
        "analyze-documents",
        {
          body: {
            artifactId: artifact.id,
            fileContents,
            isUnifiedAnalysis: true,
          },
        }
      );

      if (analysisError) {
        throw new Error(analysisError.message || "Analysis failed");
      }

      if (!analysisData?.success) {
        throw new Error(analysisData?.error || "Analysis returned no results");
      }

      const syncResult: SyncResult = {
        artifactId: artifact.id,
        documentCount: fileContents.length,
        analysis: analysisData.analysis,
      };

      setResult(syncResult);
      setStatus("complete");
      setProgress("");

      toast({
        title: "Unified Analysis Complete",
        description: `${fileContents.length} documents analyzed together. Your holistic business intelligence is ready.`,
      });

      return syncResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Sync failed";
      setError(errorMessage);
      setStatus("error");
      setProgress("");
      
      toast({
        title: "Sync Failed",
        description: errorMessage,
        variant: "destructive",
      });
      
      return null;
    }
  }, [user, toast]);

  return {
    status,
    progress,
    documentCount,
    result,
    error,
    syncAndReanalyze,
    reset,
  };
}
