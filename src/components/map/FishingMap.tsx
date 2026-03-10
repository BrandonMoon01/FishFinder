"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import { getSpotTypeColor, getSpotTypeLabel } from "@/lib/utils";
import "leaflet/dist/leaflet.css";
import { AddSpotModal } from "./AddSpotModal";

interface SpotData {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  description: string | null;
  species: { species: { commonName: string } }[];
  _count: { catches: number };
}

function createIcon(type: string) {
  const color = getSpotTypeColor(type);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="28" height="42">
    <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z" fill="${color}" stroke="#fff" stroke-width="1.5"/>
    <circle cx="12" cy="12" r="5" fill="#fff"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    iconSize: [28, 42],
    iconAnchor: [14, 42],
    popupAnchor: [0, -42],
    className: "",
  });
}

function LocationButton({
  onLocationFound,
}: {
  onLocationFound: (lat: number, lon: number) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const handleLocationFound = (e: any) => {
      const { lat, lng } = e.latlng;
      onLocationFound(lat, lng);
    };
    map.on("locationfound", handleLocationFound);
    return () => {
      map.off("locationfound", handleLocationFound);
    };
  }, [map, onLocationFound]);

  const handleClick = () => {
    map.locate({ setView: true, maxZoom: 12 });
  };

  return (
    <button
      onClick={handleClick}
      className="absolute bottom-5 right-5 z-[1000] rounded-lg bg-white p-2.5 shadow-md hover:bg-gray-50 transition-colors"
      title="Find my location"
    >
      <svg className="h-5 w-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v2m0 16v2M2 12h2m16 0h2" />
      </svg>
    </button>
  );
}

interface FishingMapProps {
  spots: SpotData[];
  filteredType: string | null;
  addMode: boolean;
  onSpotCreated: () => void;
}

function MapClickHandler({
  addMode,
  onClick,
}: {
  addMode: boolean;
  onClick: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (!addMode) return;
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function FishingMap({
  spots,
  filteredType,
  addMode,
  onSpotCreated,
}: FishingMapProps) {
  const [mounted, setMounted] = useState(false);
  const [pendingSpot, setPendingSpot] = useState<{ lat: number; lon: number } | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lon: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100">
        <div className="text-muted-foreground">Loading map...</div>
      </div>
    );
  }

  const filtered = filteredType
    ? spots.filter((s) => s.type === filteredType)
    : spots;

  return (
    <MapContainer
      center={[39.8283, -98.5795]}
      zoom={4}
      className="h-full w-full"
      scrollWheelZoom={true}
    >
      <MapClickHandler
        addMode={addMode}
        onClick={(lat, lon) => setPendingSpot({ lat, lon })}
      />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {currentLocation && (
        <Marker
          position={[currentLocation.lat, currentLocation.lon]}
          icon={L.divIcon({
            html: `<div style="width:16px;height:16px;border-radius:9999px;background:#3b82f6;border:2px solid white;box-shadow:0 0 0 4px rgba(59,130,246,0.4)"></div>`,
            className: "",
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })}
        />
      )}
      {filtered.map((spot) => (
        <Marker
          key={spot.id}
          position={[spot.latitude, spot.longitude]}
          icon={createIcon(spot.type)}
        >
          <Popup>
            <div className="min-w-[200px]">
              <h3 className="font-bold text-base mb-1">{spot.name}</h3>
              <span
                className="inline-block rounded-full px-2 py-0.5 text-xs font-medium text-white mb-2"
                style={{ backgroundColor: getSpotTypeColor(spot.type) }}
              >
                {getSpotTypeLabel(spot.type)}
              </span>
              {spot.description && (
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {spot.description}
                </p>
              )}
              <div className="text-xs text-gray-500 mb-2">
                {spot.species.length} species &middot; {spot._count.catches} catches
              </div>
              <Link
                href={`/spots/${spot.id}`}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                View Details &rarr;
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
      <LocationButton
        onLocationFound={(lat, lon) => {
          setCurrentLocation({ lat, lon });
          if (addMode) {
            setPendingSpot({ lat, lon });
          }
        }}
      />
      {pendingSpot && (
        <AddSpotModal
          lat={pendingSpot.lat}
          lon={pendingSpot.lon}
          onClose={() => setPendingSpot(null)}
          onCreated={() => {
            onSpotCreated();
          }}
        />
      )}
    </MapContainer>
  );
}
