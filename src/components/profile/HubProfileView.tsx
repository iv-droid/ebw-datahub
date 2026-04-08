import { useState } from 'react';
import { useHubProfile, HubProfileUpdate } from '@/hooks/useHubProfile';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { getBadgeLabel } from '@/lib/badgeUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  User,
  Award,
  MapPin,
  Building2,
  Briefcase,
  Shield,
  Sparkles,
  Pencil,
  Globe,
  DollarSign,
  Video,
  Loader2,
  Save,
} from 'lucide-react';
import type { BeltColor } from '@/types/assessment';

type NetworkUserType = 'entrepreneur_first_time' | 'entrepreneur_serial' | 'entrepreneur_proven' | 'entrepreneur_executive' | 'investor' | 'government' | 'corporate_leader' | 'mentor_advisor' | 'service_provider';

// Map user types to entrepreneur types for badge display
const userTypeToEntrepreneur = (userType: NetworkUserType): 'First Time' | 'Serial' | 'Proven' | 'Executive Turned' => {
  switch (userType) {
    case 'entrepreneur_first_time': return 'First Time';
    case 'entrepreneur_serial': return 'Serial';
    case 'entrepreneur_proven': return 'Proven';
    case 'entrepreneur_executive': return 'Executive Turned';
    case 'investor': return 'Proven';
    case 'corporate_leader': return 'Executive Turned';
    default: return 'First Time';
  }
};

// Friendly labels for user types
const userTypeLabels: Record<NetworkUserType, string> = {
  entrepreneur_first_time: 'First-Time Entrepreneur',
  entrepreneur_serial: 'Serial Entrepreneur',
  entrepreneur_proven: 'Proven Entrepreneur',
  entrepreneur_executive: 'Executive-Turned Entrepreneur',
  investor: 'Investor / Capital Partner',
  government: 'Government Official',
  corporate_leader: 'Corporate Leader',
  mentor_advisor: 'Mentor / Advisor',
  service_provider: 'Service Provider',
};

// Belt color labels
const beltColorLabels: Record<BeltColor, string> = {
  white: 'White Belt',
  yellow: 'Yellow Belt',
  orange: 'Orange Belt',
  green: 'Green Belt',
  blue: 'Blue Belt',
  purple: 'Purple Belt',
  black: 'Black Belt',
};

// Belt colors for styling
const beltColorClasses: Record<BeltColor, string> = {
  white: 'bg-white text-gray-900 border border-gray-300',
  yellow: 'bg-yellow-400 text-yellow-900',
  orange: 'bg-orange-500 text-white',
  green: 'bg-green-500 text-white',
  blue: 'bg-blue-500 text-white',
  purple: 'bg-purple-600 text-white',
  black: 'bg-gray-900 text-white',
};

interface HubProfileViewProps {
  userId?: string;
  editable?: boolean;
  showMarketplace?: boolean;
}

/**
 * Component to display and edit a Hub profile.
 * Uses the useHubProfile hook to fetch consolidated data.
 * 
 * Props:
 * - userId: Optional user ID (defaults to current user)
 * - editable: Whether to show edit controls (default: true for own profile)
 * - showMarketplace: Whether to show marketplace fields like hourly_rate
 */
