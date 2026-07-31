"use client";

import React, { useState, useEffect } from "react";
import { GoogleMapProvider } from "./GoogleMapProvider";
import { GoogleMap } from "./GoogleMap";
import { NeighborhoodBasic } from "@/types/api";

interface SingleNeighborhoodMapProps {
  neighborhood: {
    id: number | string;
    name: string;
    city: string;
    state: string;
    latitude: number;
    longitude: number;
    map_details?: {
      embed_url?: string;
    };
  };
  className?: string;
  heightClassName?: string;
}

export function SingleNeighborhoodMap({
  neighborhood,
  className = "",
  heightClassName = "h-[450px]",
}: SingleNeighborhoodMapProps) {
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

  const hasGoogleKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) && !mapsFailed;

  const basicLocation: NeighborhoodBasic = {
    id: neighborhood.id,
    name: neighborhood.name,
    city: neighborhood.city,
    state: neighborhood.state,
    latitude: neighborhood.latitude,
    longitude: neighborhood.longitude,
  };

  if (hasGoogleKey) {
    return (
      <div className={`w-full ${heightClassName} ${className}`}>
        <GoogleMapProvider>
          <GoogleMap locations={[basicLocation]} />
        </GoogleMapProvider>
      </div>
    );
  }

  // Fallback: If map_details embed_url exists, use it
  if (neighborhood.map_details?.embed_url) {
    return (
      <div className={`w-full ${heightClassName} rounded-[2.5rem] overflow-hidden shadow-sm border border-[#01472e]/10 ${className}`}>
        <iframe
          title={`Map of ${neighborhood.name}`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={neighborhood.map_details.embed_url}
        />
      </div>
    );
  }

  // Fallback: OpenStreetMap embed pinpointing coordinates
  const { latitude, longitude } = neighborhood;
  const bbox = `${longitude - 0.015},${latitude - 0.01},${longitude + 0.015},${latitude + 0.01}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;

  return (
    <div className={`w-full ${heightClassName} rounded-[2.5rem] overflow-hidden shadow-sm border border-[#01472e]/10 ${className}`}>
      <iframe
        title={`Map of ${neighborhood.name}`}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        allowFullScreen
        src={osmEmbedUrl}
      />
    </div>
  );
}
