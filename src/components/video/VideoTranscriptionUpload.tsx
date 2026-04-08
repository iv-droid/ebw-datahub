import { useState, useCallback, useEffect } from "react";
import { Upload, Video, FileText, Trash2, Loader2, CheckCircle, XCircle, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useVideoTranscription, VideoTranscript } from "@/hooks/useVideoTranscription";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
const ACCEPTED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
  "audio/mpeg",
  "audio/wav",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
];

const ACCEPTED_EXTENSIONS = [".mp4", ".webm", ".mov", ".avi", ".mp3", ".wav", ".m4a"];

export function VideoTranscriptionUpload() {
  const {
    transcripts,
    uploadProgress,
    isLoading,
    uploadVideos,
    fetchTranscripts,
    deleteTranscript,
  } = useVideoTranscription();

  const [isDragging, setIsDragging] = useState(false);
  const [expandedTranscript, setExpandedTranscript] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyTranscript = useCallback(async (transcript: VideoTranscript) => {
    if (!transcript.transcript) return;
    
    try {
      await navigator.clipboard.writeText(transcript.transcript);
      setCopiedId(transcript.id);
      toast.success("Transcript copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy transcript");
    }
  }, []);

  const handleCopyAll = useCallback(async () => {
    const completedTranscripts = transcripts.filter(t => t.status === "completed" && t.transcript);
    if (completedTranscripts.length === 0) {
      toast.error("No completed transcripts to copy");
      return;
    }

    const allText = completedTranscripts
      .map(t => `--- ${t.file_name} ---\n${t.transcript}`)
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(allText);
      setCopiedAll(true);
      toast.success(`Copied ${completedTranscripts.length} transcript(s) to clipboard`);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      toast.error("Failed to copy transcripts");
    }
  }, [transcripts]);

  useEffect(() => {
    fetchTranscripts();
  }, [fetchTranscripts]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files).filter((file) => {
        const isValidType = ACCEPTED_VIDEO_TYPES.includes(file.type);
        const hasValidExtension = ACCEPTED_EXTENSIONS.some((ext) =>
          file.name.toLowerCase().endsWith(ext)
        );
        return isValidType || hasValidExtension;
      });

      if (files.length > 0) {
        uploadVideos(files);
      }
    },
    [uploadVideos]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) {
        uploadVideos(files);
      }
      // Reset input
      e.target.value = "";
    },
    [uploadVideos]
  );

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusIcon = (status: VideoTranscript["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "processing":
        return <Loader2 className="h-4 w-4 text-amber-500 animate-spin" />;
      default:
        return <Loader2 className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5 text-primary" />
          Video Transcription
        </CardTitle>
        <CardDescription>
          Upload videos or audio files to automatically extract transcripts for analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50",
            isLoading && "pointer-events-none opacity-50"
          )}
        >
          <input
            type="file"
            accept={ACCEPTED_EXTENSIONS.join(",")}
            multiple
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isLoading}
          />

          <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
          <p className="text-lg font-medium mb-1">
            {isDragging ? "Drop videos here" : "Drag & drop videos"}
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            or click to browse • MP4, WebM, MOV, MP3, WAV, M4A
          </p>
          <Button variant="outline" size="sm" disabled={isLoading}>
            Select Files
          </Button>
        </div>

        {/* Upload Progress */}
        {uploadProgress.length > 0 && (
          <div className="space-y-3">
            {uploadProgress.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="truncate max-w-[200px]">{item.fileName}</span>
                  <span className="text-muted-foreground capitalize">{item.status}</span>
                </div>
                <Progress value={item.progress} className="h-2" />
              </div>
            ))}
          </div>
        )}

        {/* Transcripts List */}
        {transcripts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-muted-foreground">
                Your Transcripts ({transcripts.length})
              </h4>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAll}
                disabled={!transcripts.some(t => t.status === "completed" && t.transcript)}
                className="gap-2"
              >
                {copiedAll ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedAll ? "Copied!" : "Copy All"}
              </Button>
            </div>
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-2">
                {transcripts.map((transcript) => (
                  <div
                    key={transcript.id}
                    className="border rounded-lg overflow-hidden"
                  >
                    <div
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50"
                      onClick={() =>
                        setExpandedTranscript(
                          expandedTranscript === transcript.id ? null : transcript.id
                        )
                      }
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {getStatusIcon(transcript.status)}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {transcript.file_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(transcript.file_size)} •{" "}
                            {formatDate(transcript.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTranscript(transcript.id, transcript.storage_path);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        {expandedTranscript === transcript.id ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Expanded Transcript */}
                    {expandedTranscript === transcript.id && transcript.transcript && (
                      <div className="border-t p-4 bg-muted/30">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Transcript</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyTranscript(transcript);
                            }}
                            className="h-7 gap-1.5 text-xs"
                          >
                            {copiedId === transcript.id ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {copiedId === transcript.id ? "Copied" : "Copy"}
                          </Button>
                        </div>
                        <ScrollArea className="max-h-[200px]">
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {transcript.transcript}
                          </p>
                        </ScrollArea>
                      </div>
                    )}

                    {/* Error Message */}
                    {expandedTranscript === transcript.id && transcript.error_message && (
                      <div className="border-t p-4 bg-destructive/10">
                        <p className="text-sm text-destructive">
                          {transcript.error_message}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Empty State */}
        {transcripts.length === 0 && uploadProgress.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <Video className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No transcripts yet. Upload a video to get started.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
