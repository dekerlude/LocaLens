"use client";
import { useEffect, useState, useMemo } from "react";
import { Map, useMap } from "@vis.gl/react-google-maps";
import { NeighborhoodBasic } from "@/types/api";
import { MapMarker } from "./MapMarker";
import { MapError } from "./MapError";

interface GoogleMapProps {
  locations: NeighborhoodBasic[];
}

// A sub-component to handle map bounds and interactions smoothly
function MapEffectManager({ locations }: { locations: NeighborhoodBasic[] }) {
  const map = useMap();

  useEffect(() => {
    if (!map || locations.length === 0) return;

    if (locations.length === 1) {
      map.panTo({ lat: locations[0].latitude, lng: locations[0].longitude });
      map.setZoom(14);
    } else {
      const bounds = new google.maps.LatLngBounds();
      locations.forEach((loc) => {
        bounds.extend({ lat: loc.latitude, lng: loc.longitude });
      });
      map.fitBounds(bounds, { top: 50, bottom: 50, left: 50, right: 50 });
    }
  }, [map, locations]);

  return null;
}

export function GoogleMap({ locations }: GoogleMapProps) {
  const [openMarkerId, setOpenMarkerId] = useState<number | string | null>(null);
  const [mapsFailed, setMapsFailed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ((window as any).__googleMapsFailed) {
      setMapsFailed(true);
    }
    const handleFailure = () => setMapsFailed(true);
    window.addEventListener("google-maps-auth-failure", handleFailure);
    return () => {
      window.removeEventListener("google-maps-auth-failure", handleFailure);
    };
  }, []);

  // Close InfoWindow if locations change
  useEffect(() => {
    setOpenMarkerId(null);
  }, [locations]);

  const defaultCenter = useMemo(() => {
    if (locations.length > 0) {
      return { lat: locations[0].latitude, lng: locations[0].longitude };
    }
    // Default to a generic center if no locations (e.g. US center)
    return { lat: 39.8283, lng: -98.5795 };
  }, [locations]);

  if (mapsFailed) {
    if (locations.length === 0) {
      return (
        <MapError error="Google Maps API quota exceeded. Search for a neighborhood to view its local map." />
      );
    }

    const firstLoc = locations[0];
    const { latitude, longitude } = firstLoc;
    
    // Compute a bounding box containing all locations if there are multiple
    let bbox = `${longitude - 0.05},${latitude - 0.04},${longitude + 0.05},${latitude + 0.04}`;
    if (locations.length > 1) {
      const lats = locations.map(l => l.latitude);
      const lons = locations.map(l => l.longitude);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      const latPadding = Math.max((maxLat - minLat) * 0.1, 0.01);
      const lonPadding = Math.max((maxLon - minLon) * 0.1, 0.01);
      bbox = `${minLon - lonPadding},${minLat - latPadding},${maxLon + lonPadding},${maxLat + latPadding}`;
    }

    const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${
      locations.length === 1 ? `&marker=${latitude},${longitude}` : ""
    }`;

    return (
      <div className="w-full h-full min-h-[400px] lg:min-h-[600px] rounded-[2.5rem] overflow-hidden shadow-lg border border-[#01472e]/10 flex flex-col relative bg-[#fefae0]">
        <iframe
          title="OpenStreetMap Search Fallback"
          width="100%"
          height="100%"
          style={{ border: 0, flexGrow: 1 }}
          loading="lazy"
          src={osmUrl}
        />
        <div className="absolute bottom-4 left-4 right-4 bg-[#fefae0]/90 backdrop-blur-sm p-3 rounded-2xl border border-[#01472e]/10 text-xs text-[#01472e] flex items-center justify-between shadow-sm">
          <span>⚠️ Google Maps API quota limit reached. Showing OpenStreetMap fallback.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[400px] lg:min-h-[600px] rounded-[2.5rem] overflow-hidden shadow-lg border border-[#01472e]/10">
      <Map
        defaultZoom={4}
        defaultCenter={defaultCenter}
        mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_ID || "DEMO_MAP_ID"}
        disableDefaultUI={true}
        gestureHandling="greedy"
      >
        <MapEffectManager locations={locations} />
        
        {locations.map((loc) => (
          <MapMarker
            key={loc.id}
            neighborhood={loc}
            isOpen={openMarkerId === loc.id}
            onOpen={() => setOpenMarkerId(loc.id)}
            onClose={() => setOpenMarkerId(null)}
          />
        ))}
      </Map>
    </div>
  );
}
