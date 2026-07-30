"use client";

import { useCallback, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  GoogleMap,
  Marker,
  InfoWindow,
  useLoadScript,
} from "@react-google-maps/api";
import { MapPin, Navigation } from "lucide-react";
import { NeighborhoodBasic } from "@/types/api";

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  borderRadius: "0.5rem",
};

const defaultCenter = { lat: 20.5937, lng: 78.9629 };

interface GoogleMapViewProps {
  results: NeighborhoodBasic[];
  selectedId?: number | null;
  onSelect?: (id: number) => void;
  height?: string;
}

export function GoogleMapView({
  results,
  selectedId,
  onSelect,
  height = "400px",
}: GoogleMapViewProps) {
  const router = useRouter();
  const [activeMarker, setActiveMarker] = useState<number | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey || "",
  });

  const center = useMemo(() => {
    if (results.length === 0) return defaultCenter;
    if (selectedId) {
      const selected = results.find((r) => r.id === selectedId);
      if (selected)
        return { lat: selected.latitude, lng: selected.longitude };
    }
    const avgLat =
      results.reduce((sum, r) => sum + r.latitude, 0) / results.length;
    const avgLng =
      results.reduce((sum, r) => sum + r.longitude, 0) / results.length;
    return { lat: avgLat, lng: avgLng };
  }, [results, selectedId]);

  const mapKey = useMemo(
    () => `${center.lat.toFixed(4)}_${center.lng.toFixed(4)}`,
    [center]
  );

  const markers = useMemo(
    () =>
      results.map((r) => ({
        id: r.id,
        lat: r.latitude,
        lng: r.longitude,
        name: r.name,
        city: r.city,
        state: r.state,
      })),
    [results]
  );

  const handleMarkerClick = useCallback((id: number) => {
    setActiveMarker(id);
  }, []);

  const handleInfoWindowClick = useCallback(
    (id: number) => {
      if (onSelect) {
        onSelect(id);
      } else {
        router.push(`/app/neighborhood/${id}`);
      }
    },
    [onSelect, router]
  );

  const onLoad = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;
      if (markers.length > 1) {
        const bounds = new google.maps.LatLngBounds();
        markers.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
        map.fitBounds(bounds);
      }
    },
    [markers]
  );

  if (loadError) {
    return (
      <div
        className="w-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg"
        style={{ height }}
      >
        <div className="text-center px-4">
          <MapPin className="w-10 h-10 text-red-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Failed to load Google Maps. Check your API key.
          </p>
        </div>
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div
        className="w-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg"
        style={{ height }}
      >
        <div className="text-center px-4">
          <MapPin className="w-10 h-10 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Map requires a Google Maps API key
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            Set <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> in .env.local
          </p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div
        className="w-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg"
        style={{ height }}
      >
        <div className="flex items-center gap-2 text-gray-500">
          <Navigation className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading map...</span>
        </div>
      </div>
    );
  }

  return (
    <GoogleMap
      key={mapKey}
      mapContainerStyle={{ ...containerStyle, height }}
      center={center}
      zoom={results.length > 1 ? 10 : 13}
      onLoad={onLoad}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      }}
    >
      {markers
        .filter((m) => !selectedId || m.id === selectedId)
        .map((marker) => (
        <Marker
          key={marker.id}
          position={{ lat: marker.lat, lng: marker.lng }}
          title={marker.name}
          onClick={() => handleMarkerClick(marker.id)}
          icon={{
            url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
            scaledSize: new google.maps.Size(36, 36),
          }}
        >
          {activeMarker === marker.id && (
            <InfoWindow onCloseClick={() => setActiveMarker(null)}>
              <div className="min-w-[180px]">
                <p className="font-semibold text-gray-900 mb-1">
                  {marker.name}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  {marker.city}, {marker.state}
                </p>
                <button
                  onClick={() => handleInfoWindowClick(marker.id)}
                  className="w-full text-center text-sm bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
                >
                  View Details
                </button>
              </div>
            </InfoWindow>
          )}
        </Marker>
      ))}
    </GoogleMap>
  );
}
