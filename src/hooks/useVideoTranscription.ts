import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface VideoTranscript {
  id: string;
  user_id: string;
  file_name: string;
  storage_path: string;
  file_size: number | null;
  duration_seconds: number | null;
  status: "pending" | "processing" | "completed" | "failed";
  transcript: string | null;
  summary: string | null;
  key_points: any[] | null;
  error_message: string | null;
  created_at: string;
  processed_at: string | null;
}

interface UploadProgress {
  fileName: string;
  progress: number;
  status: "uploading" | "transcribing" | "completed" | "failed";
}

export function useVideoTranscription() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [transcripts, setTranscripts] = useState<VideoTranscript[]>([]);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch existing transcripts
  const fetchTranscripts = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("video_transcripts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching transcripts:", error);
      return;
    }

    setTranscripts(data as VideoTranscript[]);
  }, [user]);

  // Upload and transcribe videos
  const uploadVideos = useCallback(
    async (files: File[]) => {
      if (!user) {
        toast({
          title: "Please sign in",
          description: "You need to be signed in to upload videos.",
          variant: "destructive",
        });
        return;
      }

      setIsLoading(true);
      const newProgress: UploadProgress[] = files.map((f) => ({
        fileName: f.name,
        progress: 0,
        status: "uploading" as const,
      }));
      setUploadProgress(newProgress);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        try {
          // Update progress
          setUploadProgress((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, progress: 10, status: "uploading" } : p
            )
          );

          // Create transcript record first
          const { data: transcriptRecord, error: createError } = await supabase
            .from("video_transcripts")
            .insert({
              user_id: user.id,
              file_name: file.name,
              storage_path: `${user.id}/${Date.now()}-${file.name}`,
              file_size: file.size,
              status: "pending",
            })
            .select()
            .single();

          if (createError || !transcriptRecord) {
            throw new Error("Failed to create transcript record");
          }

          // Upload to storage
          const storagePath = transcriptRecord.storage_path;
          const { error: uploadError } = await supabase.storage
            .from("user-videos")
            .upload(storagePath, file, { upsert: true });

          if (uploadError) {
            throw new Error(`Upload failed: ${uploadError.message}`);
          }

          setUploadProgress((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, progress: 50, status: "transcribing" } : p
            )
          );

          // Call transcription edge function
          const formData = new FormData();
          formData.append("audio", file);
          formData.append("transcriptId", transcriptRecord.id);
          formData.append("userId", user.id);

          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/transcribe-video`,
            {
              method: "POST",
              headers: {
                apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
                Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
              },
              body: formData,
            }
          );

          const result = await response.json();

          if (!result.success) {
            throw new Error(result.error || "Transcription failed");
          }

          setUploadProgress((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, progress: 100, status: "completed" } : p
            )
          );

          // Update local state with new transcript
          setTranscripts((prev) => [
            {
              ...transcriptRecord,
              status: "completed",
              transcript: result.transcript,
              key_points: result.keyPoints,
              processed_at: new Date().toISOString(),
            } as VideoTranscript,
            ...prev,
          ]);

          toast({
            title: "Transcription Complete",
            description: `${file.name} has been transcribed successfully.`,
          });
        } catch (error) {
          console.error(`Error processing ${file.name}:`, error);

          setUploadProgress((prev) =>
            prev.map((p, idx) =>
              idx === i ? { ...p, progress: 0, status: "failed" } : p
            )
          );

          toast({
            title: "Transcription Failed",
            description: error instanceof Error ? error.message : `Failed to process ${file.name}`,
            variant: "destructive",
          });
        }
      }

      setIsLoading(false);

      // Clear progress after a delay
      setTimeout(() => {
        setUploadProgress([]);
      }, 3000);

      // Refresh transcripts
      await fetchTranscripts();
    },
    [user, toast, fetchTranscripts]
  );

  // Delete a transcript
  const deleteTranscript = useCallback(
    async (id: string, storagePath: string) => {
      if (!user) return;

      // Delete from storage
      await supabase.storage.from("user-videos").remove([storagePath]);

      // Delete from database
      const { error } = await supabase
        .from("video_transcripts")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        toast({
          title: "Delete Failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      setTranscripts((prev) => prev.filter((t) => t.id !== id));

      toast({
        title: "Deleted",
        description: "Video transcript has been removed.",
      });
    },
    [user, toast]
  );

  return {
    transcripts,
    uploadProgress,
    isLoading,
    uploadVideos,
    fetchTranscripts,
    deleteTranscript,
  };
}
