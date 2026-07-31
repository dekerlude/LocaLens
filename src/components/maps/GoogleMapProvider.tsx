"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import { ReactNode } from "react";

if (typeof window !== "undefined") {
  (window as any).gm_authFailure = () => {
    console.warn("Google Maps API authentication or quota failure detected.");
    (window as any).__googleMapsFailed = true;
    window.dispatchEvent(new CustomEvent("google-maps-auth-failure"));
  };
}

export function GoogleMapProvider({ children }: { children: ReactNode }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  
  return (
    <APIProvider apiKey={apiKey} onLoad={() => console.log('Maps API has loaded.')}>
      {children}
    </APIProvider>
  );
}

