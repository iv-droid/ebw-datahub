/**
 * UploadAnalyzeButton
 * 
 * Quick action button that opens file picker for Upload & Analyze flow.
 * Supports batch mode: queue multiple files before analyzing.
 */

import { useRef } from "react";
import { Upload, Loader2, PlayCircle, X, FileText } from "lucide-react";
import { AnalysisStatus } from "@/hooks/useUploadAndAnalyze";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface QueuedFile {
  file: File;
  name: string;
  type: string;
  size: number;
}

interface UploadAnalyzeButtonProps {
  status: AnalysisStatus;
  queuedFiles: QueuedFile[];
  onFilesSelected: (files: File[]) => void;
  onAnalyzeQueued: () => void;
  onRemoveFromQueue: (fileName: string) => void;
  onClearQueue: () => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = [
  ".pdf",
  ".docx",
  ".doc",
  ".xlsx",
  ".xls",
  ".csv",
  ".pptx",
  ".ppt",
  ".txt",
].join(",");

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadAnalyzeButton({
  status,
  queuedFiles,
  onFilesSelected,
  onAnalyzeQueued,
  onRemoveFromQueue,
  onClearQueue,
  disabled,
}: UploadAnalyzeButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isProcessing = status === "uploading" || status === "analyzing";
  const hasQueuedFiles = queuedFiles.length > 0;

  const handleClick = () => {
    if (!isProcessing && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
    // Reset input so same file can be selected again
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  // If there are queued files, show the queue panel
  if (hasQueuedFiles && !isProcessing) {
    return (
      <>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES}
          onChange={handleChange}
          className="hidden"
        />
        <Popover>
          <PopoverTrigger asChild>
            <button
              disabled={disabled}
              className="relative flex flex-col items-center gap-1 p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/10 hover:from-amber-500/30 hover:to-orange-500/20 border border-amber-500/30 hover:border-amber-500/50 transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText className="h-4 w-4 text-amber-600" />
              <span className="text-[10px] font-medium text-foreground leading-tight">
                {queuedFiles.length} Queued
              </span>
              <Badge 
                variant="secondary" 
                className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[8px] bg-amber-500 text-white"
              >
                {queuedFiles.length}
              </Badge>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-3" align="start">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm">Documents Ready</h4>
                <button 
                  onClick={onClearQueue}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Clear all
                </button>
              </div>
              
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {queuedFiles.map((file) => (
                  <div 
                    key={file.name}
                    className="flex items-center justify-between p-2 bg-muted/50 rounded-lg text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-muted-foreground">{formatFileSize(file.size)}</span>
                      <button
                        onClick={() => onRemoveFromQueue(file.name)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClick}
                  className="flex-1 text-xs"
                >
                  <Upload className="h-3 w-3 mr-1" />
                  Add More
                </Button>
                <Button
                  size="sm"
                  onClick={onAnalyzeQueued}
                  className="flex-1 text-xs bg-gradient-to-r from-primary to-primary/80"
                >
                  <PlayCircle className="h-3 w-3 mr-1" />
                  Analyze All
                </Button>
              </div>
              
              <p className="text-[10px] text-muted-foreground text-center">
                All {queuedFiles.length} documents will be analyzed together for holistic insights
              </p>
            </div>
          </PopoverContent>
        </Popover>
      </>
    );
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES}
        onChange={handleChange}
        className="hidden"
      />
      <button
        onClick={handleClick}
        disabled={disabled || isProcessing}
        className="flex flex-col items-center gap-1 p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 hover:from-primary/30 hover:to-primary/20 border border-primary/30 hover:border-primary/50 transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing ? (
          <Loader2 className="h-4 w-4 text-primary animate-spin" />
        ) : (
          <Upload className="h-4 w-4 text-primary" />
        )}
        <span className="text-[10px] font-medium text-foreground leading-tight">
          {isProcessing ? "Analyzing..." : "Upload Docs"}
        </span>
      </button>
    </>
  );
}