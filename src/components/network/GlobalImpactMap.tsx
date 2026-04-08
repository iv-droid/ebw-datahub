import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface LocationData {
  name: string;
  count: number;
}

interface MemberLocation {
  name: string;
  location: string;
}

interface GlobalImpactMapProps {
  locations: LocationData[];
  memberLocations?: MemberLocation[];
  mapboxToken: string;
}

// Approximate coordinates for common locations
const LOCATION_COORDS: Record<string, [number, number]> = {
  'United States': [-95.7, 37.0],
  'USA': [-95.7, 37.0],
  'US': [-95.7, 37.0],
  'Canada': [-106.3, 56.1],
  'United Kingdom': [-3.4, 55.4],
  'UK': [-3.4, 55.4],
  'Australia': [133.7, -25.3],
  'Germany': [10.4, 51.2],
  'France': [2.2, 46.2],
  'India': [78.9, 20.6],
  'Brazil': [-51.9, -14.2],
  'Nigeria': [8.7, 9.1],
  'South Africa': [22.9, -30.6],
  'Kenya': [37.9, -0.0],
  'Ghana': [-1.0, 7.9],
  'Mexico': [-102.5, 23.6],
  'Japan': [138.3, 36.2],
  'Singapore': [103.8, 1.3],
  'UAE': [53.8, 23.4],
  'Dubai': [55.3, 25.2],
  'Netherlands': [5.3, 52.1],
  'Spain': [-3.7, 40.5],
  'Italy': [12.6, 41.9],
  'Switzerland': [8.2, 46.8],
  'Sweden': [18.6, 60.1],
  'Norway': [8.5, 60.5],
  'Denmark': [9.5, 56.3],
  'Ireland': [-8.2, 53.4],
  'New Zealand': [174.9, -40.9],
  'Jamaica': [-77.3, 18.1],
  'Trinidad': [-61.2, 10.7],
  'Barbados': [-59.5, 13.2],
  'Bahamas': [-77.4, 25.0],
  'Puerto Rico': [-66.6, 18.2],
  // US States & Cities
  'GA': [-83.5, 32.2],
  'Georgia': [-83.5, 32.2],
  'Florida': [-81.5, 27.7],
  'California': [-119.4, 36.8],
  'TX': [-99.9, 31.2],
  'Texas': [-99.9, 31.2],
  'New York': [-75.0, 43.0],
  'Atlanta': [-84.4, 33.7],
  'Atlanta, GA': [-84.4, 33.7],
  'Austin': [-97.7, 30.3],
  'Austin, TX': [-97.7, 30.3],
  'Austin, Texas': [-97.7, 30.3],
  'Central Texas': [-97.7, 30.9],
  'Savannah, GA': [-81.1, 32.1],
  'New York, USA': [-74.0, 40.7],
  'New York, NY': [-74.0, 40.7],
  'San Francisco': [-122.4, 37.8],
  'San Francisco, CA': [-122.4, 37.8],
  'Los Angeles': [-118.2, 34.1],
  'Los Angeles, CA': [-118.2, 34.1],
  'Chicago': [-87.6, 41.9],
  'Chicago, IL': [-87.6, 41.9],
  'Houston': [-95.4, 29.8],
  'Houston, TX': [-95.4, 29.8],
  'Dallas': [-96.8, 32.8],
  'Dallas, TX': [-96.8, 32.8],
  'Miami': [-80.2, 25.8],
  'Miami, FL': [-80.2, 25.8],
  'Denver': [-104.9, 39.7],
  'Denver, CO': [-104.9, 39.7],
  'Seattle': [-122.3, 47.6],
  'Seattle, WA': [-122.3, 47.6],
  'Boston': [-71.1, 42.4],
  'Boston, MA': [-71.1, 42.4],
  'Washington': [-77.0, 38.9],
  'Washington, DC': [-77.0, 38.9],
  'DC': [-77.0, 38.9],
  'Nashville': [-86.8, 36.2],
  'Nashville, TN': [-86.8, 36.2],
  'Charlotte': [-80.8, 35.2],
  'Charlotte, NC': [-80.8, 35.2],
  'Phoenix': [-112.1, 33.4],
  'Phoenix, AZ': [-112.1, 33.4],
  // International cities
  'London': [-0.1, 51.5],
  'Paris': [2.4, 48.9],
  'Toronto': [-79.4, 43.7],
  'Vancouver': [-123.1, 49.3],
  'Sydney': [151.2, -33.9],
  'Mumbai': [72.9, 19.1],
  'Lagos': [3.4, 6.5],
  'Johannesburg': [28.0, -26.2],
  'Nairobi': [36.8, -1.3],
  'Windhoek': [17.1, -22.6],
  'Windhoek, Namibia': [17.1, -22.6],
  'Namibia': [17.1, -22.6],
  'Unknown': [0, 0],
};

