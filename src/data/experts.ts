export interface Expert {
  id: string;
  user_id?: string;
  name: string;
  email?: string;
  title?: string | null;
  bio?: string | null;
  tagline?: string | null;
  image_url?: string | null;
  banner_url?: string | null;
  
  // Location & coordinates for map
  location?: string | null;
  coordinates: [number, number]; // [lng, lat]
  
  // Pricing
  hourly_rate?: number | null; // Per 15-min increment
  rate_currency?: string;
  show_pricing?: boolean;
  
  // Badge system
  badge_level?: string | null;
  belt_color?: string | null;
  primary_role?: string | null;
  
  // Expertise & credentials
  industry?: string | null;
  expertise?: string[] | null;
  credentials?: string[] | null;
  
  // Availability & ratings
  is_available?: boolean;
  is_ambassador?: boolean;
  rating?: number | null;
  sessions_completed?: number;
  
  // Social & links
  website_url?: string | null;
  linkedin_url?: string | null;
  twitter_url?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
  youtube_url?: string | null;
  video_intro_url?: string | null;
  
  // Stripe Connect
  stripe_connect_account_id?: string | null;
  
  // Sync tracking
  synced_at?: string;
  updated_at?: string;
}

// Location coordinate mapping for common locations
export const locationCoordinates: Record<string, [number, number]> = {
  "New York, NY": [-74.006, 40.7128],
  "Los Angeles, CA": [-118.2437, 34.0522],
  "Chicago, IL": [-87.6298, 41.8781],
  "Houston, TX": [-95.3698, 29.7604],
  "Miami, FL": [-80.1918, 25.7617],
  "San Francisco, CA": [-122.4194, 37.7749],
  "Seattle, WA": [-122.3321, 47.6062],
  "Denver, CO": [-104.9903, 39.7392],
  "Atlanta, GA": [-84.388, 33.749],
  "Boston, MA": [-71.0589, 42.3601],
  "London, UK": [-0.1276, 51.5074],
  "Paris, France": [2.3522, 48.8566],
  "Berlin, Germany": [13.405, 52.52],
  "Sydney, Australia": [151.2093, -33.8688],
  "Toronto, Canada": [-79.3832, 43.6532],
  "Singapore": [103.8198, 1.3521],
  "Dubai, UAE": [55.2708, 25.2048],
  "Tokyo, Japan": [139.6917, 35.6895],
  "Mumbai, India": [72.8777, 19.076],
  "São Paulo, Brazil": [-46.6333, -23.5505],
  "Mexico City, Mexico": [-99.1332, 19.4326],
  "Lagos, Nigeria": [3.3792, 6.5244],
  "Cape Town, South Africa": [18.4241, -33.9249],
  "Nairobi, Kenya": [36.8219, -1.2921],
};

export function getCoordinatesForLocation(location?: string | null): [number, number] {
  if (!location) return [0, 20]; // Default center
  
  // Check exact match first
  if (locationCoordinates[location]) {
    return locationCoordinates[location];
  }
  
  // Check partial match
  const normalizedLocation = location.toLowerCase();
  for (const [key, coords] of Object.entries(locationCoordinates)) {
    if (normalizedLocation.includes(key.toLowerCase().split(",")[0])) {
      return coords;
    }
  }
  
  // Random offset from center for unknown locations
  return [
    Math.random() * 360 - 180,
    Math.random() * 140 - 70,
  ];
}
