"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { NeighborhoodBasic } from "@/types/api";
import { MapPin, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { renderToString } from "react-dom/server";

// Fix Leaflet's default icon paths just in case, though we use custom icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// A custom React marker component rendered to string for Leaflet
const createCustomIcon = () => {
  return L.divIcon({
    className: "custom-leaflet-icon",
    html: `
      <div class="relative group cursor-pointer animate-in fade-in zoom-in duration-500" style="display: flex; flex-direction: column; align-items: center;">
        <div style="width: 40px; height: 40px; background-color: #01472e; border-radius: 9999px; display: flex; align-items: center; justify-content: center; color: #fefae0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border: 2px solid #fefae0;">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-compass"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
        </div>
        <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #01472e;"></div>
      </div>
    `,
    iconSize: [40, 48],
    iconAnchor: [20, 48],
    popupAnchor: [0, -48]
  });
};

function MapEffectManager({ locations }: { locations: NeighborhoodBasic[] }) {
  const map = useMap();

  useEffect(() => {
    if (locations.length === 0) return;

    if (locations.length === 1) {
      map.setView([locations[0].latitude, locations[0].longitude], 14);
    } else {
      const bounds = L.latLngBounds(locations.map(loc => [loc.latitude, loc.longitude]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, locations]);

  return null;
}

interface LeafletMapProps {
  locations: NeighborhoodBasic[];
}

export default function LeafletMap({ locations }: LeafletMapProps) {
  const router = useRouter();
  
  const defaultCenter: [number, number] = locations.length > 0 
    ? [locations[0].latitude, locations[0].longitude] 
    : [39.8283, -98.5795];

  return (
    <div className="w-full h-full min-h-[400px] lg:min-h-[600px] rounded-[2.5rem] overflow-hidden shadow-lg border border-[#01472e]/10 z-0 relative">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEffectManager locations={locations} />
        
        {locations.map((loc) => (
          <Marker 
            key={loc.id} 
            position={[loc.latitude, loc.longitude]}
            icon={createCustomIcon()}
          >
            <Popup className="custom-popup">
              <div className="p-1 font-sans text-left min-w-[180px]">
                <h4 className="text-lg font-bold text-[#01472e] mb-1 leading-tight m-0">{loc.name}</h4>
                <p className="text-xs text-[#01472e]/70 flex items-center gap-1 mb-3 mt-1">
                  <MapPin className="w-3 h-3" />
                  {loc.city}, {loc.state}
                </p>
                <p className="text-[10px] text-[#01472e]/50 font-mono mb-4 border-b border-[#01472e]/10 pb-3 mt-0">
                  LAT {loc.latitude.toFixed(4)}N / LON {loc.longitude.toFixed(4)}W
                </p>
                <Button 
                  size="sm" 
                  className="w-full text-xs bg-[#01472e] text-[#fefae0] hover:bg-[#01472e]/90" 
                  onClick={() => router.push(`/app/neighborhood/${loc.id}`)}
                >
                  View Neighborhood
                </Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <style jsx global>{`
        .custom-leaflet-icon {
          background: transparent;
          border: none;
        }
        .leaflet-container {
          background-color: #fefae0;
          z-index: 0;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 1rem;
          padding: 0;
        }
        .custom-popup .leaflet-popup-content {
          margin: 12px;
        }
      `}</style>
    </div>
  );
}
