/**
 * PhotoUpload — Self-serve photo upload for Command Center
 * Uploads to profile-images bucket and updates network_profiles.photo_url
 */

import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Camera, Upload, X, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface PhotoUploadProps {
  userId: string;
  currentPhotoUrl?: string | null;
  onUploaded?: (url: string) => void;
}

export function PhotoUpload({ userId, currentPhotoUrl, onUploaded }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `headshots/${userId}_${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('profile-images')
        .getPublicUrl(path);

      const publicUrl = urlData.publicUrl;

      // Update network_profiles
      const { error: updateError } = await supabase
        .from('network_profiles')
        .update({ photo_url: publicUrl, has_photo: true })
        .eq('user_id', userId);

      if (updateError) throw updateError;

      toast.success('Photo uploaded! Your page is updating…');
      onUploaded?.(publicUrl);
    } catch (err: any) {
      console.error('Photo upload error:', err);
      toast.error(err.message || 'Failed to upload photo');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const displayUrl = preview || currentPhotoUrl;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-16 rounded-full overflow-hidden bg-muted border-2 border-border flex-shrink-0">
          {displayUrl ? (
            <img src={displayUrl} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Camera className="w-6 h-6 text-muted-foreground" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="gap-2"
          >
            <Upload className="w-3.5 h-3.5" />
            {currentPhotoUrl ? 'Change Photo' : 'Upload Photo'}
          </Button>
          <p className="text-xs text-muted-foreground mt-1">
            Select a photo of you that you like. This will be your profile photo. JPG, PNG under 5MB.
          </p>
        </div>
      </div>
    </div>
  );
}
