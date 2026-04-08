import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { 
  Tv, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Calendar,
  ChevronRight,
  FileText,
  Camera,
  Video,
  Loader2
} from "lucide-react";

interface ShowRequest {
  id: string;
  topic: string;
  description: string;
  frequency: string;
  proposed_day: string | null;
  proposed_time: string | null;
  status: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
  preparation_submitted: boolean;
  admin_notes: string | null;
  modifications: string | null;
  denial_reason: string | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Pending Review", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  approved: { label: "Approved", color: "bg-green-100 text-green-800", icon: CheckCircle2 },
  approved_with_modifications: { label: "Approved with Modifications", color: "bg-blue-100 text-blue-800", icon: AlertCircle },
  denied: { label: "Not Approved", color: "bg-red-100 text-red-800", icon: XCircle },
  scheduled: { label: "Scheduled", color: "bg-purple-100 text-purple-800", icon: Calendar },
};

const frequencyLabels: Record<string, string> = {
  weekly: "Weekly",
  "bi-weekly": "Every 2 Weeks",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  "one-time": "One-Time",
};

interface MyShowRequestsProps {
  userId: string;
}

export const MyShowRequests = ({ userId }: MyShowRequestsProps) => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ShowRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, [userId]);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from("show_requests")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error("Error fetching show requests:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-md bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  if (requests.length === 0) {
    return null; // Don't show section if no requests
  }

  const getStatusInfo = (status: string) => {
    return statusConfig[status] || statusConfig.pending;
  };

  const needsPreparation = (request: ShowRequest) => {
    return (request.status === "approved" || request.status === "approved_with_modifications") && 
           !request.preparation_submitted;
  };

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Tv className="w-5 h-5 text-orange-500" />
          My ONETV Show Requests
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {requests.map((request) => {
          const statusInfo = getStatusInfo(request.status);
          const StatusIcon = statusInfo.icon;
          const isExpanded = expandedId === request.id;
          const showPrepWarning = needsPreparation(request);

          return (
            <div 
              key={request.id}
              className={`border rounded-xl overflow-hidden transition-all ${
                showPrepWarning ? 'border-orange-300 bg-orange-50/50' : 'border-gray-200 bg-white'
              }`}
            >
              {/* Main Row */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : request.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-start gap-3 text-left">
                  <div className="p-2 bg-gray-100 rounded-lg shrink-0">
                    <Tv className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 line-clamp-1">{request.topic}</p>
                    <p className="text-sm text-gray-500">{frequencyLabels[request.frequency] || request.frequency}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`${statusInfo.color} border-0 gap-1`}>
                    <StatusIcon className="w-3 h-3" />
                    <span className="hidden sm:inline">{statusInfo.label}</span>
                  </Badge>
                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </div>
              </button>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-4 border-t border-gray-100">
                  {/* Description */}
                  <div className="pt-3">
                    <p className="text-sm text-gray-600">{request.description}</p>
                  </div>

                  {/* Scheduled Info */}
                  {(request.scheduled_date || request.scheduled_time) && (
                    <div className="flex items-center gap-2 text-sm bg-green-50 text-green-800 p-3 rounded-lg">
                      <Calendar className="w-4 h-4" />
                      <span>
                        Scheduled: {request.scheduled_date && new Date(request.scheduled_date).toLocaleDateString('en-US', { 
                          weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' 
                        })}
                        {request.scheduled_time && ` at ${request.scheduled_time} CT`}
                      </span>
                    </div>
                  )}

                  {/* Modifications */}
                  {request.modifications && (
                    <div className="text-sm bg-blue-50 text-blue-800 p-3 rounded-lg">
                      <p className="font-medium mb-1">Modifications:</p>
                      <p>{request.modifications}</p>
                    </div>
                  )}

                  {/* Admin Notes */}
                  {request.admin_notes && request.status !== "denied" && (
                    <div className="text-sm bg-gray-50 text-gray-700 p-3 rounded-lg">
                      <p className="font-medium mb-1">Notes:</p>
                      <p>{request.admin_notes}</p>
                    </div>
                  )}

                  {/* Denial Reason */}
                  {request.denial_reason && (
                    <div className="text-sm bg-red-50 text-red-800 p-3 rounded-lg">
                      <p className="font-medium mb-1">Reason:</p>
                      <p>{request.denial_reason}</p>
                    </div>
                  )}

                  {/* Preparation Checklist */}
                  {showPrepWarning && (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                      <h4 className="font-semibold text-orange-900 mb-3 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Preparation Required
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-sm text-orange-800">
                          <Camera className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>Professional headshot or photo (high resolution)</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-orange-800">
                          <FileText className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>Brief bio (2-3 sentences)</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-orange-800">
                          <Video className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>Zoom setup tested and ready</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-orange-800">
                          <FileText className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>Any slides or materials you plan to share</span>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="mt-3 bg-orange-500 hover:bg-orange-600 text-white"
                        onClick={() => navigate('/builder')}
                      >
                        Meet Alexandra (Profile Builder)
                      </Button>
                    </div>
                  )}

                  {/* Submitted date */}
                  <p className="text-xs text-gray-400">
                    Submitted {new Date(request.created_at).toLocaleDateString('en-US', { 
                      month: 'short', day: 'numeric', year: 'numeric' 
                    })}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* Request New Show Button */}
        <Button 
          variant="outline" 
          className="w-full mt-2 border-dashed border-gray-300 text-gray-600 hover:border-orange-300 hover:text-orange-600"
          onClick={() => navigate('/osn')}
        >
          <Tv className="w-4 h-4 mr-2" />
          Request Another Show
        </Button>
      </CardContent>
    </Card>
  );
};