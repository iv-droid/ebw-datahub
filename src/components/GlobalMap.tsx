import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Key, MapPin } from "lucide-react";
import { Expert } from "@/data/experts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/hubDisplayMappings";

interface GlobalMapProps {
  filteredExperts: Expert[];
  onSelectExpert: (expert: Expert) => void;
  onClose?: () => void;
}

const GlobalMap = ({ filteredExperts, onSelectExpert, onClose }: GlobalMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [hoveredExpert, setHoveredExpert] = useState<Expert | null>(null);
  const [mapboxToken, setMapboxToken] = useState(() => 
    localStorage.getItem("mapbox_token") || ""
  );
  const [showTokenInput, setShowTokenInput] = useState(!mapboxToken);
  const [tokenInput, setTokenInput] = useState("");
  const [mapboxLoaded, setMapboxLoaded] = useState(false);

  const saveToken = () => {
    if (tokenInput.trim()) {
      localStorage.setItem("mapbox_token", tokenInput.trim());
      setMapboxToken(tokenInput.trim());
      setShowTokenInput(false);
    }
  };

  // Dynamically load Mapbox GL JS
  useEffect(() => {
    if (!mapboxToken) return;

    const loadMapbox = async () => {
      try {
        // Check if mapboxgl is already loaded
        if ((window as any).mapboxgl) {
          setMapboxLoaded(true);
          return;
        }

        // Load CSS
        const link = document.createElement("link");
        link.href = "https://api.mapbox.com/mapbox-gl-js/v3.0.1/mapbox-gl.css";
        link.rel = "stylesheet";
        document.head.appendChild(link);

        // Load JS
        const script = document.createElement("script");
        script.src = "https://api.mapbox.com/mapbox-gl-js/v3.0.1/mapbox-gl.js";
        script.onload = () => setMapboxLoaded(true);
        document.head.appendChild(script);
      } catch (error) {
        console.error("Failed to load Mapbox:", error);
      }
    };

    loadMapbox();
  }, [mapboxToken]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || !mapboxLoaded) return;

    const mapboxgl = (window as any).mapboxgl;
    if (!mapboxgl) return;

    mapboxgl.accessToken = mapboxToken;

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/light-v11",
        projection: "globe",
        zoom: 1.5,
        center: [0, 20],
        pitch: 20,
      });

      map.current.addControl(
        new mapboxgl.NavigationControl({ visualizePitch: true }),
        "bottom-right"
      );

      map.current.scrollZoom.disable();

      map.current.on("style.load", () => {
        map.current?.setFog({
          color: "rgb(255, 255, 255)",
          "high-color": "rgb(200, 200, 225)",
          "horizon-blend": 0.2,
        });
      });

      // Globe rotation
      const secondsPerRevolution = 240;
      const maxSpinZoom = 5;
      const slowSpinZoom = 3;
      let userInteracting = false;

      function spinGlobe() {
        if (!map.current) return;
        const zoom = map.current.getZoom();
        if (!userInteracting && zoom < maxSpinZoom) {
          let distancePerSecond = 360 / secondsPerRevolution;
          if (zoom > slowSpinZoom) {
            const zoomDif = (maxSpinZoom - zoom) / (maxSpinZoom - slowSpinZoom);
            distancePerSecond *= zoomDif;
          }
          const center = map.current.getCenter();
          center.lng -= distancePerSecond;
          map.current.easeTo({ center, duration: 1000, easing: (n: number) => n });
        }
      }

      map.current.on("mousedown", () => { userInteracting = true; });
      map.current.on("dragstart", () => { userInteracting = true; });
      map.current.on("mouseup", () => { userInteracting = false; spinGlobe(); });
      map.current.on("touchend", () => { userInteracting = false; spinGlobe(); });
      map.current.on("moveend", () => { spinGlobe(); });

      spinGlobe();
    } catch (error) {
      console.error("Map initialization error:", error);
      setShowTokenInput(true);
    }

    return () => {
      map.current?.remove();
    };
  }, [mapboxToken, mapboxLoaded]);

  // Add markers
  useEffect(() => {
    if (!map.current || !mapboxToken || !mapboxLoaded) return;

    const mapboxgl = (window as any).mapboxgl;
    if (!mapboxgl) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    filteredExperts.forEach((expert) => {
      if (!expert.coordinates) return;

      const el = document.createElement("div");
      el.className = "expert-marker";
      el.style.cssText = `
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(135deg, hsl(174, 42%, 41%), hsl(174, 42%, 31%));
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        cursor: pointer;
        transition: transform 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 14px;
      `;
      el.innerHTML = expert.name?.[0]?.toUpperCase() || "?";

      el.addEventListener("mouseenter", () => {
        setHoveredExpert(expert);
        el.style.transform = "scale(1.2)";
      });

      el.addEventListener("mouseleave", () => {
        setHoveredExpert(null);
        el.style.transform = "scale(1)";
      });

      el.addEventListener("click", () => {
        onSelectExpert(expert);
      });

      const marker = new mapboxgl.Marker(el)
        .setLngLat([expert.coordinates[0], expert.coordinates[1]])
        .addTo(map.current!);

      markersRef.current.push(marker);
    });
  }, [filteredExperts, mapboxToken, mapboxLoaded, onSelectExpert]);

  // Token input view
  if (showTokenInput) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/30 rounded-xl p-8">
        <div className="max-w-md w-full space-y-4">
          <div className="text-center">
            <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">Mapbox API Token</h3>
            <p className="text-sm text-muted-foreground">
              Required for the interactive globe
            </p>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Get your free public token from{" "}
            <a 
              href="https://mapbox.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              mapbox.com
            </a>
            {" "}→ Dashboard → Tokens
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="pk.eyJ1IjoieW91ci10b2tlbi1oZXJlIi4uLg=="
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              className="flex-1"
            />
            <Button onClick={saveToken}>Save</Button>
          </div>
          {onClose && (
            <Button variant="ghost" onClick={onClose} className="w-full">
              Close
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Map view
  return (
    <div className="relative h-full w-full">
      <div ref={mapContainer} className="h-full w-full rounded-xl overflow-hidden" />

      {/* Hovered Expert Tooltip */}
      {hoveredExpert && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 left-4 bg-card rounded-xl shadow-lg p-4 max-w-xs"
        >
          <h4 className="font-semibold">{hoveredExpert.name}</h4>
          <p className="text-sm text-muted-foreground">{hoveredExpert.location}</p>
          {hoveredExpert.hourly_rate && hoveredExpert.show_pricing !== false && (
            <p className="text-sm font-medium text-primary mt-1">
              {formatCurrency(hoveredExpert.hourly_rate, hoveredExpert.rate_currency || "USD")}/15min
            </p>
          )}
        </motion.div>
      )}

      {/* Stats Bar */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
        <span className="text-sm">
          Showing <strong>{filteredExperts.length}</strong> experts across 6 regions
        </span>
      </div>

      {/* Close Button */}
      {onClose && (
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-4 right-4"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default GlobalMap;
