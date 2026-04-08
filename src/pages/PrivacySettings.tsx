import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Shield, Globe, Users, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface PrivacySettings {
  // Network toggles
  show_name: boolean;
  show_email: boolean;
  show_phone: boolean;
  show_business_name: boolean;
  show_location: boolean;
  show_industry: boolean;
  show_badge: boolean;
  network_show_photo: boolean;
  network_show_bio: boolean;
  network_show_expertise: boolean;
  network_show_social_links: boolean;
  safety_mode: boolean;
  // Portal toggles
  portal_show_name: boolean;
  portal_show_business_name: boolean;
  portal_show_industry: boolean;
  portal_show_location: boolean;
  portal_show_badge: boolean;
  portal_show_bio: boolean;
  portal_show_expertise: boolean;
  portal_show_assessment_summary: boolean;
  portal_anonymous_contribution: boolean;
}

const defaultSettings: PrivacySettings = {
  show_name: true,
  show_email: false,
  show_phone: false,
  show_business_name: true,
  show_location: true,
  show_industry: true,
  show_badge: true,
  network_show_photo: true,
  network_show_bio: true,
  network_show_expertise: true,
  network_show_social_links: false,
  safety_mode: false,
  portal_show_name: false,
  portal_show_business_name: false,
  portal_show_industry: false,
  portal_show_location: false,
  portal_show_badge: false,
  portal_show_bio: false,
  portal_show_expertise: false,
  portal_show_assessment_summary: false,
  portal_anonymous_contribution: true,
};

interface ToggleItemProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

const ToggleItem = ({ label, description, checked, onCheckedChange, disabled }: ToggleItemProps) => (
  <div className="flex items-center justify-between py-3">
    <div className="flex-1 pr-4">
      <p className="font-medium text-gray-900">{label}</p>
      {description && <p className="text-sm text-gray-500">{description}</p>}
    </div>
    <Switch checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
  </div>
);

