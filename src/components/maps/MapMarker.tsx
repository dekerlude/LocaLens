"use client";
import { AdvancedMarker, InfoWindow, useAdvancedMarkerRef } from "@vis.gl/react-google-maps";
import { NeighborhoodBasic } from "@/types/api";
import { MapPin, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface MapMarkerProps {
  neighborhood: NeighborhoodBasic;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function MapMarker({ neighborhood, isOpen, onOpen, onClose }: MapMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const router = useRouter();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: neighborhood.latitude, lng: neighborhood.longitude }}
        title={neighborhood.name}
        onClick={onOpen}
      >
        <div className="relative group cursor-pointer animate-in fade-in zoom-in duration-500">
          <div className="w-10 h-10 bg-[#01472e] rounded-full flex items-center justify-center text-[#fefae0] shadow-lg border-2 border-[#fefae0] group-hover:scale-110 transition-transform duration-300">
            <Compass className="w-5 h-5" />
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#01472e]" />
        </div>
      </AdvancedMarker>

      {isOpen && (
        <InfoWindow
          anchor={marker}
          onCloseClick={onClose}
          headerDisabled={true}
        >
          <div className="p-4 font-sans text-left min-w-[200px]">
            <h4 className="text-lg font-bold text-[#01472e] mb-1 leading-tight">{neighborhood.name}</h4>
            <p className="text-xs text-[#01472e]/70 flex items-center gap-1 mb-3">
              <MapPin className="w-3 h-3" />
              {neighborhood.city}, {neighborhood.state}
            </p>
            <p className="text-[10px] text-[#01472e]/50 font-mono mb-4 border-b border-[#01472e]/10 pb-3">
              LAT {neighborhood.latitude.toFixed(4)}N / LON {neighborhood.longitude.toFixed(4)}W
            </p>
            <Button 
              size="sm" 
              className="w-full text-xs bg-[#01472e] text-[#fefae0] hover:bg-[#01472e]/90" 
              onClick={() => router.push(`/app/neighborhood/${neighborhood.id}`)}
            >
              View Neighborhood
            </Button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}
