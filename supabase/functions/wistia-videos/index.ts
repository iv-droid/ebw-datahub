import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Assessment concept triggers - keywords that map videos to sections
const CONCEPT_TRIGGERS = {
  journey_stage: {
    keywords: ['journey', 'stage', 'where you are', 'starting out', 'growing', 'scaling', 'pivoting', 'idea stage', 'early stage'],
    section: 'Journey & Stage'
  },
  readiness: {
    keywords: ['ready', 'readiness', 'taking action', 'next steps', 'urgent', 'exploring options'],
    section: 'Readiness to Act'
  },
  seven_step_system: {
    keywords: ['7-step', 'seven step', 'a bridge', 'abridge', 'bridge to success', 'system'],
    section: '7-Step System'
  },
  deal_maker_mindset: {
    keywords: ['deal maker', 'dealmaker', 'mindset', 'negotiation', 'deals', 'business deals'],
    section: 'Deal Maker Mindset'
  },
  who_is_your_one: {
    keywords: ['who is your one', 'your one', 'ideal customer', 'target market', 'avatar', 'customer profile'],
    section: 'Who is Your ONE'
  },
  thirty_ninety_one_ten: {
    keywords: ['30/90/110', '30 90 110', 'thirty ninety', 'revenue goals', 'financial goals', 'milestone'],
    section: '30/90/110 Goals'
  },
  funding_capital: {
    keywords: ['funding', 'capital', 'investor', 'investment', 'raise money', 'financing', 'grants', 'vc', 'angel'],
    section: 'Funding & Capital'
  },
  leadership: {
    keywords: ['leadership', 'leader', 'management', 'team building', 'executive presence', 'leading'],
    section: 'Leadership'
  },
  operations: {
    keywords: ['operations', 'systems', 'processes', 'efficiency', 'scaling operations', 'automation'],
    section: 'Operations'
  },
  network_community: {
    keywords: ['network', 'community', 'connections', 'networking', 'relationships', 'collaboration'],
    section: 'Network & Community'
  },
  pitch_confidence: {
    keywords: ['pitch', 'pitching', 'confidence', 'presentation', 'elevator pitch', 'public speaking'],
    section: 'Pitch & Confidence'
  },
  assessment_overview: {
    keywords: ['assessment', 'understanding your assessment', 'badge', 'results', 'evaluation'],
    section: 'Assessment Overview'
  },
  prior_experience: {
    keywords: ['prior experience', 'background', 'serial entrepreneur', 'executive', 'first time', 'corporate'],
    section: 'Prior Experience'
  },
  business_goals: {
    keywords: ['goals', 'vision', 'dream', 'ambition', 'where you want to go', 'exit', 'legacy', 'scale'],
    section: 'Business Goals'
  },
  challenges_roadblocks: {
    keywords: ['challenge', 'roadblock', 'obstacle', 'barrier', 'problem', 'struggle', 'difficulty'],
    section: 'Challenges & Roadblocks'
  },
  superpowers: {
    keywords: ['superpower', 'strength', 'talent', 'gift', 'what you\'re good at', 'praised for'],
    section: 'Superpowers & Strengths'
  },
  skills_development: {
    keywords: ['skill', 'develop', 'learn', 'growth', 'improvement', 'training', 'education'],
    section: 'Skills Development'
  }
};

