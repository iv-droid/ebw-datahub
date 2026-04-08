/**
 * AssessmentBuilder — Allows members to create custom assessments for their brand.
 * Questions are stored in member_assessments, responses in member_assessment_responses.
 * Part of the Federated Enterprise model — every member can onboard their own clients.
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  ClipboardList, Plus, Trash2, GripVertical, Save, Loader2,
  Eye, Copy, Check, ChevronDown, ChevronUp, Settings, BarChart3,
  MessageSquare, ToggleLeft, Type, ListChecks
} from 'lucide-react';

interface Question {
  id: string;
  type: 'text' | 'textarea' | 'choice' | 'yes_no';
  label: string;
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

interface AssessmentRecord {
  id: string;
  title: string;
  description: string | null;
  questions: Question[];
  post_submit_message: string | null;
  post_submit_cta_text: string | null;
  post_submit_cta_url: string | null;
  is_active: boolean;
  total_responses: number;
  created_at: string;
}

interface AssessmentBuilderProps {
  userId: string;
  profileSlug: string | null;
  profileId: string | null;
}

const QUESTION_TYPES = [
  { type: 'text' as const, label: 'Short Text', icon: Type, desc: 'One-line answer' },
  { type: 'textarea' as const, label: 'Long Text', icon: MessageSquare, desc: 'Multi-line response' },
  { type: 'choice' as const, label: 'Multiple Choice', icon: ListChecks, desc: 'Pick from options' },
  { type: 'yes_no' as const, label: 'Yes / No', icon: ToggleLeft, desc: 'Simple toggle' },
];

function generateId() {
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function AssessmentBuilder({ userId, profileSlug, profileId }: AssessmentBuilderProps) {
  const [assessment, setAssessment] = useState<AssessmentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load existing assessment for this profile
  useEffect(() => {
    loadAssessment();
  }, [userId, profileId]);

  const loadAssessment = async () => {
    setLoading(true);
    const query = supabase
      .from('member_assessments')
      .select('*')
      .eq('owner_user_id', userId);

    if (profileId) {
      query.eq('profile_id', profileId);
    }

    const { data, error } = await query.order('created_at', { ascending: false }).limit(1).maybeSingle();

    if (data) {
      setAssessment({
        ...data,
      questions: (data.questions as unknown as Question[]) || [],
    } as AssessmentRecord);
    }
    setLoading(false);
  };

  const createAssessment = async () => {
    const defaultQuestions: Question[] = [
      { id: generateId(), type: 'text', label: 'What is your name?', required: true, placeholder: 'Full name' },
      { id: generateId(), type: 'text', label: 'What is your email?', required: true, placeholder: 'email@example.com' },
    ];

    const { data, error } = await supabase
      .from('member_assessments')
      .insert({
        owner_user_id: userId,
        profile_id: profileId,
        title: 'Client Assessment',
        description: 'Tell us about yourself so we can serve you better.',
        questions: defaultQuestions as any,
        post_submit_message: 'Thank you! We\'ll be in touch soon.',
      })
      .select()
      .single();

    if (error) {
      toast.error('Failed to create assessment');
      return;
    }

    setAssessment({
      ...data,
      questions: defaultQuestions,
    } as AssessmentRecord);
    toast.success('Assessment created! Add your questions below.');
  };

  const updateField = (field: keyof AssessmentRecord, value: any) => {
    if (!assessment) return;
    setAssessment({ ...assessment, [field]: value });
    setHasChanges(true);
  };

  const addQuestion = (type: Question['type']) => {
    if (!assessment) return;
    const newQ: Question = {
      id: generateId(),
      type,
      label: '',
      required: false,
      placeholder: '',
      ...(type === 'choice' ? { options: ['Option 1', 'Option 2'] } : {}),
    };
    setAssessment({
      ...assessment,
      questions: [...assessment.questions, newQ],
    });
    setExpandedQuestion(newQ.id);
    setHasChanges(true);
  };

  const updateQuestion = (qId: string, updates: Partial<Question>) => {
    if (!assessment) return;
    setAssessment({
      ...assessment,
      questions: assessment.questions.map(q => q.id === qId ? { ...q, ...updates } : q),
    });
    setHasChanges(true);
  };

  const removeQuestion = (qId: string) => {
    if (!assessment) return;
    setAssessment({
      ...assessment,
      questions: assessment.questions.filter(q => q.id !== qId),
    });
    setHasChanges(true);
  };

  const addOption = (qId: string) => {
    if (!assessment) return;
    const q = assessment.questions.find(q => q.id === qId);
    if (!q) return;
    updateQuestion(qId, { options: [...(q.options || []), `Option ${(q.options?.length || 0) + 1}`] });
  };

  const updateOption = (qId: string, idx: number, value: string) => {
    if (!assessment) return;
    const q = assessment.questions.find(q => q.id === qId);
    if (!q?.options) return;
    const newOpts = [...q.options];
    newOpts[idx] = value;
    updateQuestion(qId, { options: newOpts });
  };

  const removeOption = (qId: string, idx: number) => {
    if (!assessment) return;
    const q = assessment.questions.find(q => q.id === qId);
    if (!q?.options) return;
    updateQuestion(qId, { options: q.options.filter((_, i) => i !== idx) });
  };

  const saveAssessment = async () => {
    if (!assessment) return;
    setSaving(true);

    const { error } = await supabase
      .from('member_assessments')
      .update({
        title: assessment.title,
        description: assessment.description,
        questions: assessment.questions as any,
        post_submit_message: assessment.post_submit_message,
        post_submit_cta_text: assessment.post_submit_cta_text,
        post_submit_cta_url: assessment.post_submit_cta_url,
        is_active: assessment.is_active,
      })
      .eq('id', assessment.id);

    setSaving(false);
    if (error) {
      toast.error('Failed to save assessment');
      return;
    }
    toast.success('Assessment saved!');
    setHasChanges(false);
  };

  const shareUrl = profileSlug ? `${window.location.origin}/assess/${profileSlug}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success('Assessment link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // No assessment yet — show create prompt
  if (!assessment) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <ClipboardList className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Assessment Builder
          </span>
        </div>

        <div className="p-6 rounded-xl border border-dashed border-primary/30 bg-primary/5 text-center space-y-3">
          <ClipboardList className="w-8 h-8 text-primary mx-auto" />
          <h3 className="text-sm font-semibold text-foreground">Create Your Client Assessment</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Build a custom questionnaire for your clients. Responses are stored securely and accessible from your dashboard.
          </p>
          <Button size="sm" onClick={createAssessment} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Create Assessment
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <ClipboardList className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Assessment Builder
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
            {assessment.questions.length} questions
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {assessment.total_responses > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/20 text-accent-foreground flex items-center gap-1">
              <BarChart3 className="w-3 h-3" /> {assessment.total_responses} responses
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(!showSettings)} className="h-7 w-7 p-0">
            <Settings className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-2">
        <Input
          value={assessment.title}
          onChange={e => updateField('title', e.target.value)}
          className="text-sm font-semibold bg-background/50"
          placeholder="Assessment title..."
        />
        <Textarea
          value={assessment.description || ''}
          onChange={e => updateField('description', e.target.value)}
          className="text-xs bg-background/50 min-h-[50px]"
          placeholder="Brief description for your clients..."
        />
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="p-3 rounded-xl bg-muted/30 border border-border/20 space-y-3">
          <h4 className="text-xs font-semibold text-foreground">After Submission</h4>
          <div>
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">
              Thank You Message
            </label>
            <Textarea
              value={assessment.post_submit_message || ''}
              onChange={e => updateField('post_submit_message', e.target.value)}
              className="text-xs bg-background/50 min-h-[50px]"
              placeholder="Thank you for completing this assessment!"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">
                CTA Button Text
              </label>
              <Input
                value={assessment.post_submit_cta_text || ''}
                onChange={e => updateField('post_submit_cta_text', e.target.value)}
                className="text-xs bg-background/50"
                placeholder="Book a Call"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">
                CTA Link
              </label>
              <Input
                value={assessment.post_submit_cta_url || ''}
                onChange={e => updateField('post_submit_cta_url', e.target.value)}
                className="text-xs bg-background/50"
                placeholder="https://calendly.com/..."
              />
            </div>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-2">
        {assessment.questions.map((q, idx) => {
          const isExpanded = expandedQuestion === q.id;
          const typeInfo = QUESTION_TYPES.find(t => t.type === q.type);
          const TypeIcon = typeInfo?.icon || Type;

          return (
            <div key={q.id} className="rounded-xl border border-border/30 overflow-hidden">
              <button
                onClick={() => setExpandedQuestion(isExpanded ? null : q.id)}
                className="w-full flex items-center gap-2 p-3 hover:bg-muted/20 transition-colors"
              >
                <GripVertical className="w-3 h-3 text-muted-foreground/50" />
                <span className="text-[10px] font-bold text-muted-foreground w-5">{idx + 1}</span>
                <TypeIcon className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-medium text-foreground flex-1 text-left truncate">
                  {q.label || 'Untitled question'}
                </span>
                {q.required && <span className="text-[9px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive">Required</span>}
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 space-y-3 border-t border-border/20 pt-3">
                  <div>
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Question</label>
                    <Input
                      value={q.label}
                      onChange={e => updateQuestion(q.id, { label: e.target.value })}
                      className="text-xs bg-background/50"
                      placeholder="What would you like to ask?"
                    />
                  </div>

                  {q.type === 'text' || q.type === 'textarea' ? (
                    <div>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Placeholder</label>
                      <Input
                        value={q.placeholder || ''}
                        onChange={e => updateQuestion(q.id, { placeholder: e.target.value })}
                        className="text-xs bg-background/50"
                        placeholder="Placeholder text..."
                      />
                    </div>
                  ) : null}

                  {q.type === 'choice' && (
                    <div>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Options</label>
                      <div className="space-y-1.5">
                        {(q.options || []).map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-1.5">
                            <Input
                              value={opt}
                              onChange={e => updateOption(q.id, optIdx, e.target.value)}
                              className="text-xs bg-background/50 flex-1"
                            />
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => removeOption(q.id, optIdx)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                        <Button variant="outline" size="sm" className="text-xs gap-1 h-7" onClick={() => addOption(q.id)}>
                          <Plus className="w-3 h-3" /> Add Option
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-border/10">
                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={q.required || false}
                        onChange={e => updateQuestion(q.id, { required: e.target.checked })}
                        className="rounded"
                      />
                      Required
                    </label>
                    <Button variant="ghost" size="sm" className="text-xs text-destructive gap-1 h-7" onClick={() => removeQuestion(q.id)}>
                      <Trash2 className="w-3 h-3" /> Remove
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Question Buttons */}
      <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Add Question</p>
        <div className="grid grid-cols-2 gap-2">
          {QUESTION_TYPES.map(qt => (
            <button
              key={qt.type}
              onClick={() => addQuestion(qt.type)}
              className="flex items-center gap-2 p-2 rounded-lg bg-card/50 border border-border/30 hover:border-primary/30 hover:bg-primary/5 transition-all text-left"
            >
              <qt.icon className="w-3.5 h-3.5 text-primary" />
              <div>
                <span className="text-xs font-medium text-foreground block">{qt.label}</span>
                <span className="text-[10px] text-muted-foreground">{qt.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Save Button */}
      {hasChanges && (
        <Button onClick={saveAssessment} disabled={saving} className="w-full gap-2 shadow-md" size="sm">
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          {saving ? 'Saving…' : 'Save Assessment'}
        </Button>
      )}

      {/* Share Link */}
      {profileSlug && (
        <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 space-y-2">
          <p className="text-xs font-semibold text-foreground">Shareable Assessment Link</p>
          <div className="flex items-center gap-2">
            <code className="text-[10px] bg-background/80 rounded px-2 py-1.5 flex-1 truncate border border-border/30">
              {shareUrl}
            </code>
            <Button variant="outline" size="sm" className="gap-1 text-xs h-7 shrink-0" onClick={copyLink}>
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Share this link with your clients. Also appears as a button on your profile page.
          </p>
        </div>
      )}
    </div>
  );
}
