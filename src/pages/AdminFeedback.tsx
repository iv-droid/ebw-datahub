import { useEffect, useState } from 'react';
import { InnerPageHeader } from '@/components/layout/InnerPageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import {
  Bug, Lightbulb, Users, FlaskConical, Wrench, Tv,
  MessageSquareHeart, Filter, RefreshCw
} from 'lucide-react';

const TYPE_META: Record<string, { icon: any; color: string; label: string }> = {
  bug_report: { icon: Bug, color: 'text-red-500', label: 'Bug Report' },
  feature_request: { icon: Lightbulb, color: 'text-amber-500', label: 'Feature Request' },
  match_feedback: { icon: Users, color: 'text-ebw-hotpink', label: 'Match Feedback' },
  volunteer_test: { icon: FlaskConical, color: 'text-ebw-teal', label: 'Volunteer: Test' },
  volunteer_build: { icon: Wrench, color: 'text-ebw-blue', label: 'Volunteer: Build' },
  onetv_host: { icon: Tv, color: 'text-ebw-orange', label: 'Volunteer: ONE TV' },
  onetv_greeter: { icon: MessageSquareHeart, color: 'text-purple-500', label: 'Greeter: ONE TV' },
};

const STATUSES = ['new', 'reviewed', 'in_progress', 'resolved', 'archived'] as const;

const STATUS_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  reviewed: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  in_progress: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  resolved: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  archived: 'bg-muted text-muted-foreground',
};

export default function AdminFeedback() {
  const { user, isHubAdmin } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isHubAdmin) fetchAll();
  }, [isHubAdmin]);

  const fetchAll = async () => {
    setLoading(true);
    let query = supabase
      .from('community_feedback')
      .select('*')
      .order('created_at', { ascending: false });

    if (filterType !== 'all') query = query.eq('feedback_type', filterType);
    if (filterStatus !== 'all') query = query.eq('status', filterStatus);

    const { data } = await query.limit(200);
    setItems(data || []);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    const notes = adminNotes[id];
    const updatePayload: any = {
      status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user?.email || 'admin',
    };
    if (notes !== undefined) updatePayload.admin_notes = notes;

    const { error } = await supabase.from('community_feedback').update(updatePayload).eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Updated' });
      fetchAll();
    }
  };

  if (!isHubAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Admin access required.</p>
      </div>
    );
  }

  const counts = items.reduce((acc: Record<string, number>, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-background">
      <InnerPageHeader
        title="Feedback Review"
        subtitle="Review and manage Founding Tester submissions"
        icon={<MessageSquareHeart className="w-4 h-4 text-ebw-hotpink" />}
      />

      <section className="py-8 px-6 md:px-12">
        <div className="max-w-5xl mx-auto">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => { setFilterStatus(filterStatus === s ? 'all' : s); setTimeout(fetchAll, 0); }}
                className={`p-3 rounded-xl border text-center transition-all ${filterStatus === s ? 'border-ebw-hotpink bg-ebw-hotpink/10' : 'border-border'}`}
              >
                <p className="text-2xl font-bold text-foreground">{counts[s] || 0}</p>
                <p className="text-xs text-muted-foreground capitalize">{s.replace('_', ' ')}</p>
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setTimeout(fetchAll, 0); }}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm"
            >
              <option value="all">All Types</option>
              {Object.entries(TYPE_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={fetchAll} className="gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </Button>
            <span className="text-sm text-muted-foreground ml-auto">{items.length} results</span>
          </div>

          {loading ? (
            <p className="text-center text-muted-foreground py-12">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No submissions found.</p>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const meta = TYPE_META[item.feedback_type] || TYPE_META.bug_report;
                const Icon = meta.icon;
                const isExpanded = expandedId === item.id;

                return (
                  <Card key={item.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="p-4">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="w-full text-left"
                      >
                        <div className="flex items-start gap-3">
                          <Icon className={`w-5 h-5 ${meta.color} flex-shrink-0 mt-0.5`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-display font-bold text-foreground">{item.subject}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[item.status]}`}>
                                {item.status.replace('_', ' ')}
                              </span>
                              {item.severity && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 capitalize">
                                  {item.severity}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {meta.label} · {new Date(item.created_at).toLocaleString()}
                              {item.page_url && <> · <span className="text-ebw-hotpink">{item.page_url}</span></>}
                            </p>
                          </div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="mt-4 ml-8 space-y-4 border-t border-border pt-4">
                          <p className="text-sm text-foreground whitespace-pre-wrap">{item.description}</p>

                          <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Admin Notes</label>
                            <Textarea
                              value={adminNotes[item.id] ?? item.admin_notes ?? ''}
                              onChange={(e) => setAdminNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                              placeholder="Add notes or response..."
                              rows={2}
                            />
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-muted-foreground mr-1">Set status:</span>
                            {STATUSES.map(s => (
                              <Button
                                key={s}
                                size="sm"
                                variant={item.status === s ? 'default' : 'outline'}
                                onClick={() => updateStatus(item.id, s)}
                                className="text-xs capitalize h-7 rounded-full"
                              >
                                {s.replace('_', ' ')}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
