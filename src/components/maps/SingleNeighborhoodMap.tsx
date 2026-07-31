"use client";

import React from "react";
import { MapComponent } from "./MapComponent";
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
  const basicLocation: NeighborhoodBasic = {
    id: neighborhood.id,
    name: neighborhood.name,
    city: neighborhood.city,
    state: neighborhood.state,
    latitude: neighborhood.latitude,
    longitude: neighborhood.longitude,
  };

  return (
    <div className={`w-full ${heightClassName} ${className} z-0 relative`}>
      <MapComponent locations={[basicLocation]} />
    </div>
  );
}
