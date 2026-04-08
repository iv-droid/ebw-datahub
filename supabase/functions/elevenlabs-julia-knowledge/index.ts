import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Structured ecosystem data for Julia to query
const ECOSYSTEM_DATA = {
  identity: {
    name: "THE ONE Network",
    tagline: "Inspired by women. Open to all.",
    mission: "Building the final frontier of the global economy",
    description: "The intelligence ecosystem and community where value creation is a natural magnet for wealth. From the woman accessing The ONE Network from an internet center in Uganda to the billionaire in Texas—we open doors based on value creation and merit."
  },

  problem_we_solve: {
    stats: {
      decision_makers: 13000,
      gdp_controlled: "$53 trillion",
      women_entrepreneurs: "175 million",
      ratio: "1 to 13,461"
    },
    core_problem: "The Real Access Problem is Data, Trust, and Fluency. For every 1 investor/decision-maker, there are 13,461 entrepreneurs seeking access.",
    our_solution: "Patent-pending ONE Signal & ONE Badge system that matches based on industry, experience level, readiness stage, and opportunity alignment—works BOTH ways."
  },

  user_paths: [
    {
      id: "creators",
      title: "Creators, Entrepreneurs & Innovators",
      url: "/creators",
      who: ["First-time founders", "Serial entrepreneurs", "Proven executives", "Intrapreneurs", "Visionaries"],
      what_they_want: "Build, grow, and scale with mentorship, community, and a new financial ecosystem",
      what_we_offer: [
        "Mentor IV - 24/7 AI business advisor",
        "ONE University - 7 colleges covering Vision, Fundamentals, Growth, Funding, Leadership, Network, Wealth",
        "45-page personalized assessment blueprint",
        "BANXX credits to earn as they build",
        "Global community and events"
      ]
    },
    {
      id: "investors",
      title: "Investors",
      url: "/investors",
      who: ["Angel investors", "VCs", "Family offices", "Impact investors"],
      what_they_want: "Access data-driven, women-led opportunities with proven upside and scalable impact",
      problem_we_solve_for_them: "For every 1 investor, there are 13,461 entrepreneurs seeking access. We solve the discovery problem.",
      what_we_offer: [
        "Patent-pending matching based on industry, stage, readiness",
        "Verified, assessed entrepreneurs (not cold outreach)",
        "The ONE Badge signals who's ready for what opportunity",
        "Direct connection to high-potential innovators"
      ]
    },
    {
      id: "fortune-2000",
      title: "Fortune 2000 Companies",
      url: "/fortune-2000",
      who: ["Corporate innovation", "Supplier diversity", "Strategic partnerships"],
      what_they_want: "Partner with high-performing women-led businesses to drive innovation",
      key_message: "We know you want to do business with us—and when we do, we ALL make more money and grow a better global economy.",
      what_we_offer: [
        "Access to vetted, stage-appropriate businesses",
        "Data on 175M+ women entrepreneurs",
        "The ONE Signal matching for supplier diversity and innovation partnerships"
      ]
    },
    {
      id: "governments",
      title: "Governments",
      url: "/governments",
      who: ["Economic development", "Policy makers", "Trade offices"],
      what_they_want: "Build economic resilience through inclusive policies and women-led enterprise development",
      what_we_offer: [
        "Data infrastructure for women's economic participation",
        "Assessment and readiness signals for grant/support targeting",
        "Community activation for regional economic development"
      ]
    },
    {
      id: "philanthropists",
      title: "Philanthropists & Donors",
      url: "/philanthropists",
      who: ["Foundations", "High-net-worth donors", "Impact funders"],
      what_they_want: "Maximize impact through scalable, sustainable women-led initiatives",
      key_message: "Your mission is access and opportunity for women and girls—we transform that mission into measurable systems change.",
      what_we_offer: [
        "Scalable pathways that are inclusive and durable",
        "Trackable impact through ONE Signal progression",
        "Direct line to women entrepreneurs ready for support"
      ]
    },
    {
      id: "community-builders",
      title: "Community Builders",
      url: "/community-builders",
      who: ["Accelerators", "Incubators", "Networks", "Chapter leaders"],
      what_they_want: "Strengthen communities through collaborative networks",
      what_we_offer: [
        "White-label assessment tools",
        "Community activation playbooks",
        "Ambassador and Chapter Leader programs",
        "BANXX credit earning for community contributions"
      ]
    },
    {
      id: "networks",
      title: "Strategic Networks",
      url: "/networks",
      who: ["Existing networks", "Associations", "Organizations"],
      what_they_want: "Expand reach through strategic partnerships",
      what_we_offer: [
        "Federated enterprise model (operate under EBW Promise umbrella)",
        "Cross-network opportunity sharing",
        "Data and intelligence layer"
      ]
    }
  ],

  pricing: {
    philosophy: "It's completely FREE to start! You only upgrade as you need more capacity. We accept BANXX credits—which means you can EARN as you build value. Those who create tremendous value may never pay a single cent! We designed it this way so money can no longer be the reason someone doesn't start building their dreams.",
    ppp_note: "Prices adjust automatically based on location (Purchasing Power Parity)!",
    tiers: [
      {
        name: "FREE",
        price: "$0",
        annual_price: "$0",
        features: ["Basic access", "Lite Assessment", "Community access", "START EARNING BANXX"],
        cta: "Start completely free"
      },
      {
        name: "GOLD",
        price: "$59/year",
        features: ["University Levels 1-3", "Enhanced community features", "Priority support"],
        cta: "Upgrade to Gold"
      },
      {
        name: "ROSE",
        price: "$197/year",
        features: ["University Levels 1-5", "Full 45-page Assessment Blueprint", "Advanced matching"],
        cta: "Upgrade to Rose"
      },
      {
        name: "BLACK",
        price: "$497/year",
        features: ["Full University (Levels 1-7)", "VIP benefits", "1:1 coaching access", "Exclusive events"],
        cta: "Upgrade to Black"
      }
    ]
  },

  banxx: {
    what_is_it: "BANXX is our internal credit system that lets you earn value as you build. Credits can be used for upgrades, services, and more.",
    how_to_earn: [
      "Complete your assessment",
      "Invite others to join",
      "Engage in community",
      "Complete University modules",
      "Contribute content",
      "Mentor others"
    ],
    key_message: "Value creation is a natural magnet for wealth. Earn BANXX by contributing, and you may never need to pay cash!"
  },

  key_offerings: {
    mentor_iv: {
      name: "Mentor IV",
      description: "24/7 AI business advisor powered by the wisdom of Ingrid Vanderveldt and the 7 Steps framework",
      url: "/dashboard"
    },
    one_university: {
      name: "ONE University",
      description: "7 colleges covering everything from Vision to Wealth building",
      colleges: ["Vision", "Fundamentals", "Growth", "Funding", "Leadership", "Network", "Wealth"],
      url: "/one-university"
    },
    assessment: {
      name: "Full Assessment",
      description: "Personalized 45-page business strategy blueprint with scoring across 6 dimensions",
      dimensions: ["Vision", "Current State", "Business Development", "Coachability", "Funding Readiness", "Access Level"],
      url: "/assessment"
    },
    one_board: {
      name: "ONE Board",
      description: "Expert marketplace with vetted professionals. List your own services or find help.",
      url: "/one-board"
    },
    events: {
      name: "ENGAGE",
      description: "Global masterminds, summits, networking—LIVE and virtual events",
      url: "/events"
    }
  },

  belt_system: {
    description: "The ONE Badge shows your journey stage, signaling readiness for different opportunities",
    levels: [
      { color: "White", stage: "Just starting", description: "Beginning the journey" },
      { color: "Yellow", stage: "Learning foundations", description: "Building core skills" },
      { color: "Orange", stage: "Taking action", description: "Implementing and testing" },
      { color: "Green", stage: "Growing", description: "Gaining traction" },
      { color: "Blue", stage: "Scaling", description: "Expanding reach" },
      { color: "Purple", stage: "Leading", description: "Industry recognition" },
      { color: "Black", stage: "Mastery", description: "Expert level, mentoring others" }
    ]
  },

  faqs: [
    {
      question: "Is this only for women?",
      answer: "Inspired by women. Open to all. We welcome everyone—entrepreneurs, investors, corporate leaders, governments, and allies who believe in building a more inclusive economy."
    },
    {
      question: "What makes you different from other entrepreneur networks?",
      answer: "Three things: 1) Our patent-pending ONE Signal matches people based on actual readiness, not just who you know. 2) BANXX lets you earn your way—value creation attracts value. 3) We've combined AI (Mentor IV), data (ONE Signal), and human community in a way no one else has."
    },
    {
      question: "How much does it cost?",
      answer: "It's FREE to start! You can earn BANXX credits through the platform, potentially never paying cash. Paid tiers ($59-$497/year) unlock more University content and features, with PPP pricing that adjusts to your location."
    },
    {
      question: "What is BANXX?",
      answer: "BANXX is our credit system. Earn credits by engaging, inviting others, completing assessments, and contributing value. Use them for upgrades and services—or just to show your activity level!"
    },
    {
      question: "What is Mentor IV?",
      answer: "Mentor IV is your 24/7 AI business advisor inside the platform. It's trained on the 7 Steps framework and knows your assessment data, so it gives personalized guidance anytime."
    },
    {
      question: "How do investors find entrepreneurs here?",
      answer: "Our ONE Signal matching system shows investors verified entrepreneurs who match their industry focus, preferred stage, and readiness level. No more cold outreach—just qualified connections."
    },
    {
      question: "I'm a corporate leader. How can we partner?",
      answer: "We help Fortune 2000 companies find vetted, stage-appropriate women-led businesses for supplier diversity and innovation partnerships. Visit /fortune-2000 or let me connect you."
    }
  ],

  key_pages: {
    start: "/get-started",
    solutions: "/solutions",
    pricing: "/pricing",
    banxx: "/banxx",
    events: "/events",
    one_board: "/one-board",
    assessment: "/assessment",
    gallery: "/gallery",
    about: "/about-us",
    promise: "/promise",
    creators: "/creators",
    investors: "/investors",
    fortune_2000: "/fortune-2000",
    governments: "/governments",
    philanthropists: "/philanthropists",
    community_builders: "/community-builders",
    networks: "/networks"
  },

  founder: {
    name: "Ingrid Vanderveldt",
    title: "Founder & CEO",
    credentials: "Former Dell Entrepreneur in Residence, CNBC Contributor",
    vision: "No more can money or anything else be the reason people don't start building their dreams."
  }
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    let query = url.searchParams.get('query') || url.searchParams.get('topic');
    
    // Also check body for POST requests
    if (req.method === 'POST') {
      try {
        const body = await req.json();
        query = body.query || body.topic || body.question || query;
      } catch {
        // No body or invalid JSON, continue with query params
      }
    }

    console.log(`Julia knowledge query: ${query}`);

    // If no specific query, return full ecosystem data
    if (!query) {
      return new Response(JSON.stringify({
        success: true,
        data: ECOSYSTEM_DATA,
        message: "Full ecosystem data returned. Use 'query' parameter to filter."
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Handle specific queries
    const queryLower = query.toLowerCase();
    let response: Record<string, unknown> = {};

    if (queryLower.includes('pricing') || queryLower.includes('cost') || queryLower.includes('price')) {
      response = {
        topic: 'pricing',
        data: ECOSYSTEM_DATA.pricing,
        summary: ECOSYSTEM_DATA.pricing.philosophy
      };
    } else if (queryLower.includes('investor')) {
      response = {
        topic: 'investors',
        data: ECOSYSTEM_DATA.user_paths.find(p => p.id === 'investors'),
        problem_we_solve: ECOSYSTEM_DATA.problem_we_solve
      };
    } else if (queryLower.includes('entrepreneur') || queryLower.includes('creator') || queryLower.includes('founder')) {
      response = {
        topic: 'creators',
        data: ECOSYSTEM_DATA.user_paths.find(p => p.id === 'creators'),
        offerings: ECOSYSTEM_DATA.key_offerings
      };
    } else if (queryLower.includes('corporate') || queryLower.includes('fortune') || queryLower.includes('enterprise')) {
      response = {
        topic: 'fortune-2000',
        data: ECOSYSTEM_DATA.user_paths.find(p => p.id === 'fortune-2000')
      };
    } else if (queryLower.includes('government')) {
      response = {
        topic: 'governments',
        data: ECOSYSTEM_DATA.user_paths.find(p => p.id === 'governments')
      };
    } else if (queryLower.includes('philanthrop') || queryLower.includes('donor') || queryLower.includes('foundation')) {
      response = {
        topic: 'philanthropists',
        data: ECOSYSTEM_DATA.user_paths.find(p => p.id === 'philanthropists')
      };
    } else if (queryLower.includes('banxx') || queryLower.includes('credit') || queryLower.includes('earn')) {
      response = {
        topic: 'banxx',
        data: ECOSYSTEM_DATA.banxx
      };
    } else if (queryLower.includes('mentor') || queryLower.includes('ai advisor')) {
      response = {
        topic: 'mentor_iv',
        data: ECOSYSTEM_DATA.key_offerings.mentor_iv
      };
    } else if (queryLower.includes('university') || queryLower.includes('learning') || queryLower.includes('education')) {
      response = {
        topic: 'one_university',
        data: ECOSYSTEM_DATA.key_offerings.one_university
      };
    } else if (queryLower.includes('assessment') || queryLower.includes('blueprint')) {
      response = {
        topic: 'assessment',
        data: ECOSYSTEM_DATA.key_offerings.assessment
      };
    } else if (queryLower.includes('women') || queryLower.includes('who is this for')) {
      response = {
        topic: 'identity',
        data: ECOSYSTEM_DATA.identity,
        faq: ECOSYSTEM_DATA.faqs.find(f => f.question.includes('only for women'))
      };
    } else if (queryLower.includes('different') || queryLower.includes('unique') || queryLower.includes('why')) {
      response = {
        topic: 'differentiation',
        data: {
          problem: ECOSYSTEM_DATA.problem_we_solve,
          faq: ECOSYSTEM_DATA.faqs.find(f => f.question.includes('different'))
        }
      };
    } else if (queryLower.includes('belt') || queryLower.includes('badge') || queryLower.includes('signal')) {
      response = {
        topic: 'belt_system',
        data: ECOSYSTEM_DATA.belt_system
      };
    } else if (queryLower.includes('event')) {
      response = {
        topic: 'events',
        data: ECOSYSTEM_DATA.key_offerings.events
      };
    } else if (queryLower.includes('all paths') || queryLower.includes('user types') || queryLower.includes('who can join')) {
      response = {
        topic: 'all_user_paths',
        data: ECOSYSTEM_DATA.user_paths
      };
    } else if (queryLower.includes('faq') || queryLower.includes('question')) {
      response = {
        topic: 'faqs',
        data: ECOSYSTEM_DATA.faqs
      };
    } else {
      // Return relevant subset based on keywords
      response = {
        topic: 'general',
        identity: ECOSYSTEM_DATA.identity,
        problem_we_solve: ECOSYSTEM_DATA.problem_we_solve,
        key_pages: ECOSYSTEM_DATA.key_pages,
        faqs: ECOSYSTEM_DATA.faqs
      };
    }

    return new Response(JSON.stringify({
      success: true,
      query,
      ...response
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in julia-knowledge:', errorMessage);
    return new Response(JSON.stringify({
      success: false,
      error: errorMessage
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
