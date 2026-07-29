"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, ExternalLink } from "lucide-react";

interface MapPreviewProps {
  latitude: number;
  longitude: number;
  neighborhoodName: string;
  onViewFullMap: () => void;
}

export function MapPreview({
  latitude,
  longitude,
  neighborhoodName,
  onViewFullMap,
}: MapPreviewProps) {
  const mapboxUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/${longitude},${latitude},14,0/500x300@2x?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ""}`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <MapPin className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </motion.div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Explore Location
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            See this neighborhood on the map
          </p>
        </div>
      </div>

      <Card className="overflow-hidden p-0 hover:shadow-lg transition-shadow border border-gray-200 dark:border-gray-700">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 h-80 flex items-center justify-center overflow-hidden group"
        >
          {process.env.NEXT_PUBLIC_MAPBOX_TOKEN ? (
            <motion.img
              src={mapboxUrl}
              alt={`Map of ${neighborhoodName}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              whileHover={{ scale: 1.05 }}
              onError={() => {}}
            />
          ) : (
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mb-4"
              >
                <MapPin className="w-16 h-16 text-gray-400 mx-auto" />
              </motion.div>
              <p className="text-gray-600 dark:text-gray-400 font-medium">
                Map preview unavailable
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Add NEXT_PUBLIC_MAPBOX_TOKEN to environment
              </p>
            </motion.div>
          )}
        </motion.div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950/50">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm text-gray-600 dark:text-gray-400 mb-4 font-mono"
          >
            <span className="text-gray-500 dark:text-gray-500">Coordinates: </span>
            <span className="font-semibold text-gray-900 dark:text-white">
              {latitude.toFixed(4)}, {longitude.toFixed(4)}
            </span>
          </motion.div>
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button
              onClick={onViewFullMap}
              className="w-full gap-2 font-medium"
              variant="default"
            >
              <motion.span animate={{ x: [0, 3, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                <ExternalLink className="w-4 h-4" />
              </motion.span>
              View Full Map
            </Button>
          </motion.div>
        </div>
      </Card>
    </motion.section>
  );
}