export function HubProfileView({ 
  userId, 
  editable = true,
  showMarketplace = true 
}: HubProfileViewProps) {
  const { profile, loading, error, updateProfile, uploadImage, refetch } = useHubProfile(userId);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Edit form state
  const [editForm, setEditForm] = useState<HubProfileUpdate>({});

  const openEditDialog = () => {
    if (profile) {
      setEditForm({
        display_name: profile.display_name || '',
        bio: profile.bio || '',
        business_name: profile.business_name || '',
        location: profile.location || '',
        country: profile.country || '',
        industry: profile.industry || [],
        expertise: profile.expertise || [],
        title: profile.title || '',
        company: profile.company || '',
        hourly_rate: profile.hourly_rate || undefined,
        website_url: profile.website_url || '',
        video_intro_url: profile.video_intro_url || '',
      });
    }
    setIsEditOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    const result = await updateProfile(editForm);
    setIsSaving(false);
    
    if (result.success) {
      toast.success('Profile updated successfully');
      setIsEditOpen(false);
    } else {
      toast.error(result.error || 'Failed to update profile');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setIsSaving(true);
      const result = await uploadImage(base64);
      setIsSaving(false);
      
      if (result.success) {
        toast.success('Image uploaded successfully');
      } else {
        toast.error(result.error || 'Failed to upload image');
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={refetch}>Try Again</Button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="glass-card p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
          <User className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-display font-semibold text-xl mb-2">No Profile Yet</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Complete an assessment to create your network profile and unlock your badge.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <div className="glass-card p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Badge/Image Display */}
          <div className="flex-shrink-0 text-center relative">
            {profile.image_url ? (
              <div className="relative">
                <img 
                  src={profile.image_url} 
                  alt={profile.display_name || 'Profile'} 
                  className="w-48 h-48 rounded-full object-cover border-4 border-primary/20"
                />
                {(profile.display_badge_level || profile.badge_level) && (profile.display_belt_color || profile.belt_color) && (
                  <div className="absolute -bottom-2 -right-2">
                    <BadgeDisplay
                      entrepreneurType={userTypeToEntrepreneur(profile.user_type)}
                      currentLevel={profile.display_belt_color || profile.belt_color}
                      pastHighestLevel={profile.prior_experience_level}
                      size="sm"
                    />
                  </div>
                )}
              </div>
            ) : (profile.display_badge_level || profile.badge_level) && (profile.display_belt_color || profile.belt_color) ? (
              <BadgeDisplay
                entrepreneurType={userTypeToEntrepreneur(profile.user_type)}
                currentLevel={profile.display_belt_color || profile.belt_color}
                pastHighestLevel={profile.prior_experience_level}
                size="xl"
              />
            ) : (
              <div className="w-48 h-48 rounded-full bg-muted flex items-center justify-center">
                <Award className="w-20 h-20 text-muted-foreground" />
              </div>
            )}
            
            {profile.is_verified && (
              <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                <Shield className="w-4 h-4" />
                Verified
              </div>
            )}

            {profile.is_ambassador && (
              <div className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/20 text-accent-foreground text-sm">
                <Sparkles className="w-4 h-4" />
                Ambassador
              </div>
            )}

            {editable && (
              <label className="mt-3 block">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageUpload}
                  disabled={isSaving}
                />
                <Button variant="outline" size="sm" className="cursor-pointer" asChild>
                  <span>
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Upload Photo'}
                  </span>
                </Button>
              </label>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
              <h2 className="font-display text-3xl font-bold">
                {profile.display_name || profile.full_name || 'Anonymous'}
              </h2>
              {editable && (
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={openEditDialog}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Edit Profile</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="display_name">Display Name</Label>
                          <Input
                            id="display_name"
                            value={editForm.display_name || ''}
                            onChange={(e) => setEditForm({ ...editForm, display_name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="title">Title</Label>
                          <Input
                            id="title"
                            placeholder="e.g., Founder & CEO"
                            value={editForm.title || ''}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                          id="bio"
                          rows={3}
                          placeholder="Tell others about yourself..."
                          value={editForm.bio || ''}
                          onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="business_name">Business Name</Label>
                          <Input
                            id="business_name"
                            value={editForm.business_name || ''}
                            onChange={(e) => setEditForm({ ...editForm, business_name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="company">Company</Label>
                          <Input
                            id="company"
                            value={editForm.company || ''}
                            onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="location">Location</Label>
                          <Input
                            id="location"
                            placeholder="City, State"
                            value={editForm.location || ''}
                            onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="country">Country</Label>
                          <Input
                            id="country"
                            value={editForm.country || ''}
                            onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="industry">Industry (comma-separated)</Label>
                        <Input
                          id="industry"
                          placeholder="Tech, Healthcare, Finance"
                          value={editForm.industry?.join(', ') || ''}
                          onChange={(e) => setEditForm({ 
                            ...editForm, 
                            industry: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="expertise">Expertise (comma-separated)</Label>
                        <Input
                          id="expertise"
                          placeholder="Fundraising, Marketing, Operations"
                          value={editForm.expertise?.join(', ') || ''}
                          onChange={(e) => setEditForm({ 
                            ...editForm, 
                            expertise: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          })}
                        />
                      </div>

                      {showMarketplace && (
                        <>
                          <div className="border-t pt-4">
                            <h4 className="font-semibold mb-3">Marketplace Settings</h4>
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                                <Input
                                  id="hourly_rate"
                                  type="number"
                                  placeholder="250"
                                  value={editForm.hourly_rate || ''}
                                  onChange={(e) => setEditForm({ 
                                    ...editForm, 
                                    hourly_rate: e.target.value ? Number(e.target.value) : undefined 
                                  })}
                                />
                              </div>
                              <div>
                                <Label htmlFor="website_url">Website URL</Label>
                                <Input
                                  id="website_url"
                                  type="url"
                                  placeholder="https://yoursite.com"
                                  value={editForm.website_url || ''}
                                  onChange={(e) => setEditForm({ ...editForm, website_url: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="mt-4">
                              <Label htmlFor="video_intro_url">Video Intro URL</Label>
                              <Input
                                id="video_intro_url"
                                type="url"
                                placeholder="https://wistia.com/your-video"
                                value={editForm.video_intro_url || ''}
                                onChange={(e) => setEditForm({ ...editForm, video_intro_url: e.target.value })}
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <div className="flex justify-end gap-3 pt-4">
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                          {isSaving ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <Save className="w-4 h-4 mr-2" />
                          )}
                          Save Changes
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {profile.title && (
              <p className="text-lg font-medium text-foreground/80 mb-1">{profile.title}</p>
            )}
            
            <p className="text-muted-foreground mb-4">
              {userTypeLabels[profile.user_type]}
            </p>

            {/* Badge & Belt */}
            <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-6">
              {profile.belt_color && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
                  <Sparkles className="w-4 h-4" />
                  <span className="font-semibold">
                    {getBadgeLabel(profile.belt_color, profile.prior_experience_level)}
                  </span>
                </div>
              )}
              
              {profile.belt_color && (
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${beltColorClasses[profile.belt_color]}`}>
                  <Award className="w-4 h-4" />
                  <span className="font-semibold">{beltColorLabels[profile.belt_color]}</span>
                </div>
              )}
            </div>

            {/* Bio */}
            {profile.bio && (
              <p className="text-muted-foreground mb-6">{profile.bio}</p>
            )}

            {/* Details */}
            <div className="grid gap-3 sm:grid-cols-2">
              {(profile.business_name || profile.company) && (
                <div className="flex items-center gap-2 text-sm">
                  <Building2 className="w-4 h-4 text-muted-foreground" />
                  <span>{profile.business_name || profile.company}</span>
                </div>
              )}
              
              {(profile.location || profile.country) && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{[profile.location, profile.country].filter(Boolean).join(', ')}</span>
                </div>
              )}
              
              {profile.industry && profile.industry.length > 0 && (
                <div className="flex items-center gap-2 text-sm sm:col-span-2">
                  <Briefcase className="w-4 h-4 text-muted-foreground" />
                  <span>{profile.industry.join(', ')}</span>
                </div>
              )}

              {profile.website_url && (
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Website
                  </a>
                </div>
              )}

              {showMarketplace && profile.hourly_rate && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span>${profile.hourly_rate}/hour</span>
                </div>
              )}

              {profile.video_intro_url && (
                <div className="flex items-center gap-2 text-sm">
                  <Video className="w-4 h-4 text-muted-foreground" />
                  <a href={profile.video_intro_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Watch Intro
                  </a>
                </div>
              )}
            </div>

            {/* Expertise Tags */}
            {profile.expertise && profile.expertise.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">Expertise</p>
                <div className="flex flex-wrap gap-2">
                  {profile.expertise.map((tag, i) => (
                    <span key={i} className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Score Card */}
      {profile.assessment_score !== null && (
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            Assessment Score
          </h3>
          <div className="flex items-center gap-4">
            <div className="text-5xl font-display font-bold gradient-text">
              {profile.assessment_score}
            </div>
            <div className="text-muted-foreground text-sm">
              points earned through your assessment
            </div>
          </div>
        </div>
      )}

      {/* Credentials */}
      {profile.credentials && (
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg mb-2">Credentials</h3>
          <p className="text-muted-foreground">{profile.credentials}</p>
        </div>
      )}
    </div>
  );
}
