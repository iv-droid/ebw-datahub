import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, CheckCircle2, AlertCircle, Video, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface WistiaVideoUploadProps {
  testerId: string;
  testerName: string;
  testerEmail?: string;
  sessionId?: string;
  onUploadComplete?: (videoUrl: string, videoId: string) => void;
}

export const WistiaVideoUpload = ({ 
  testerId, 
  testerName, 
  testerEmail,
  sessionId,
  onUploadComplete 
}: WistiaVideoUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedVideos, setUploadedVideos] = useState<Array<{
    videoId: string;
    embedUrl: string;
    name: string;
  }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showUploadAnother, setShowUploadAnother] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-m4v'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a video file (MP4, WebM, MOV, AVI, M4V)",
        variant: "destructive",
      });
      return;
    }

    // Check file size (500MB max for edge function processing)
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload a video smaller than 500MB",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setError(null);
  };

  const uploadToWistia = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setProgress(5);
    setError(null);

    try {
      // Step 1: Get direct upload credentials from edge function
      const { data: uploadCreds, error: credsError } = await supabase.functions.invoke('wistia-upload', {
        body: {
          action: 'get_direct_upload',
          testerName,
          testerId,
          fileName: selectedFile.name,
        },
      });

      if (credsError || !uploadCreds?.success) {
        throw new Error(uploadCreds?.error || credsError?.message || 'Failed to get upload credentials');
      }

      setProgress(10);

      // Step 2: Upload directly to Wistia from browser (bypasses edge function memory limits)
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('name', uploadCreds.videoName);
      formData.append('access_token', uploadCreds.accessToken);
      if (uploadCreds.projectId) {
        formData.append('project_id', uploadCreds.projectId);
      }

      // Use XMLHttpRequest for progress tracking
      const uploadResult = await new Promise<{ hashed_id: string; name: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 80) + 10;
            setProgress(percent);
          }
        };
        
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const result = JSON.parse(xhr.responseText);
              resolve(result);
            } catch {
              reject(new Error('Invalid response from Wistia'));
            }
          } else {
            reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
          }
        };
        
        xhr.onerror = () => reject(new Error('Network error during upload'));
        xhr.ontimeout = () => reject(new Error('Upload timed out'));
        
        xhr.open('POST', 'https://upload.wistia.com');
        xhr.timeout = 600000; // 10 minute timeout for large files
        xhr.send(formData);
      });

      setProgress(95);

      const videoId = uploadResult.hashed_id;
      const embedUrl = `https://fast.wistia.net/embed/iframe/${videoId}`;
      const videoName = uploadResult.name;

      setProgress(100);
      setUploadedVideos(prev => [...prev, {
        videoId,
        embedUrl,
        name: videoName,
      }]);
      setShowUploadAnother(true);

      // Save Wistia video info to tester_sessions
      if (sessionId) {
        try {
          await supabase
            .from('tester_sessions')
            .update({
              wistia_video_id: videoId,
              wistia_video_url: embedUrl,
              video_uploaded_at: new Date().toISOString(),
              step_uploaded: true,
            })
            .eq('id', sessionId);
        } catch (dbErr) {
          console.error('Failed to save video info to session:', dbErr);
        }
      }

      // Send confirmation email
      if (testerEmail) {
        try {
          await supabase.functions.invoke('send-tester-email', {
            body: {
              email_type: 'video_uploaded',
              tester_id: testerId,
              tester_name: testerName,
              tester_email: testerEmail,
              session_id: sessionId,
            },
          });
        } catch (emailErr) {
          console.error('Failed to send confirmation email:', emailErr);
        }
      }

      toast({
        title: "🎉 Video uploaded successfully!",
        description: testerEmail ? "Confirmation email sent!" : "Your feedback video is now on Wistia",
      });

      onUploadComplete?.(embedUrl, videoId);

    } catch (err) {
      console.error('Upload error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setShowUploadAnother(false);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startNewUpload = () => {
    setSelectedFile(null);
    setShowUploadAnother(false);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Show uploaded videos and option to upload another
  if (uploadedVideos.length > 0 && showUploadAnother) {
    const latestVideo = uploadedVideos[uploadedVideos.length - 1];
    return (
      <div className="space-y-4">
        {/* Show all uploaded videos */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            {uploadedVideos.length} video{uploadedVideos.length > 1 ? 's' : ''} uploaded
          </p>
          {uploadedVideos.map((video, index) => (
            <div key={video.videoId} className="flex items-center gap-3 p-3 bg-primary/10 rounded-xl border border-primary/30">
              <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-primary">Video {index + 1}</p>
                <p className="text-xs text-muted-foreground truncate">{video.name}</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Latest video preview */}
        <div className="aspect-video bg-black/5 rounded-lg overflow-hidden">
          <iframe
            src={`${latestVideo.embedUrl}?videoFoam=true`}
            title="Latest uploaded video"
            className="w-full h-full"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        </div>

        {/* Have another video prompt */}
        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800">
          <p className="font-medium text-amber-800 dark:text-amber-200 mb-2">
            🎥 Have another video?
          </p>
          <p className="text-sm text-amber-700 dark:text-amber-300 mb-3">
            If you recorded multiple testing sessions or have additional feedback, you can upload more videos here.
          </p>
          <Button variant="outline" onClick={startNewUpload} className="w-full border-amber-300 hover:bg-amber-100 dark:border-amber-700 dark:hover:bg-amber-900/50">
            Upload Another Video
          </Button>
        </div>
      </div>
    );
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      // Simulate file input change
      const validTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-m4v'];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a video file (MP4, WebM, MOV, AVI, M4V)",
          variant: "destructive",
        });
        return;
      }
      
      const maxSize = 500 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: "File too large",
          description: "Please upload a video smaller than 500MB",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedFile(file);
      setError(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />

      {!selectedFile ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="border-2 border-dashed border-muted-foreground/30 rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
        >
          <Video className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="font-medium text-foreground mb-2">
            Drag & drop your screen recording here
          </p>
          <p className="text-sm text-primary font-medium mb-2">
            or click to browse your computer
          </p>
          <p className="text-xs text-muted-foreground">
            MP4, WebM, MOV, or AVI up to 500MB
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Selected file preview */}
          <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-xl">
            <Video className="w-8 h-8 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
              </p>
            </div>
            {!uploading && (
              <Button
                variant="ghost"
                size="icon"
                onClick={clearSelection}
                className="flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Progress bar */}
          {uploading && (
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-center text-muted-foreground">
                {progress < 50 ? 'Reading file...' : 'Uploading to Wistia...'}
              </p>
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Upload button */}
          <Button 
            onClick={uploadToWistia} 
            disabled={uploading} 
            className="w-full gap-2"
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload to Wistia'}
          </Button>
        </div>
      )}
    </div>
  );
};
