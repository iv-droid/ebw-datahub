import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  subtitle: string | null;
  imageUrl: string | null;
}

// Define your team members here - map email to their role and subtitle
const TEAM_CONFIG: Record<string, { role: string; subtitle?: string }> = {
  'iv@ingridvanderveldt.com': { role: 'Founder & CEO: Chief Architect/ Developer', subtitle: '1st EIR of Dell Technologies' },
  'anna@annamccoy.com': { role: 'Lead AI Developer' },
  'emwsmith@gmail.com': { role: 'Lead Community Builder' },
  'lg@lgpictures.com': { role: 'Chief Storyteller', subtitle: 'Producer, CNBC\'s American Made' },
  'j.rosa@runtime-revolution.com': { role: 'Lead Backend Developer', subtitle: 'Leads Full Stack Development Team' },
  'tim.larson@cbh.com': { role: 'Partner - Accounting', subtitle: 'Cherry Bekaert' },
  'ateague@cbh.com': { role: 'Partner Lead - Accounting', subtitle: 'Cherry Bekaert' },
  'patp@patpearson.com': { role: 'Lead Mindset Strategist' },
  'phaedra@ebwworldwide.com': { role: 'Editor of SPARK' },
  'peggy@ebw2020.com': { role: 'Lead Photographer', subtitle: 'Former Dell' },
  'jimfitzpatrick@outlook.com': { role: 'CIO Advisor', subtitle: 'Former CIO Experian' },
  'rocky@ebwworldwide.com': { role: 'Team Assistant' },
};

export function useTeamMembers() {
  return useQuery({
    queryKey: ['team-members'],
    queryFn: async (): Promise<TeamMember[]> => {
      const teamEmails = Object.keys(TEAM_CONFIG);
      
      if (teamEmails.length === 0) {
        return [];
      }

      const { data, error } = await supabase
        .from('experts')
        .select('id, name, email, image_url, title, primary_role')
        .in('email', teamEmails);

      if (error) {
        console.error('Error fetching team members:', error);
        return [];
      }

      const members = (data || []).map((expert) => {
        const config = TEAM_CONFIG[expert.email || ''];
        return {
          id: expert.id,
          name: expert.name,
          role: config?.role || expert.title || expert.primary_role || 'Team Member',
          subtitle: config?.subtitle || null,
          imageUrl: expert.image_url,
        };
      });

      // Sort alphabetically by last name
      return members.sort((a, b) => {
        const lastNameA = a.name.split(' ').slice(-1)[0].toLowerCase();
        const lastNameB = b.name.split(' ').slice(-1)[0].toLowerCase();
        return lastNameA.localeCompare(lastNameB);
      });
    },
  });
}
