"use client";

import { useEffect, useState } from "react";
import { SpotType } from "@/types";
import { getSpotTypeLabel } from "@/lib/utils";

type SpotFormType = SpotType;

interface AddSpotModalProps {
  lat: number;
  lon: number;
  onClose: () => void;
  onCreated: (spot: any) => void;
}

interface ReverseGeoResult {
  address?: {
    state?: string;
    county?: string;
  };
}

async function reverseGeocode(
  lat: number,
  lon: number
): Promise<{ state: string | null; county: string | null }> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "FishFinder/1.0 (https://example.com)",
      },
    });
    if (!res.ok) return { state: null, county: null };
    const data = (await res.json()) as ReverseGeoResult;
    return {
      state: data.address?.state ?? null,
      county: data.address?.county ?? null,
    };
  } catch {
    return { state: null, county: null };
  }
}

const SPOT_TYPES: SpotFormType[] = [
  "lake",
  "river",
  "pond",
  "coastal",
  "creek",
  "reservoir",
];

export function AddSpotModal({ lat, lon, onClose, onCreated }: AddSpotModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<SpotFormType>("pond");
  const [description, setDescription] = useState("");
  const [state, setState] = useState("");
  const [county, setCounty] = useState("");
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await reverseGeocode(lat, lon);
      if (!cancelled) {
        if (result.state) setState(result.state);
        if (result.county) setCounty(result.county);
        setGeoLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [lat, lon]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/spots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          type,
          latitude: lat,
          longitude: lon,
          description: description.trim() || null,
          state: state.trim() || null,
          county: county.trim() || null,
        }),
      });
      if (!res.ok) {
        throw new Error("Failed to create spot");
      }
      const spot = await res.json();
      onCreated(spot);
      onClose();
    } catch {
      setError("Failed to create spot. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-4 shadow-lg">
        <h2 className="mb-3 text-lg font-semibold">Add Fishing Spot</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>
              Lat:{" "}
              <span className="font-mono text-foreground">
                {lat.toFixed(5)}
              </span>
            </div>
            <div>
              Lon:{" "}
              <span className="font-mono text-foreground">
                {lon.toFixed(5)}
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Name <span className="text-destructive">*</span>
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Neighborhood Pond, Hidden Creek..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as SpotFormType)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {SPOT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {getSpotTypeLabel(t)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Optional notes about access, cover, typical species..."
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-sm font-medium">State</label>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder={geoLoading ? "Looking up..." : "State"}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">County</label>
              <input
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                placeholder={geoLoading ? "Looking up..." : "County"}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Spot"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

