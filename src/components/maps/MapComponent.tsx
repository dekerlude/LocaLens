"use client";

import dynamic from "next/dynamic";
import { NeighborhoodBasic } from "@/types/api";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] lg:min-h-[600px] rounded-[2.5rem] bg-[#fefae0] animate-pulse flex items-center justify-center">
      <span className="text-[#01472e]/50">Loading Map...</span>
    </div>
  ),
});

export function MapComponent({ locations }: { locations: NeighborhoodBasic[] }) {
  return <LeafletMap locations={locations} />;
}
