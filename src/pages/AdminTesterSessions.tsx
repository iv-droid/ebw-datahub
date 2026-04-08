import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Video,
  ExternalLink,
  CheckCircle2,
  Circle,
  Search,
  RefreshCw,
  Users,
  PlayCircle,
} from "lucide-react";
import { format } from "date-fns";

interface TesterSession {
  id: string;
  tester_id: string;
  step_received: boolean;
  step_created_zoom: boolean;
  step_recorded: boolean;
  step_uploaded: boolean;
  step_submitted: boolean;
  credits_awarded: number;
  wistia_video_id: string | null;
  wistia_video_url: string | null;
  video_uploaded_at: string | null;
  created_at: string;
  updated_at: string;
  tester?: {
    name: string;
    email: string;
  };
}

export default function AdminTesterSessions() {
  const { user, loading, isHubAdmin } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<TesterSession[]>([]);
  const [testers, setTesters] = useState<{ id: string; name: string; email: string }[]>([]);
  const [fetching, setFetching] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTester, setSelectedTester] = useState<string>("all");
  const [filterHasVideo, setFilterHasVideo] = useState(false);
  const [filterCompleted, setFilterCompleted] = useState(false);

  useEffect(() => {
    if (!loading && isHubAdmin) {
      setIsAuthorized(true);
    }
  }, [loading, isHubAdmin]);

  useEffect(() => {
    if (isAuthorized) {
      fetchData();
    }
  }, [isAuthorized]);

  const fetchData = async () => {
    setFetching(true);
    try {
      // Fetch all testers
      const { data: testersData } = await supabase
        .from("testers")
        .select("id, name, email")
        .eq("is_active", true)
        .order("name");
      
      setTesters(testersData || []);

      // Fetch sessions with tester info
      const { data: sessionsData, error } = await supabase
        .from("tester_sessions")
        .select(`
          id,
          tester_id,
          step_received,
          step_created_zoom,
          step_recorded,
          step_uploaded,
          step_submitted,
          credits_awarded,
          wistia_video_id,
          wistia_video_url,
          video_uploaded_at,
          created_at,
          updated_at
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Join tester names manually
      const sessionsWithTesters = (sessionsData || []).map((session) => {
        const tester = testersData?.find((t) => t.id === session.tester_id);
        return {
          ...session,
          tester: tester ? { name: tester.name, email: tester.email } : undefined,
        };
      });

      setSessions(sessionsWithTesters);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setFetching(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsValidating(true);
    try {
      const { data, error } = await supabase.functions.invoke('password-gate', {
        body: { gate: 'admin', password: passwordInput }
      });
      
      if (error) throw error;
      
      if (data?.ok) {
        setIsAuthorized(true);
      }
    } catch (error) {
      console.error('Password validation error:', error);
    } finally {
      setIsValidating(false);
    }
  };

  // Apply filters
  const filteredSessions = sessions.filter((session) => {
    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const matchesName = session.tester?.name?.toLowerCase().includes(search);
      const matchesEmail = session.tester?.email?.toLowerCase().includes(search);
      if (!matchesName && !matchesEmail) return false;
    }

    // Tester filter
    if (selectedTester !== "all" && session.tester_id !== selectedTester) {
      return false;
    }

    // Has video filter
    if (filterHasVideo && !session.wistia_video_id) {
      return false;
    }

    // Completed filter
    if (filterCompleted && !session.step_submitted) {
      return false;
    }

    return true;
  });

  const getCompletedStepsCount = (session: TesterSession) => {
    return [
      session.step_received,
      session.step_created_zoom,
      session.step_recorded,
      session.step_uploaded,
      session.step_submitted,
    ].filter(Boolean).length;
  };

  const StepIndicator = ({ completed }: { completed: boolean }) => (
    completed ? (
      <CheckCircle2 className="w-4 h-4 text-primary" />
    ) : (
      <Circle className="w-4 h-4 text-muted-foreground/40" />
    )
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Admin Access Required</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter admin password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Access Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const sessionsWithVideos = sessions.filter((s) => s.wistia_video_id).length;
  const completedSessions = sessions.filter((s) => s.step_submitted).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/admin")} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Admin
            </Button>
            <h1 className="text-2xl font-bold">Tester Sessions</h1>
          </div>
          <Button onClick={fetchData} disabled={fetching} variant="outline" className="gap-2">
            <RefreshCw className={`w-4 h-4 ${fetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{sessions.length}</p>
                  <p className="text-sm text-muted-foreground">Total Sessions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <PlayCircle className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{sessionsWithVideos}</p>
                  <p className="text-sm text-muted-foreground">Videos Uploaded</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{completedSessions}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Video className="w-8 h-8 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">{testers.length}</p>
                  <p className="text-sm text-muted-foreground">Active Testers</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedTester} onValueChange={setSelectedTester}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by tester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Testers</SelectItem>
                  {testers.map((tester) => (
                    <SelectItem key={tester.id} value={tester.id}>
                      {tester.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="hasVideo"
                  checked={filterHasVideo}
                  onCheckedChange={(checked) => setFilterHasVideo(!!checked)}
                />
                <label htmlFor="hasVideo" className="text-sm cursor-pointer">
                  Has Video
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="completed"
                  checked={filterCompleted}
                  onCheckedChange={(checked) => setFilterCompleted(!!checked)}
                />
                <label htmlFor="completed" className="text-sm cursor-pointer">
                  Completed Only
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sessions Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tester</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead className="text-center">Steps</TableHead>
                  <TableHead>Video</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      {fetching ? "Loading sessions..." : "No sessions found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{session.tester?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{session.tester?.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{ width: `${(getCompletedStepsCount(session) / 5) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {getCompletedStepsCount(session)}/5
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <StepIndicator completed={session.step_received} />
                          <StepIndicator completed={session.step_created_zoom} />
                          <StepIndicator completed={session.step_recorded} />
                          <StepIndicator completed={session.step_uploaded} />
                          <StepIndicator completed={session.step_submitted} />
                        </div>
                      </TableCell>
                      <TableCell>
                        {session.wistia_video_url ? (
                          <a
                            href={session.wistia_video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <Video className="w-4 h-4" />
                            Watch
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {session.credits_awarded > 0 ? (
                          <Badge variant="secondary">{session.credits_awarded} credits</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(session.created_at), "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-4">
          Showing {filteredSessions.length} of {sessions.length} sessions
        </p>
      </div>
    </div>
  );
}
