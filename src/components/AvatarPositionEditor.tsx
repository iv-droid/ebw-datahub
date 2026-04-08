import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { X, Check, RotateCcw } from "lucide-react";

interface AvatarPositionEditorProps {
  imageUrl: string;
  initialScale?: number;
  initialPositionX?: number;
  initialPositionY?: number;
  onSave: (settings: { scale: number; positionX: number; positionY: number }) => void;
  onClose: () => void;
}

const AvatarPositionEditor = ({
  imageUrl,
  initialScale = 110,
  initialPositionX = 50,
  initialPositionY = 30,
  onSave,
  onClose,
}: AvatarPositionEditorProps) => {
  const [scale, setScale] = useState(initialScale);
  const [positionX, setPositionX] = useState(initialPositionX);
  const [positionY, setPositionY] = useState(initialPositionY);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setPositionX(Math.max(0, Math.min(100, x)));
    setPositionY(Math.max(0, Math.min(100, y)));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;
    
    setPositionX(Math.max(0, Math.min(100, x)));
    setPositionY(Math.max(0, Math.min(100, y)));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  const handleReset = () => {
    setScale(110);
    setPositionX(50);
    setPositionY(30);
  };

  const handleSave = () => {
    onSave({ scale, positionX, positionY });
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-montserrat font-bold text-xl text-foreground">
            Adjust Avatar Position
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Preview Circle */}
        <div className="flex justify-center">
          <div
            ref={containerRef}
            className="w-48 h-48 rounded-full overflow-hidden border-4 border-primary cursor-move relative"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={imageUrl}
              alt="Avatar preview"
              className="w-full h-full object-cover pointer-events-none"
              style={{
                transform: `scale(${scale / 100})`,
                objectPosition: `${positionX}% ${positionY}%`,
              }}
              draggable={false}
            />
            {/* Drag indicator */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity">
              <span className="text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-full">
                Drag to position
              </span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Zoom: {scale}%</Label>
            </div>
            <Slider
              value={[scale]}
              onValueChange={(v) => setScale(v[0])}
              min={100}
              max={200}
              step={5}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Horizontal: {positionX.toFixed(0)}%</Label>
            </div>
            <Slider
              value={[positionX]}
              onValueChange={(v) => setPositionX(v[0])}
              min={0}
              max={100}
              step={1}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Vertical: {positionY.toFixed(0)}%</Label>
            </div>
            <Slider
              value={[positionY]}
              onValueChange={(v) => setPositionY(v[0])}
              min={0}
              max={100}
              step={1}
            />
          </div>
        </div>

        {/* CSS Output */}
        <div className="bg-muted/50 rounded-lg p-3 text-xs font-mono text-muted-foreground">
          <p>object-position: {positionX.toFixed(0)}% {positionY.toFixed(0)}%</p>
          <p>transform: scale({(scale / 100).toFixed(2)})</p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset} className="flex-1">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} className="flex-1">
            <Check className="h-4 w-4 mr-2" />
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AvatarPositionEditor;