async function fetchWistiaVideos(apiKey: string, folderId?: string): Promise<any[]> {
  const baseUrl = 'https://api.wistia.com/v1';
  
  // Fetch all projects (folders) first if no specific folder
  if (!folderId) {
    const projectsRes = await fetch(`${baseUrl}/projects.json`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    
    if (!projectsRes.ok) {
      throw new Error(`Failed to fetch projects: ${projectsRes.status}`);
    }
    
    const projects = await projectsRes.json();
    console.log('Found projects:', projects.map((p: any) => ({ id: p.hashedId, name: p.name })));
    
    // Get videos from all projects
    const allVideos: any[] = [];
    for (const project of projects) {
      const videosRes = await fetch(`${baseUrl}/projects/${project.hashedId}.json`, {
        headers: { Authorization: `Bearer ${apiKey}` }
      });
      
      if (videosRes.ok) {
        const projectData = await videosRes.json();
        if (projectData.medias) {
          allVideos.push(...projectData.medias.map((m: any) => ({
            ...m,
            projectName: project.name,
            projectId: project.hashedId
          })));
        }
      }
    }
    return allVideos;
  }
  
  // Fetch specific folder
  const res = await fetch(`${baseUrl}/projects/${folderId}.json`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  
  if (!res.ok) {
    throw new Error(`Failed to fetch folder ${folderId}: ${res.status}`);
  }
  
  const data = await res.json();
  return data.medias || [];
}

async function fetchVideoTranscript(apiKey: string, videoId: string): Promise<string | null> {
  const res = await fetch(`https://api.wistia.com/v1/medias/${videoId}.json`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  
  if (!res.ok) {
    console.error(`Failed to fetch video ${videoId}: ${res.status}`);
    return null;
  }
  
  const video = await res.json();
  
  // Check for captions/transcript
  if (video.captions && video.captions.length > 0) {
    // Fetch the actual caption content
    for (const caption of video.captions) {
      if (caption.english_name === 'English' || caption.language === 'eng') {
        const captionRes = await fetch(caption.url);
        if (captionRes.ok) {
          const srtContent = await captionRes.text();
          // Parse SRT to plain text
          return parseSrtToText(srtContent);
        }
      }
    }
  }
  
  // Return description as fallback
  return video.description || video.name || null;
}

function parseSrtToText(srt: string): string {
  // Remove timestamps and numbers, keep just the text
  const lines = srt.split('\n');
  const textLines: string[] = [];
  
  for (const line of lines) {
    // Skip empty lines, numbers, and timestamps
    if (!line.trim()) continue;
    if (/^\d+$/.test(line.trim())) continue;
    if (/^\d{2}:\d{2}:\d{2}/.test(line.trim())) continue;
    
    textLines.push(line.trim());
  }
  
  return textLines.join(' ');
}

function matchVideoToConcepts(video: any, transcript: string | null): string[] {
  const matchedConcepts: string[] = [];
  const searchText = `${video.name || ''} ${video.description || ''} ${transcript || ''}`.toLowerCase();
  
  for (const [concept, config] of Object.entries(CONCEPT_TRIGGERS)) {
    const hasMatch = config.keywords.some(keyword => 
      searchText.includes(keyword.toLowerCase())
    );
    
    if (hasMatch) {
      matchedConcepts.push(concept);
    }
  }
  
  return matchedConcepts;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const WISTIA_API_KEY = Deno.env.get('WISTIA_API_KEY');
    
    if (!WISTIA_API_KEY) {
      throw new Error('WISTIA_API_KEY is not configured');
    }

    const { action, folderId, videoId } = await req.json();
    console.log('Wistia request:', { action, folderId, videoId });

    if (action === 'list_videos') {
      // Fetch all videos
      const videos = await fetchWistiaVideos(WISTIA_API_KEY, folderId);
      console.log(`Found ${videos.length} videos`);
      
      // Map videos with basic info
      const videoList = videos.map((v: any) => ({
        id: v.hashed_id,
        name: v.name,
        description: v.description,
        duration: v.duration,
        thumbnail: v.thumbnail?.url,
        embedUrl: `https://fast.wistia.net/embed/iframe/${v.hashed_id}`,
        projectName: v.projectName,
        projectId: v.projectId
      }));
      
      return new Response(JSON.stringify({ videos: videoList }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    if (action === 'get_transcript') {
      if (!videoId) {
        throw new Error('videoId is required for get_transcript');
      }
      
      const transcript = await fetchVideoTranscript(WISTIA_API_KEY, videoId);
      
      return new Response(JSON.stringify({ 
        videoId, 
        transcript,
        hasTranscript: !!transcript 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    if (action === 'auto_map_videos') {
      // Fetch all videos and map them to concepts (fast mode - no transcript fetch)
      const videos = await fetchWistiaVideos(WISTIA_API_KEY, folderId);
      console.log(`Mapping ${videos.length} videos to assessment concepts`);
      
      const mappedVideos: any[] = [];
      
      for (const video of videos) {
        // Fast mapping using just title and description (no transcript fetch for speed)
        const concepts = matchVideoToConcepts(video, null);
        
        mappedVideos.push({
          id: video.hashed_id,
          name: video.name,
          description: video.description,
          duration: video.duration,
          thumbnail: video.thumbnail?.url,
          embedUrl: `https://fast.wistia.net/embed/iframe/${video.hashed_id}`,
          projectName: video.projectName,
          concepts,
          conceptSections: concepts.map(c => CONCEPT_TRIGGERS[c as keyof typeof CONCEPT_TRIGGERS]?.section).filter(Boolean)
        });
      }
      
      // Group by concept
      const bySection: Record<string, any[]> = {};
      for (const video of mappedVideos) {
        for (const section of video.conceptSections) {
          if (!bySection[section]) bySection[section] = [];
          bySection[section].push(video);
        }
      }
      
      return new Response(JSON.stringify({ 
        videos: mappedVideos,
        bySection,
        unmapped: mappedVideos.filter(v => v.concepts.length === 0)
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    if (action === 'deep_map_video') {
      // Map a single video with transcript (slower but more accurate)
      if (!videoId) {
        throw new Error('videoId is required for deep_map_video');
      }
      
      const videos = await fetchWistiaVideos(WISTIA_API_KEY, folderId);
      const video = videos.find((v: any) => v.hashed_id === videoId);
      
      if (!video) {
        throw new Error(`Video ${videoId} not found`);
      }
      
      const transcript = await fetchVideoTranscript(WISTIA_API_KEY, videoId);
      const concepts = matchVideoToConcepts(video, transcript);
      
      return new Response(JSON.stringify({
        id: video.hashed_id,
        name: video.name,
        description: video.description,
        transcript: transcript?.substring(0, 500) + (transcript && transcript.length > 500 ? '...' : ''),
        concepts,
        conceptSections: concepts.map(c => CONCEPT_TRIGGERS[c as keyof typeof CONCEPT_TRIGGERS]?.section).filter(Boolean)
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error(`Unknown action: ${action}`);

  } catch (error) {
    console.error('Wistia function error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
