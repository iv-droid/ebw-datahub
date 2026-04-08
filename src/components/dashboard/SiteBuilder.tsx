/**
 * SiteBuilder — Self-service site content editor
 * Supports multiple profiles (personal + brand) per user.
 * Saves to network_profiles.generated_site_content
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Globe, Check, Loader2, ExternalLink,
  Layout, Type, Briefcase, Phone, Sparkles, ChevronDown, ChevronUp,
  Palette, Eye, Building2, ClipboardList
} from 'lucide-react';
import { AssessmentBuilder } from './AssessmentBuilder';

interface SiteContent {
  hero?: { headline?: string; subheadline?: string; cta_text?: string; cta_url?: string; image_url?: string };
  about?: { title?: string; body?: string; highlights?: string[] };
  offer?: { title?: string; description?: string; items?: Array<{ name: string; description?: string; price?: string }> };
  cta?: { headline?: string; body?: string; button_text?: string; button_url?: string };
  contact?: { headline?: string; body?: string; email?: string; calendar_url?: string };
}

interface ProfileRecord {
  id: string;
  display_name: string;
  profile_type: string;
  generated_site_content: SiteContent | null;
  site_template_type: string | null;
}

const TEMPLATES = [
  { id: 'professional', label: 'Professional', desc: 'Clean, corporate feel' },
  { id: 'consultant', label: 'Consultant', desc: 'Authority & expertise' },
  { id: 'creative', label: 'Creative', desc: 'Bold, artistic layout' },
  { id: 'product', label: 'Product', desc: 'Product-focused showcase' },
] as const;

interface SiteBuilderProps {
  userId: string;
  profileSlug: string | null;
}

type SectionKey = 'hero' | 'about' | 'offer' | 'cta' | 'contact';

const SECTION_CONFIG: Array<{ key: SectionKey; label: string; icon: React.ElementType; fields: Array<{ field: string; label: string; type: 'text' | 'textarea'; placeholder: string }> }> = [
  {
    key: 'hero', label: 'Hero Section', icon: Layout,
    fields: [
      { field: 'headline', label: 'Headline', type: 'text', placeholder: 'Your powerful headline…' },
      { field: 'subheadline', label: 'Subheadline', type: 'textarea', placeholder: 'Supporting text that explains your value…' },
      { field: 'cta_text', label: 'Button Text', type: 'text', placeholder: 'e.g. Book a Call' },
      { field: 'cta_url', label: 'Button Link', type: 'text', placeholder: 'https://calendly.com/…' },
    ],
  },
  {
    key: 'about', label: 'About Section', icon: Type,
    fields: [
      { field: 'title', label: 'Section Title', type: 'text', placeholder: 'About Me' },
      { field: 'body', label: 'About Text', type: 'textarea', placeholder: 'Share your story, mission, and what drives you…' },
    ],
  },
  {
    key: 'offer', label: 'Services / Offers', icon: Briefcase,
    fields: [
      { field: 'title', label: 'Section Title', type: 'text', placeholder: 'What I Offer' },
      { field: 'description', label: 'Description', type: 'textarea', placeholder: 'Overview of your services…' },
    ],
  },
  {
    key: 'cta', label: 'Call to Action', icon: Sparkles,
    fields: [
      { field: 'headline', label: 'CTA Headline', type: 'text', placeholder: 'Ready to get started?' },
      { field: 'body', label: 'CTA Body', type: 'textarea', placeholder: 'Encourage visitors to take the next step…' },
      { field: 'button_text', label: 'Button Text', type: 'text', placeholder: 'Get Started' },
      { field: 'button_url', label: 'Button Link', type: 'text', placeholder: 'https://…' },
    ],
  },
  {
    key: 'contact', label: 'Contact', icon: Phone,
    fields: [
      { field: 'headline', label: 'Contact Title', type: 'text', placeholder: 'Get in Touch' },
      { field: 'body', label: 'Contact Message', type: 'textarea', placeholder: 'How should people reach you?' },
      { field: 'email', label: 'Email', type: 'text', placeholder: 'you@example.com' },
      { field: 'calendar_url', label: 'Calendar Link', type: 'text', placeholder: 'https://calendly.com/…' },
    ],
  },
];

export function SiteBuilder({ userId, profileSlug }: SiteBuilderProps) {
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContent>({});
  const [templateType, setTemplateType] = useState('professional');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedSection, setExpandedSection] = useState<SectionKey | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState<'site' | 'assessment'>('site');

  // Load all profiles for this user
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('network_profiles')
        .select('id, display_name, profile_type, generated_site_content, site_template_type')
        .eq('user_id', userId)
        .order('profile_type', { ascending: true }); // personal first

      if (data && data.length > 0) {
        const mapped = data.map(d => ({
          ...d,
          profile_type: (d as any).profile_type || 'personal',
          generated_site_content: d.generated_site_content as SiteContent | null,
        }));
        setProfiles(mapped);
        // Default to first profile (personal) or the one matching profileSlug
        const match = mapped.find(p => p.display_name === profileSlug) || mapped[0];
        selectProfile(match);
      }
      setLoading(false);
    })();
  }, [userId]);

  const selectProfile = (profile: ProfileRecord) => {
    setActiveProfileId(profile.id);
    setSiteContent((profile.generated_site_content as SiteContent) || {});
    setTemplateType(profile.site_template_type || 'professional');
    setHasChanges(false);
    setExpandedSection(null);
  };

  const updateField = (section: SectionKey, field: string, value: string) => {
    setSiteContent(prev => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: value },
    }));
    setHasChanges(true);
  };

  const saveAll = async () => {
    if (!activeProfileId) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('network_profiles')
        .update({
          generated_site_content: siteContent as any,
          site_template_type: templateType,
          site_generated_at: new Date().toISOString(),
          site_generated_by: 'self_service',
        })
        .eq('id', activeProfileId);
      if (error) throw error;
      toast.success('Site content saved! View your live page to see changes.');
      setHasChanges(false);
      // Update local state
      setProfiles(prev => prev.map(p =>
        p.id === activeProfileId
          ? { ...p, generated_site_content: siteContent, site_template_type: templateType }
          : p
      ));
    } catch (err) {
      toast.error('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const activeProfile = profiles.find(p => p.id === activeProfileId);
  const activeSlug = activeProfile?.display_name;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const completedSections = SECTION_CONFIG.filter(s => {
    const section = siteContent[s.key];
    if (!section) return false;
    return Object.values(section).some(v => v && (typeof v === 'string' ? v.trim() : true));
  }).length;

  return (
    <div className="space-y-4">
      {/* Header with status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Globe className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Site Builder
          </span>
        </div>
        {activeSlug && (
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" asChild>
            <Link to={`/u/${activeSlug}`}>
              <Eye className="w-3.5 h-3.5" /> Preview
            </Link>
          </Button>
        )}
      </div>

      {/* Tab Switcher: Site vs Assessment */}
      <div className="flex gap-1 p-1 rounded-lg bg-muted/40">
        <button
          onClick={() => setActiveTab('site')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            activeTab === 'site'
              ? 'bg-background shadow-sm text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Globe className="w-3.5 h-3.5" /> Site Content
        </button>
        <button
          onClick={() => setActiveTab('assessment')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            activeTab === 'assessment'
              ? 'bg-background shadow-sm text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" /> Assessment
        </button>
      </div>

      {/* Assessment Tab */}
      {activeTab === 'assessment' && (
        <AssessmentBuilder
          userId={userId}
          profileSlug={activeSlug || null}
          profileId={activeProfileId}
        />
      )}

      {/* Site Content Tab */}
      {activeTab === 'site' && (
      <>

      {/* Profile Switcher (only if multiple profiles) */}
      {profiles.length > 1 && (
        <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-foreground">Editing Profile</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {profiles.map(p => (
              <button
                key={p.id}
                onClick={() => selectProfile(p)}
                className={`p-2.5 rounded-lg text-left transition-all text-xs ${
                  activeProfileId === p.id
                    ? 'bg-primary/10 border border-primary/30 text-primary'
                    : 'bg-card/50 border border-border/30 text-muted-foreground hover:border-primary/20'
                }`}
              >
                <span className="font-semibold block truncate">{p.display_name}</span>
                <span className="text-[10px] opacity-80 capitalize">{p.profile_type === 'brand' ? '🏢 Brand Page' : '👤 Personal'}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Template Picker */}
      <div className="p-3 rounded-xl bg-muted/30 border border-border/20">
        <div className="flex items-center gap-2 mb-2">
          <Palette className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-medium text-foreground">Template Style</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => { setTemplateType(t.id); setHasChanges(true); }}
              className={`p-2.5 rounded-lg text-left transition-all text-xs ${
                templateType === t.id
                  ? 'bg-primary/10 border border-primary/30 text-primary'
                  : 'bg-card/50 border border-border/30 text-muted-foreground hover:border-primary/20'
              }`}
            >
              <span className="font-semibold block">{t.label}</span>
              <span className="text-[10px] opacity-80">{t.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section Editors */}
      <div className="space-y-2">
        {SECTION_CONFIG.map(section => {
          const isExpanded = expandedSection === section.key;
          const sectionData = siteContent[section.key] || {};
          const hasContent = Object.values(sectionData).some(v => v && (typeof v === 'string' ? v.trim() : true));

          return (
            <div key={section.key} className="rounded-xl border border-border/30 overflow-hidden">
              <button
                onClick={() => setExpandedSection(isExpanded ? null : section.key)}
                className="w-full flex items-center gap-3 p-3 hover:bg-muted/20 transition-colors"
              >
                <div className={`p-1.5 rounded-lg ${hasContent ? 'bg-primary/10' : 'bg-muted/40'}`}>
                  <section.icon className={`w-3.5 h-3.5 ${hasContent ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <span className="text-xs font-medium text-foreground flex-1 text-left">{section.label}</span>
                {hasContent && <Check className="w-3.5 h-3.5 text-primary" />}
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 space-y-3 border-t border-border/20 pt-3">
                  {section.fields.map(f => (
                    <div key={f.field}>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">
                        {f.label}
                      </label>
                      {f.type === 'textarea' ? (
                        <Textarea
                          value={(sectionData as any)?.[f.field] || ''}
                          onChange={e => updateField(section.key, f.field, e.target.value)}
                          placeholder={f.placeholder}
                          className="text-xs min-h-[80px] bg-background/50"
                        />
                      ) : (
                        <Input
                          value={(sectionData as any)?.[f.field] || ''}
                          onChange={e => updateField(section.key, f.field, e.target.value)}
                          placeholder={f.placeholder}
                          className="text-xs bg-background/50"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Save Button */}
      {hasChanges && (
        <Button
          onClick={saveAll}
          disabled={saving}
          className="w-full gap-2 shadow-md"
          size="sm"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
          {saving ? 'Saving…' : 'Save & Publish Changes'}
        </Button>
      )}

      {/* Live URL */}
      {activeSlug && (
        <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
          <p className="text-sm font-medium text-foreground">ebw.one/u/{activeSlug}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {activeProfile?.profile_type === 'brand'
              ? 'Brand site — edits here sync to your standalone domain'
              : 'Your live site — edit here, changes show instantly'}
          </p>
          <div className="flex gap-2 mt-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" asChild>
              <Link to={`/u/${activeSlug}`}>
                <ExternalLink className="w-3.5 h-3.5" /> View Live Site
              </Link>
            </Button>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}
