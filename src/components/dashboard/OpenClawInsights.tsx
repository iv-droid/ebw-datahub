/**
 * OpenClawInsights
 * 
 * Displays overnight agent outputs grouped by type:
 * - Next Best Move (prominent, single card)
 * - Matches (people/org connections)
 * - Opportunities (funding, events, growth)
 * - Signal Updates (profile/market changes)
 * - Introductions (high-value personal intros)
 */

import { useNavigate } from 'react-router-dom';
import {
  Zap, Handshake, Target, TrendingUp, Radio,
  Sparkles, ChevronRight, UserPlus, Clock, MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// ─── Types ─────────────────────────────────────────────────────────────────

interface Recommendation {
  id: string;
  title: string;
  why: string | null;
  cta_label: string;
  recommendation_type: string;
  match_score: number | null;
  status: string;
}

interface Introduction {
  id: string;
  matched_user_id: string;
  intro_reason: string | null;
  match_score: number | null;
  status: string;
  created_at: string;
}

interface OpenClawInsightsProps {
  recommendations: Recommendation[];
  introductions: Introduction[];
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function EmptyState({ icon: Icon, label, description }: {
  icon: React.ElementType;
  label: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
      <div className="p-3 rounded-xl bg-muted/50 mb-3">
        <Icon className="w-5 h-5 text-muted-foreground/60" />
      </div>
      <p className="text-xs font-semibold text-muted-foreground mb-1">{label}</p>
      <p className="text-[11px] text-muted-foreground/70 max-w-[200px] leading-relaxed">{description}</p>
    </div>
  );
}

function TypeBadge({ label, color }: { label: string; color: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${color}`}>
      {label}
    </span>
  );
}

const TYPE_CONFIG = {
  match: { icon: UserPlus, label: 'Match', color: 'bg-violet-500/10 text-violet-600 border border-violet-500/20', accentBg: 'bg-violet-500/10', accentText: 'text-violet-500' },
  opportunity: { icon: Target, label: 'Opportunity', color: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20', accentBg: 'bg-emerald-500/10', accentText: 'text-emerald-500' },
  next_move: { icon: Zap, label: 'Next Move', color: 'bg-primary/10 text-primary border border-primary/20', accentBg: 'bg-primary/10', accentText: 'text-primary' },
  signal_update: { icon: Radio, label: 'Signal', color: 'bg-amber-500/10 text-amber-600 border border-amber-500/20', accentBg: 'bg-amber-500/10', accentText: 'text-amber-500' },
} as const;

// ─── Main Component ────────────────────────────────────────────────────────

export function OpenClawInsights({ recommendations, introductions }: OpenClawInsightsProps) {
  const navigate = useNavigate();

  // Group recs by type
  const nextMoves = recommendations.filter(r => r.recommendation_type === 'next_move');
  const matches = recommendations.filter(r => r.recommendation_type === 'match');
  const opportunities = recommendations.filter(r => r.recommendation_type === 'opportunity');
  const signalUpdates = recommendations.filter(r => r.recommendation_type === 'signal_update');

  // Top next best move for the prominent card
  const topMove = nextMoves[0] || matches[0] || opportunities[0];

  return (
    <div className="space-y-5">
      {/* ── Next Best Move — Prominent ── */}
      <GlassCard className="p-5 border-primary/20 bg-gradient-to-r from-primary/[0.06] to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <span className="text-xs font-semibold text-primary uppercase tracking-widest">Next Best Move</span>
        </div>
        {topMove ? (
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground leading-snug">{topMove.title}</p>
              {topMove.why && (
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{topMove.why}</p>
              )}
              {topMove.match_score != null && (
                <div className="flex items-center gap-1.5 mt-2">
                  <TypeBadge
                    label={TYPE_CONFIG[topMove.recommendation_type as keyof typeof TYPE_CONFIG]?.label || 'Move'}
                    color={TYPE_CONFIG[topMove.recommendation_type as keyof typeof TYPE_CONFIG]?.color || TYPE_CONFIG.next_move.color}
                  />
                  <span className="text-[10px] text-muted-foreground">Score: {topMove.match_score}/25</span>
                </div>
              )}
            </div>
            <Button size="sm" className="gap-1.5 shadow-md flex-shrink-0" onClick={() => navigate('/discover')}>
              Take Action <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3 py-2">
            <div className="p-2 rounded-lg bg-muted/50">
              <Clock className="w-4 h-4 text-muted-foreground/60 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Your next move will appear here once IV completes your review.</p>
              <p className="text-[11px] text-muted-foreground/70">Check back tomorrow morning after IV finishes scanning.</p>
            </div>
          </div>
        )}
      </GlassCard>

      {/* ── Grid: Matches + Opportunities ── */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Matches */}
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-violet-500/10">
              <UserPlus className="w-3.5 h-3.5 text-violet-500" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Matches</span>
            {matches.length > 0 && (
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 font-semibold">{matches.length} new</span>
            )}
          </div>
          {matches.length > 0 ? (
            <div className="space-y-2.5">
              {matches.slice(0, 4).map(m => (
                <RecommendationRow key={m.id} rec={m} config={TYPE_CONFIG.match} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={UserPlus}
              label="No matches surfaced yet"
              description="IV is still scanning for strong-fit connections in the network."
            />
          )}
        </GlassCard>

        {/* Opportunities */}
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-emerald-500/10">
              <Target className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Opportunities</span>
            {opportunities.length > 0 && (
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-semibold">{opportunities.length} new</span>
            )}
          </div>
          {opportunities.length > 0 ? (
            <div className="space-y-2.5">
              {opportunities.slice(0, 4).map(o => (
                <RecommendationRow key={o.id} rec={o} config={TYPE_CONFIG.opportunity} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Target}
              label="No opportunities surfaced yet"
              description="Your signal is being analyzed. Opportunities will appear here as IV discovers them."
            />
          )}
        </GlassCard>
      </div>

      {/* ── Grid: Introductions + Signal Updates ── */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Introductions — high-value & personal */}
        <GlassCard className="p-5 border-amber-500/15 bg-gradient-to-br from-amber-500/[0.03] to-transparent">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-amber-500/10">
              <Handshake className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Recommended Introductions</span>
            {introductions.length > 0 && (
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 font-semibold">{introductions.length} pending</span>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground mb-4 pl-8">Personally curated by IV based on your goals and strengths.</p>
          {introductions.length > 0 ? (
            <div className="space-y-3">
              {introductions.slice(0, 3).map(intro => (
                <div key={intro.id} className="p-4 rounded-xl bg-gradient-to-br from-amber-500/[0.06] to-orange-500/[0.03] border border-amber-500/20 hover:border-amber-500/40 transition-all hover:shadow-md">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                      <Handshake className="w-4.5 h-4.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-snug">
                        Someone in the network is a strong fit
                      </p>
                      {intro.intro_reason && (
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2 italic">
                          "{intro.intro_reason}"
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2.5">
                        {intro.match_score != null && (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                            {intro.match_score}/25 match
                          </span>
                        )}
                        <TypeBadge label="Awaiting your response" color="bg-amber-500/10 text-amber-600 border border-amber-500/20" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Handshake}
              label="No introductions surfaced yet"
              description="IV is still scanning for strong-fit connections. When a high-value match is found, a personal introduction will appear here."
            />
          )}
        </GlassCard>

        {/* Signal Updates — IV Chief of Staff guidance */}
        <GlassCard className="p-5 border-primary/10 bg-gradient-to-br from-primary/[0.03] to-transparent">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">From IV • Your AI Chief of Staff</span>
            {signalUpdates.length > 0 && (
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{signalUpdates.length} new</span>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground mb-4 pl-8">Strategic signals and insights IV noticed while scanning overnight.</p>
          {signalUpdates.length > 0 ? (
            <div className="space-y-2.5">
              {signalUpdates.slice(0, 4).map(s => (
                <div key={s.id} className="flex items-start gap-3 p-3 rounded-xl bg-primary/[0.04] border border-primary/15 hover:border-primary/25 transition-colors">
                  <div className="p-1.5 rounded-lg bg-primary/10 flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground leading-snug">{s.title}</p>
                    {s.why && (
                      <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">{s.why}</p>
                    )}
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] text-primary font-medium">
                      <Sparkles className="w-2.5 h-2.5" /> IV Insight
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              label="No signal updates yet"
              description="Signal updates will appear as your ecosystem activity grows."
            />
          )}
        </GlassCard>
      </div>
    </div>
  );
}

// ─── Shared Row ────────────────────────────────────────────────────────────

function RecommendationRow({ rec, config }: {
  rec: Recommendation;
  config: { icon: React.ElementType; label: string; color: string; accentBg: string; accentText: string };
}) {
  const navigate = useNavigate();
  const Icon = config.icon;

  const handleClick = () => {
    // Route based on recommendation type
    switch (rec.recommendation_type) {
      case 'match':
        navigate('/network');
        break;
      case 'opportunity':
        navigate('/earn');
        break;
      case 'next_move':
      case 'signal_update':
      default:
        // Switch to Mentor IV chat tab
        const tab = document.querySelector('[data-value="iv-chat"]') as HTMLElement;
        if (tab) tab.click();
        break;
    }
  };

  return (
    <div
      className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border/20 hover:border-primary/20 transition-colors cursor-pointer group"
      onClick={handleClick}
    >
      <div className={`p-1.5 rounded-lg ${config.accentBg} flex-shrink-0 mt-0.5`}>
        <Icon className={`w-3.5 h-3.5 ${config.accentText}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-foreground leading-snug">{rec.title}</p>
        {rec.why && (
          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{rec.why}</p>
        )}
        <div className="flex items-center gap-2 mt-1.5">
          <TypeBadge label={config.label} color={config.color} />
          {rec.match_score != null && (
            <span className="text-[10px] text-muted-foreground">{rec.match_score}/25</span>
          )}
        </div>
      </div>
      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
    </div>
  );
}