export default function PrivacySettings() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const [settings, setSettings] = useState<PrivacySettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('profile_privacy')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching privacy settings:', error);
          return;
        }

        if (data) {
          setSettings({
            show_name: data.show_name ?? true,
            show_email: data.show_email ?? false,
            show_phone: data.show_phone ?? false,
            show_business_name: data.show_business_name ?? true,
            show_location: data.show_location ?? true,
            show_industry: data.show_industry ?? true,
            show_badge: data.show_badge ?? true,
            network_show_photo: (data as any).network_show_photo ?? true,
            network_show_bio: (data as any).network_show_bio ?? true,
            network_show_expertise: (data as any).network_show_expertise ?? true,
            network_show_social_links: (data as any).network_show_social_links ?? false,
            safety_mode: data.safety_mode ?? false,
            portal_show_name: (data as any).portal_show_name ?? false,
            portal_show_business_name: (data as any).portal_show_business_name ?? false,
            portal_show_industry: (data as any).portal_show_industry ?? false,
            portal_show_location: (data as any).portal_show_location ?? false,
            portal_show_badge: (data as any).portal_show_badge ?? false,
            portal_show_bio: (data as any).portal_show_bio ?? false,
            portal_show_expertise: (data as any).portal_show_expertise ?? false,
            portal_show_assessment_summary: (data as any).portal_show_assessment_summary ?? false,
            portal_anonymous_contribution: (data as any).portal_anonymous_contribution ?? true,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  const updateSetting = async (key: keyof PrivacySettings, value: boolean) => {
    if (!user) return;

    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    setSaving(true);

    try {
      const { error } = await supabase
        .from('profile_privacy')
        .upsert({
          user_id: user.id,
          ...newSettings,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      if (error) throw error;
      toast.success('Settings saved');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
      // Revert on error
      setSettings(settings);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-[hsl(220,70%,50%)] to-[hsl(260,70%,55%)]">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Privacy & Sharing Settings</h1>
              <p className="text-gray-600">Control what you share and with whom</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Intro Card */}
        <Card className="mb-8 bg-gradient-to-r from-[hsl(220,70%,50%)] to-[hsl(260,70%,55%)] border-0 text-white">
          <CardContent className="p-6">
            <p className="text-lg leading-relaxed">
              We invite our Members, especially women— to join us in helping inspire, educate & collaborate with the world by sharing how we build, lead, and do business. That said, your safety always comes first (Please see our Security and Privacy Policies below and{' '}
              <a href="https://www.ebwnetworks.com" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">
                www.ebwnetworks.com
              </a>{' '}
              for more information).
            </p>
            <p className="mt-4 text-white/90">
              You remain fully in control of your personal data, choosing what to share, what to keep private, and what to keep anonymous within The ONE Network. With advanced privacy and security settings across our global educational search portals—including openfundhers.ai and openfoundhers.ai—you can build, connect, and grow with confidence as we unlock new economic opportunity for women worldwide.
            </p>
          </CardContent>
        </Card>

        {saving && (
          <div className="fixed top-4 right-4 bg-white shadow-lg rounded-lg px-4 py-2 flex items-center gap-2 z-50">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Saving...</span>
          </div>
        )}

        {/* Section 1: The ONE Network */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[hsl(173,80%,45%)]/10">
                <Users className="w-5 h-5 text-[hsl(173,80%,45%)]" />
              </div>
              <div>
                <CardTitle>Sharing across The ONE Network</CardTitle>
                <CardDescription>
                  Control what other authenticated members can see about you
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <ToggleItem
              label="Display Name"
              description="Show your full name to network members"
              checked={settings.show_name}
              onCheckedChange={(v) => updateSetting('show_name', v)}
            />
            <Separator />
            <ToggleItem
              label="Profile Photo"
              description="Show your profile picture"
              checked={settings.network_show_photo}
              onCheckedChange={(v) => updateSetting('network_show_photo', v)}
            />
            <Separator />
            <ToggleItem
              label="Business Name"
              description="Display your company or business name"
              checked={settings.show_business_name}
              onCheckedChange={(v) => updateSetting('show_business_name', v)}
            />
            <Separator />
            <ToggleItem
              label="Industry"
              description="Show your industry or sector"
              checked={settings.show_industry}
              onCheckedChange={(v) => updateSetting('show_industry', v)}
            />
            <Separator />
            <ToggleItem
              label="Location"
              description="Display your city or region"
              checked={settings.show_location}
              onCheckedChange={(v) => updateSetting('show_location', v)}
            />
            <Separator />
            <ToggleItem
              label="Bio"
              description="Show your personal bio or description"
              checked={settings.network_show_bio}
              onCheckedChange={(v) => updateSetting('network_show_bio', v)}
            />
            <Separator />
            <ToggleItem
              label="Expertise & Skills"
              description="Display your areas of expertise"
              checked={settings.network_show_expertise}
              onCheckedChange={(v) => updateSetting('network_show_expertise', v)}
            />
            <Separator />
            <ToggleItem
              label="Badge & Certification"
              description="Show your EBW badge and certification level"
              checked={settings.show_badge}
              onCheckedChange={(v) => updateSetting('show_badge', v)}
            />
            <Separator />
            <ToggleItem
              label="Social Links"
              description="Display links to your social profiles"
              checked={settings.network_show_social_links}
              onCheckedChange={(v) => updateSetting('network_show_social_links', v)}
            />
            <Separator />
            <ToggleItem
              label="Email Address"
              description="Allow members to see your email"
              checked={settings.show_email}
              onCheckedChange={(v) => updateSetting('show_email', v)}
            />
            <Separator />
            <ToggleItem
              label="Phone Number"
              description="Allow members to see your phone number"
              checked={settings.show_phone}
              onCheckedChange={(v) => updateSetting('show_phone', v)}
            />
            <Separator />
            <ToggleItem
              label="Safety Mode"
              description="Enable extra privacy protections and limit visibility"
              checked={settings.safety_mode}
              onCheckedChange={(v) => updateSetting('safety_mode', v)}
            />
          </CardContent>
        </Card>

        {/* Section 2: Educational Portals */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[hsl(24,95%,53%)]/10">
                <Globe className="w-5 h-5 text-[hsl(24,95%,53%)]" />
              </div>
              <div>
                <CardTitle>Sharing in openfundhers.ai and openfoundhers.ai</CardTitle>
                <CardDescription>
                  Control what appears in our public educational search portals
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <ToggleItem
              label="Display Name"
              description="Show your name in public portal results"
              checked={settings.portal_show_name}
              onCheckedChange={(v) => updateSetting('portal_show_name', v)}
            />
            <Separator />
            <ToggleItem
              label="Business Name"
              description="Display your company in portal searches"
              checked={settings.portal_show_business_name}
              onCheckedChange={(v) => updateSetting('portal_show_business_name', v)}
            />
            <Separator />
            <ToggleItem
              label="Industry"
              description="Show your industry for discovery"
              checked={settings.portal_show_industry}
              onCheckedChange={(v) => updateSetting('portal_show_industry', v)}
            />
            <Separator />
            <ToggleItem
              label="Location"
              description="Display your region in portal results"
              checked={settings.portal_show_location}
              onCheckedChange={(v) => updateSetting('portal_show_location', v)}
            />
            <Separator />
            <ToggleItem
              label="Bio"
              description="Show your bio in portal profiles"
              checked={settings.portal_show_bio}
              onCheckedChange={(v) => updateSetting('portal_show_bio', v)}
            />
            <Separator />
            <ToggleItem
              label="Expertise & Skills"
              description="Display your expertise publicly"
              checked={settings.portal_show_expertise}
              onCheckedChange={(v) => updateSetting('portal_show_expertise', v)}
            />
            <Separator />
            <ToggleItem
              label="Badge & Certification"
              description="Show your badge in portal results"
              checked={settings.portal_show_badge}
              onCheckedChange={(v) => updateSetting('portal_show_badge', v)}
            />
            <Separator />
            <ToggleItem
              label="Assessment Summary"
              description="Share highlights from your assessment publicly"
              checked={settings.portal_show_assessment_summary}
              onCheckedChange={(v) => updateSetting('portal_show_assessment_summary', v)}
            />
            <Separator />
            <ToggleItem
              label="Contribute Anonymously"
              description="Your insights help others learn, but your identity stays private"
              checked={settings.portal_anonymous_contribution}
              onCheckedChange={(v) => updateSetting('portal_anonymous_contribution', v)}
            />
          </CardContent>
        </Card>

        {/* Links to policies */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Button variant="outline" onClick={() => navigate('/privacy')}>
            Privacy Policy
            <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="outline" onClick={() => navigate('/terms')}>
            Terms of Service
            <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="outline" asChild>
            <a href="https://www.ebwnetworks.com" target="_blank" rel="noopener noreferrer">
              EBW Networks
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
