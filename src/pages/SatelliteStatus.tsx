import { SatelliteStatusDashboard } from "@/components/admin/SatelliteStatusDashboard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';

export default function SatelliteStatus() {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="ghost" 
          onClick={handleBack}
          className="mb-6 gap-2 relative z-10"
          type="button"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        
        <SatelliteStatusDashboard />
      </div>
    </div>
  );
}
