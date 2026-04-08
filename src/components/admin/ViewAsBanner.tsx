/**
 * ViewAsBanner — Shows a prominent bar when admin is viewing as another member
 */
import { useSearchParams } from 'react-router-dom';
import { Eye, X } from 'lucide-react';

interface ViewAsBannerProps {
  viewAsProfile: { full_name: string; email: string } | null;
}

export function ViewAsBanner({ viewAsProfile }: ViewAsBannerProps) {
  const [, setSearchParams] = useSearchParams();

  if (!viewAsProfile) return null;

  const exitViewAs = () => {
    setSearchParams((prev) => {
      prev.delete('view_as');
      return prev;
    });
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-black px-4 py-2 flex items-center justify-between text-sm font-medium">
      <div className="flex items-center gap-2">
        <Eye className="w-4 h-4" />
        <span>
          Viewing as: <strong>{viewAsProfile.full_name}</strong> ({viewAsProfile.email})
        </span>
      </div>
      <button 
        onClick={exitViewAs}
        className="flex items-center gap-1 px-3 py-1 bg-black/20 hover:bg-black/30 rounded text-xs font-semibold transition-colors"
      >
        <X className="w-3 h-3" /> Exit
      </button>
    </div>
  );
}
