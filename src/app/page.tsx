"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import MapSidebar from "@/components/map/MapSidebar";

const FishingMap = dynamic(() => import("@/components/map/FishingMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-slate-100">
      <div className="text-muted-foreground">Loading map...</div>
    </div>
  ),
});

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

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [filteredType, setFilteredType] = useState<string | null>(null);
  const [spots, setSpots] = useState<SpotData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [addSpotMode, setAddSpotMode] = useState(false);

  const refreshSpots = () => {
    fetch("/api/spots")
      .then((res) => res.json())
      .then((data: SpotData[]) => {
        setSpots(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch spots:", err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    refreshSpots();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <div className="text-muted-foreground">Loading fishing spots...</div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <MapSidebar
        spots={spots}
        search={search}
        onSearchChange={setSearch}
        filteredType={filteredType}
        onFilterChange={setFilteredType}
        addMode={addSpotMode}
        onToggleAddMode={() => setAddSpotMode((m) => !m)}
      />
      <div className="flex-1 relative">
        <FishingMap
          spots={spots}
          filteredType={filteredType}
          addMode={addSpotMode}
          onSpotCreated={refreshSpots}
        />
      </div>
    </div>
  );
}
