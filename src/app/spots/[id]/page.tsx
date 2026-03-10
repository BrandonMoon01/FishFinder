"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import EnvironmentalDashboard from "@/components/spots/EnvironmentalDashboard";
import {
  getSpotTypeColor,
  getSpotTypeLabel,
  formatDate,
  formatWeight,
  formatLength,
} from "@/lib/utils";
import { ArrowLeft, MapPin, Fish, PlusCircle } from "lucide-react";

interface SpotDetail {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  description: string | null;
  state: string | null;
  county: string | null;
  species: {
    id: string;
    source: string;
    confidence: number;
    species: { commonName: string; scientificName: string | null };
  }[];
  catches: {
    id: string;
    date: string;
    weight: number | null;
    length: number | null;
    lure: string | null;
    species: { commonName: string };
  }[];
}

export default function SpotDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [spot, setSpot] = useState<SpotDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/spots/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setSpot(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center">
        <div className="text-muted-foreground">Loading spot details...</div>
      </div>
    );
  }

  if (!spot) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Spot not found</h2>
          <Link href="/" className="text-primary hover:underline">
            Back to map
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to map
      </Link>

      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">{spot.name}</h1>
          <span
            className="rounded-full px-3 py-1 text-xs font-medium text-white"
            style={{ backgroundColor: getSpotTypeColor(spot.type) }}
          >
            {getSpotTypeLabel(spot.type)}
          </span>
        </div>
        {spot.description && (
          <p className="text-muted-foreground mb-1">{spot.description}</p>
        )}
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          {spot.state &&
            `${spot.county ? `${spot.county}, ` : ""}${spot.state}`}
          <span className="ml-2 text-xs">
            ({spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)})
          </span>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-xl font-semibold">Conditions</h2>
        <EnvironmentalDashboard
          lat={spot.latitude}
          lon={spot.longitude}
          spotType={spot.type}
        />
      </section>

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Fish className="h-5 w-5 text-primary" />
            Known Species ({spot.species.length})
          </h2>
        </div>
        {spot.species.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No species recorded yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {spot.species.map((ss) => (
              <div
                key={ss.id}
                className="rounded-lg border border-border bg-card p-3"
              >
                <div className="font-medium text-sm">
                  {ss.species.commonName}
                </div>
                {ss.species.scientificName && (
                  <div className="text-xs italic text-muted-foreground">
                    {ss.species.scientificName}
                  </div>
                )}
                <div className="mt-1 text-[10px] text-muted-foreground">
                  Source: {ss.source.replace("_", " ")}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent Catches</h2>
          <Link
            href={`/catches/new?spotId=${spot.id}`}
            className="flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Log Catch
          </Link>
        </div>
        {spot.catches.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No catches logged yet.{" "}
            <Link
              href={`/catches/new?spotId=${spot.id}`}
              className="text-primary hover:underline"
            >
              Be the first!
            </Link>
          </p>
        ) : (
          <div className="space-y-2">
            {spot.catches.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
              >
                <div>
                  <div className="font-medium text-sm">
                    {c.species.commonName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(c.date)}
                    {c.lure && ` · ${c.lure}`}
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div>{formatWeight(c.weight)}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatLength(c.length)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