function resolveCoords(locationStr: string): [number, number] | null {
  // Direct match
  if (LOCATION_COORDS[locationStr]) {
    const c = LOCATION_COORDS[locationStr];
    if (c[0] === 0 && c[1] === 0) return null;
    return c;
  }
  // Try trimmed parts
  const parts = locationStr.split(',').map(p => p.trim());
  for (const part of parts) {
    if (LOCATION_COORDS[part]) {
      const c = LOCATION_COORDS[part];
      if (c[0] === 0 && c[1] === 0) return null;
      return c;
    }
  }
  // Try full string with case-insensitive match
  const lower = locationStr.toLowerCase();
  for (const [key, coords] of Object.entries(LOCATION_COORDS)) {
    if (key.toLowerCase() === lower) {
      if (coords[0] === 0 && coords[1] === 0) return null;
      return coords;
    }
  }
  return null;
}

export const GlobalImpactMap = ({ locations, memberLocations = [], mapboxToken }: GlobalImpactMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || !mapboxToken) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      projection: 'globe',
      zoom: 1.5,
      center: [-40, 25],
      pitch: 30,
      interactive: true,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({ visualizePitch: true }),
      'top-right'
    );

    map.current.scrollZoom.disable();

    map.current.on('style.load', () => {
      map.current?.setFog({
        color: 'rgb(20, 20, 30)',
        'high-color': 'rgb(40, 40, 60)',
        'horizon-blend': 0.1,
      });
      setIsLoaded(true);
    });

    const secondsPerRevolution = 180;
    let userInteracting = false;

    function spinGlobe() {
      if (!map.current) return;
      const zoom = map.current.getZoom();
      if (!userInteracting && zoom < 4) {
        const center = map.current.getCenter();
        center.lng -= 360 / secondsPerRevolution;
        map.current.easeTo({ center, duration: 1000, easing: (n) => n });
      }
    }

    map.current.on('mousedown', () => { userInteracting = true; });
    map.current.on('mouseup', () => { userInteracting = false; spinGlobe(); });
    map.current.on('touchend', () => { userInteracting = false; spinGlobe(); });
    map.current.on('moveend', spinGlobe);

    spinGlobe();

    return () => {
      map.current?.remove();
    };
  }, [mapboxToken]);

  // Add markers when map loads
  useEffect(() => {
    if (!map.current || !isLoaded) return;

    const markers: mapboxgl.Marker[] = [];

    // Aggregate member locations by resolved coordinate key
    const memberAgg: Record<string, { coords: [number, number]; count: number; locations: string[] }> = {};
    memberLocations.forEach((ml) => {
      const coords = resolveCoords(ml.location);
      if (!coords) return;
      const key = `${coords[0]},${coords[1]}`;
      if (!memberAgg[key]) {
        memberAgg[key] = { coords, count: 0, locations: [] };
      }
      memberAgg[key].count++;
      if (!memberAgg[key].locations.includes(ml.location)) {
        memberAgg[key].locations.push(ml.location);
      }
    });

    // Render member location pins (teal/green color)
    Object.values(memberAgg).forEach(({ coords, count, locations: locs }) => {
      const el = document.createElement('div');
      const size = Math.min(14 + count * 3, 36);
      el.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: radial-gradient(circle, rgba(34, 197, 94, 0.9) 0%, rgba(34, 197, 94, 0.3) 70%);
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.6);
        cursor: pointer;
        box-shadow: 0 0 ${size / 2}px rgba(34, 197, 94, 0.6);
        animation: pulse 2s infinite;
      `;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(coords)
        .setPopup(
          new mapboxgl.Popup({ offset: 15, closeButton: false })
            .setHTML(`
              <div style="padding: 8px; text-align: center;">
                <strong style="color: #22c55e;">📍 ${locs[0]}</strong><br/>
                <span style="color: #666;">${count} member${count !== 1 ? 's' : ''}</span>
              </div>
            `)
        )
        .addTo(map.current!);
      markers.push(marker);
    });

    // Render aggregate location pins (orange — existing behavior)
    locations.forEach((loc) => {
      const coords = resolveCoords(loc.name);
      if (!coords) return;

      const el = document.createElement('div');
      const size = Math.min(16 + loc.count * 2, 40);
      el.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: radial-gradient(circle, rgba(249, 115, 22, 0.9) 0%, rgba(249, 115, 22, 0.3) 70%);
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.5);
        cursor: pointer;
        box-shadow: 0 0 ${size / 2}px rgba(249, 115, 22, 0.6);
        animation: pulse 2s infinite;
      `;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(coords)
        .setPopup(
          new mapboxgl.Popup({ offset: 15, closeButton: false })
            .setHTML(`
              <div style="padding: 8px; text-align: center;">
                <strong style="color: #f97316;">${loc.name}</strong><br/>
                <span style="color: #666;">${loc.count} member${loc.count !== 1 ? 's' : ''}</span>
              </div>
            `)
        )
        .addTo(map.current!);
      markers.push(marker);
    });

    return () => {
      markers.forEach(m => m.remove());
    };
  }, [isLoaded, locations, memberLocations]);

  return (
    <div className="relative w-full h-[400px] rounded-xl overflow-hidden border border-border/50">
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
      `}</style>
      <div ref={mapContainer} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/50 to-transparent" />
      <div className="absolute bottom-3 left-3 bg-card/80 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-muted-foreground flex items-center gap-3">
        <span>🌍 Click and drag to explore</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Members</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /> Network</span>
      </div>
    </div>
  );
};
