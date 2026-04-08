import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper function to get or create "Tester Videos" project
async function getOrCreateTesterProject(apiKey: string): Promise<string> {
  const listRes = await fetch('https://api.wistia.com/v1/projects.json', {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  
  if (listRes.ok) {
    const projects = await listRes.json();
    const testerProject = projects.find((p: { name: string; hashedId: string }) => p.name === 'Tester Videos');
    if (testerProject) {
      console.log('Found existing Tester Videos project:', testerProject.hashedId);
      return testerProject.hashedId;
    }
  }
  
  const createRes = await fetch('https://api.wistia.com/v1/projects.json', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name: 'Tester Videos' }),
  });
  
  if (createRes.ok) {
    const newProject = await createRes.json();
    console.log('Created new Tester Videos project:', newProject.hashedId);
    return newProject.hashedId;
  }
  
  console.error('Failed to create Tester Videos project');
  return '';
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

    const { action, testerName, testerId, projectId, fileName } = await req.json();
    console.log('Wistia request:', { action, testerName, testerId, fileName });

    // NEW: Get direct upload credentials for browser-side upload
    if (action === 'get_direct_upload') {
      const testerProjectId = projectId || await getOrCreateTesterProject(WISTIA_API_KEY);
      const videoName = `Tester Feedback - ${testerName || 'Unknown'} - ${new Date().toISOString().split('T')[0]}`;
      
      console.log('Providing direct upload credentials for:', videoName);
      
      return new Response(JSON.stringify({
        success: true,
        uploadUrl: 'https://upload.wistia.com',
        accessToken: WISTIA_API_KEY,
        projectId: testerProjectId,
        videoName,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check video status after upload
    if (action === 'check_video') {
      const { videoId } = await req.json();
      
      const videoRes = await fetch(`https://api.wistia.com/v1/medias/${videoId}.json`, {
        headers: { Authorization: `Bearer ${WISTIA_API_KEY}` }
      });
      
      if (!videoRes.ok) {
        throw new Error(`Failed to check video: ${videoRes.status}`);
      }
      
      const video = await videoRes.json();
      
      return new Response(JSON.stringify({
        success: true,
        videoId: video.hashed_id,
        videoName: video.name,
        embedUrl: `https://fast.wistia.net/embed/iframe/${video.hashed_id}`,
        status: video.status,
        thumbnail: video.thumbnail?.url,
        duration: video.duration,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'list_projects') {
      const projectsRes = await fetch('https://api.wistia.com/v1/projects.json', {
        headers: { Authorization: `Bearer ${WISTIA_API_KEY}` }
      });
      
      if (!projectsRes.ok) {
        throw new Error(`Failed to fetch projects: ${projectsRes.status}`);
      }
      
      const projects = await projectsRes.json();
      
      return new Response(JSON.stringify({
        success: true,
        projects: projects.map((p: { hashedId: string; name: string; mediaCount: number }) => ({
          id: p.hashedId,
          name: p.name,
          mediaCount: p.mediaCount,
        })),
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error(`Unknown action: ${action}`);

  } catch (error) {
    console.error('Wistia function error:', error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
