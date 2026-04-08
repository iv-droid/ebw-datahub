/**
 * ProfileEditor — Inline editing of headline, bio, tagline
 * Reads/writes to network_profiles
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Pencil, Check, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface ProfileEditorProps {
  userId: string;
}

interface EditableField {
  key: string;
  label: string;
  type: 'text' | 'textarea';
  placeholder: string;
}

const FIELDS: EditableField[] = [
  { key: 'headline', label: 'Headline', type: 'text', placeholder: 'e.g. Serial Entrepreneur | Speaker | Investor' },
  { key: 'tagline', label: 'Tagline', type: 'text', placeholder: 'Your one-liner that captures what you do' },
  { key: 'bio', label: 'Bio', type: 'textarea', placeholder: 'Tell people about yourself, your mission, and what you offer…' },
  { key: 'business_name', label: 'Business Name', type: 'text', placeholder: 'Your company or brand name' },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Austin, TX' },
];

export function ProfileEditor({ userId }: ProfileEditorProps) {
  const [profile, setProfile] = useState<Record<string, string | null>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('network_profiles')
        .select('headline, tagline, bio, business_name, location')
        .eq('user_id', userId)
        .maybeSingle();
      if (data) setProfile(data as any);
      setLoading(false);
    })();
  }, [userId]);

  const startEdit = (key: string) => {
    setEditing(key);
    setDraft((profile[key] as string) || '');
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('network_profiles')
        .update({ [editing]: draft.trim() || null })
        .eq('user_id', userId);
      if (error) throw error;
      setProfile(prev => ({ ...prev, [editing]: draft.trim() || null }));
      toast.success('Updated!');
      setEditing(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-4 text-sm text-muted-foreground">Loading profile…</div>;
  }

  return (
    <div className="space-y-3">
      {FIELDS.map(field => (
        <div key={field.key} className="group">
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {field.label}
            </label>
            {editing !== field.key && (
              <button
                onClick={() => startEdit(field.key)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Pencil className="w-3 h-3 text-muted-foreground hover:text-primary" />
              </button>
            )}
          </div>
          
          {editing === field.key ? (
            <div className="space-y-2">
              {field.type === 'textarea' ? (
                <textarea
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder={field.placeholder}
                  rows={3}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  autoFocus
                />
              ) : (
                <Input
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder={field.placeholder}
                  autoFocus
                />
              )}
              <div className="flex gap-2">
                <Button size="sm" onClick={save} disabled={saving} className="gap-1">
                  {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                  <X className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-foreground min-h-[1.5rem] cursor-pointer hover:bg-muted/50 rounded px-2 py-1 -mx-2"
               onClick={() => startEdit(field.key)}>
              {(profile[field.key] as string) || <span className="text-muted-foreground italic">{field.placeholder}</span>}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
