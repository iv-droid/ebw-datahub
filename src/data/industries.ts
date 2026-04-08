// Brand colors with overlay opacity for category cards
const brandColors = {
  orange: "bg-[#E07B3C]/70",
  navy: "bg-[#1E3A5F]/70",
  teal: "bg-[#3D9A8B]/70",
  pink: "bg-[#D94F8C]/70",
  indigo: "bg-[#4B5B9E]/70",
  purple: "bg-[#7B3FA0]/70",
  green: "bg-[#2D8659]/70",
  slate: "bg-[#475569]/70",
  forest: "bg-[#1B4332]/70",
  crimson: "bg-[#9B2335]/70",
  amber: "bg-[#B45309]/70",
};

export interface Industry {
  id: string;
  name: string;
  color: string;
  icon: string;
  expertCount: number;
  featured?: boolean;
  // Database field name to match against expert.industry
  industryMatch: string[];
}

// Category definitions - SORTED ALPHABETICALLY (except featured hero)
// Images are fetched from database based on industryMatch
export const industries: Industry[] = [
  // Featured hero - Speakers
  { id: "speakers", name: "Speakers", color: brandColors.orange, icon: "", expertCount: 134, featured: true, industryMatch: ["Speakers", "speaker"] },
  
  // Alphabetically sorted categories - FIRST industryMatch value must exactly match experts.industry in database
  { id: "accounting", name: "Accounting", color: brandColors.teal, icon: "", expertCount: 35, industryMatch: ["Accounting"] },
  { id: "aerospace-defense", name: "Aerospace & Defense", color: brandColors.indigo, icon: "", expertCount: 23, industryMatch: ["Aerospace & Defense", "aerospace", "defense"] },
  { id: "agriculture", name: "Agriculture", color: brandColors.green, icon: "", expertCount: 15, industryMatch: ["Agriculture", "farming"] },
  { id: "ai", name: "AI", color: brandColors.navy, icon: "", expertCount: 47, industryMatch: ["AI", "artificial intelligence"] },
  { id: "blockchain", name: "Blockchain", color: brandColors.navy, icon: "", expertCount: 12, industryMatch: ["Blockchain", "crypto"] },
  { id: "bookkeeping", name: "Bookkeeping", color: brandColors.pink, icon: "", expertCount: 15, industryMatch: ["Bookkeeping", "bookeeping"] },
  { id: "cloud-services", name: "Cloud Services", color: brandColors.navy, icon: "", expertCount: 18, industryMatch: ["Cloud Services", "cloud"] },
  { id: "coaching", name: "Coaching", color: brandColors.forest, icon: "", expertCount: 25, industryMatch: ["Coaching", "coach"] },
  { id: "communications", name: "Communications", color: brandColors.amber, icon: "", expertCount: 34, industryMatch: ["Communications", "communication"] },
  { id: "community-builders", name: "Community Builders", color: brandColors.green, icon: "", expertCount: 15, industryMatch: ["Community Builder", "community building", "community builders"] },
  { id: "cpg", name: "CPG", color: brandColors.orange, icon: "", expertCount: 18, industryMatch: ["CPG", "consumer packaged goods"] },
  { id: "cyber-security", name: "Cyber Security", color: brandColors.crimson, icon: "", expertCount: 22, industryMatch: ["Cyber Security", "cybersecurity"] },
  { id: "data-centers", name: "Data Centers", color: brandColors.slate, icon: "", expertCount: 10, industryMatch: ["Data Centers", "data center"] },
  { id: "design", name: "Design", color: brandColors.purple, icon: "", expertCount: 18, industryMatch: ["Design", "designer"] },
  { id: "education", name: "Education", color: brandColors.teal, icon: "", expertCount: 52, industryMatch: ["Education"] },
  { id: "energy", name: "Energy", color: brandColors.amber, icon: "", expertCount: 20, industryMatch: ["Energy"] },
  { id: "entertainment", name: "Entertainment", color: brandColors.pink, icon: "", expertCount: 41, industryMatch: ["Entertainment"] },
  { id: "fashion-apparel", name: "Fashion & Apparel Services", color: brandColors.pink, icon: "", expertCount: 17, industryMatch: ["Fashion & Apparel Services", "styling", "fashion"] },
  { id: "finance", name: "Finance", color: brandColors.indigo, icon: "", expertCount: 73, industryMatch: ["Finance"] },
  { id: "financial-planning", name: "Financial Planning", color: brandColors.teal, icon: "", expertCount: 19, industryMatch: ["Financial Planning", "financial planner"] },
  { id: "financial-services", name: "Financial Services", color: brandColors.navy, icon: "", expertCount: 45, industryMatch: ["Financial Services", "cfo"] },
  { id: "fundraising", name: "Fundraising & Philanthropy", color: brandColors.pink, icon: "", expertCount: 25, industryMatch: ["Fundraising", "philanthropy", "philanthropic"] },
  { id: "healthcare", name: "Health & Wellness", color: brandColors.green, icon: "", expertCount: 89, industryMatch: ["Health & Wellness", "healthcare", "wellness"] },
  { id: "home-design", name: "Home Design", color: brandColors.amber, icon: "", expertCount: 16, industryMatch: ["Home Design", "interior"] },
  { id: "hospitality", name: "Hospitality", color: brandColors.teal, icon: "", expertCount: 27, industryMatch: ["Hospitality"] },
  { id: "hr", name: "HR", color: brandColors.slate, icon: "", expertCount: 20, industryMatch: ["HR", "human resources"] },
  { id: "information-systems", name: "Information Systems", color: brandColors.navy, icon: "", expertCount: 21, industryMatch: ["Information Systems"] },
  { id: "innovation", name: "Innovation", color: brandColors.crimson, icon: "", expertCount: 30, industryMatch: ["Innovation"] },
  { id: "interfaith", name: "Interfaith", color: brandColors.purple, icon: "", expertCount: 8, industryMatch: ["Interfaith"] },
  { id: "investments", name: "Investments", color: brandColors.crimson, icon: "", expertCount: 45, industryMatch: ["Investments", "investment", "investor"] },
  { id: "it", name: "IT", color: brandColors.indigo, icon: "", expertCount: 25, industryMatch: ["IT", "information technology"] },
  { id: "legal", name: "Legal", color: brandColors.indigo, icon: "", expertCount: 28, industryMatch: ["Legal", "law"] },
  { id: "logistics", name: "Logistics", color: brandColors.teal, icon: "", expertCount: 25, industryMatch: ["Logistics"] },
  { id: "luxury-goods", name: "Luxury Goods", color: brandColors.pink, icon: "", expertCount: 11, industryMatch: ["Jewelry", "luxury goods", "jeweler", "luxury"] },
  { id: "manufacturing", name: "Manufacturing", color: brandColors.forest, icon: "", expertCount: 37, industryMatch: ["Manufacturing"] },
  { id: "marketing", name: "Marketing", color: brandColors.pink, icon: "", expertCount: 82, industryMatch: ["Marketing"] },
  { id: "media", name: "Media", color: brandColors.purple, icon: "", expertCount: 48, industryMatch: ["Media"] },
  { id: "mediation", name: "Mediation", color: brandColors.amber, icon: "", expertCount: 12, industryMatch: ["Mediation"] },
  { id: "mining", name: "Mining", color: brandColors.slate, icon: "", expertCount: 8, industryMatch: ["Mining"] },
  { id: "national-security", name: "National Security", color: brandColors.crimson, icon: "", expertCount: 12, industryMatch: ["National Security"] },
  { id: "ngo", name: "NGO", color: brandColors.green, icon: "", expertCount: 22, industryMatch: ["NGO", "non-profit", "nonprofit"] },
  { id: "oil-gas", name: "Oil & Gas", color: brandColors.forest, icon: "", expertCount: 15, industryMatch: ["Oil & Gas", "oil and gas", "petroleum"] },
  { id: "owners-group", name: "Owners Group", color: brandColors.slate, icon: "", expertCount: 5, industryMatch: ["Owners Group", "owner"] },
  { id: "philanthropic-services", name: "Philanthropic Services & Social Impact", color: brandColors.purple, icon: "", expertCount: 26, industryMatch: ["Philanthropic Services", "social impact"] },
  { id: "policy", name: "Policy", color: brandColors.slate, icon: "", expertCount: 15, industryMatch: ["Policy"] },
  { id: "publishing", name: "Publishing", color: brandColors.amber, icon: "", expertCount: 19, industryMatch: ["Publishing"] },
  { id: "rare-earth-minerals", name: "Rare Earth Minerals", color: brandColors.indigo, icon: "", expertCount: 6, industryMatch: ["Rare Earth Minerals", "rare earth"] },
  { id: "real-estate", name: "Real Estate", color: brandColors.orange, icon: "", expertCount: 51, industryMatch: ["Real Estate"] },
  { id: "safe-conversations", name: "Safe Conversations", color: brandColors.teal, icon: "", expertCount: 8, industryMatch: ["Safe Conversations"] },
  { id: "private-security", name: "Private Security", color: brandColors.slate, icon: "", expertCount: 15, industryMatch: ["Private Security", "security"] },
  { id: "social-impact", name: "Social Impact", color: brandColors.green, icon: "", expertCount: 20, industryMatch: ["Social Impact"] },
  { id: "software-development", name: "Software Development", color: brandColors.navy, icon: "", expertCount: 28, industryMatch: ["Software Development", "software"] },
  { id: "spirits", name: "Spirits & Beverages", color: brandColors.amber, icon: "", expertCount: 12, industryMatch: ["Spirits & Beverages", "spirits", "beverages"] },
  { id: "storytelling", name: "Storytelling", color: brandColors.pink, icon: "", expertCount: 31, industryMatch: ["Storytelling"] },
  { id: "technology", name: "Technology", color: brandColors.navy, icon: "", expertCount: 156, industryMatch: ["Technology", "tech"] },
  { id: "travel", name: "Travel", color: brandColors.purple, icon: "", expertCount: 38, industryMatch: ["Travel"] },
  { id: "venture-capital", name: "Venture Capital", color: brandColors.crimson, icon: "", expertCount: 67, industryMatch: ["Venture Capital", "venture", "vc"] },
];

export const badgeTypes = [
  "Certified Expert",
  "Rising Star",
  "Industry Leader",
  "Innovator",
  "Mentor",
  "Thought Leader",
];

export const locations = [
  "North America",
  "Europe",
  "Asia Pacific",
  "Latin America",
  "Middle East",
  "Africa",
];

export const expertise = [
  "Strategy",
  "Operations",
  "Marketing",
  "Finance",
  "Technology",
  "Leadership",
  "Sales",
  "HR & Culture",
  "Legal & Compliance",
  "Innovation",
];
