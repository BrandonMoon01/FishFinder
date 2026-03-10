"use client";

import { getSpotTypeColor, getSpotTypeLabel } from "@/lib/utils";
import Link from "next/link";
import { Search, Filter, MapPin } from "lucide-react";

const SPOT_TYPES = ["lake", "river", "pond", "coastal", "creek", "reservoir"] as const;

interface SpotData {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  species: { species: { commonName: string } }[];
  _count: { catches: number };
}

interface MapSidebarProps {
  spots: SpotData[];
  search: string;
  onSearchChange: (value: string) => void;
  filteredType: string | null;
  onFilterChange: (type: string | null) => void;
  addMode: boolean;
  onToggleAddMode: () => void;
}

export default function MapSidebar({
  spots,
  search,
  onSearchChange,
  filteredType,
  onFilterChange,
  addMode,
  onToggleAddMode,
}: MapSidebarProps) {
  const filtered = spots.filter((s) => {
    const matchesType = !filteredType || s.type === filteredType;
    const matchesSearch =
      !search || s.name.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="flex h-full w-80 flex-col border-r border-border bg-card">
      <div className="border-b border-border p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <MapPin className="h-5 w-5 text-primary" />
            Fishing Spots
          </h2>
          <button
            type="button"
            onClick={onToggleAddMode}
            className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
              addMode
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground hover:bg-accent"
            }`}
          >
            {addMode ? "Click map to add…" : "Add Spot"}
          </button>
        </div>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search spots..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => onFilterChange(null)}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              !filteredType
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-accent"
            }`}
          >
            <Filter className="h-3 w-3" />
            All
          </button>
          {SPOT_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => onFilterChange(filteredType === type ? null : type)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                filteredType === type
                  ? "text-white"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }`}
              style={
                filteredType === type
                  ? { backgroundColor: getSpotTypeColor(type) }
                  : undefined
              }
            >
              {getSpotTypeLabel(type)}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No spots found
          </div>
        ) : (
          filtered.map((spot) => (
            <Link
              key={spot.id}
              href={`/spots/${spot.id}`}
              className="block border-b border-border p-3 transition-colors hover:bg-accent"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-sm">{spot.name}</h3>
                  <span
                    className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
                    style={{ backgroundColor: getSpotTypeColor(spot.type) }}
                  >
                    {getSpotTypeLabel(spot.type)}
                  </span>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <div>{spot.species.length} species</div>
                  <div>{spot._count.catches} catches</div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
