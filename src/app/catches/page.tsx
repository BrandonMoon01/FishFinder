"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDate, formatWeight, formatLength, getSpotTypeColor } from "@/lib/utils";
import { Fish, PlusCircle, TrendingUp, Award, Hash } from "lucide-react";

interface CatchEntry {
  id: string;
  speciesId: string;
  date: string;
  weight: number | null;
  length: number | null;
  lure: string | null;
  notes: string | null;
  species: { commonName: string };
  spot: { id: string; name: string; type: string };
}

export default function CatchHistoryPage() {
  const [catches, setCatches] = useState<CatchEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/catches?limit=200")
      .then((res) => res.json())
      .then((data) => {
        setCatches(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const totalCatches = catches.length;
  const uniqueSpecies = new Set(catches.map((c) => c.speciesId)).size;
  const biggestCatch = catches.reduce<CatchEntry | null>((max, c) => {
    if (!c.weight) return max;
    if (!max || !max.weight || c.weight > max.weight) return c;
    return max;
  }, null);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Fish className="h-6 w-6 text-primary" />
          Catch History
        </h1>
        <Link
          href="/catches/new"
          className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Log Catch
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <Hash className="mx-auto mb-1 h-5 w-5 text-primary" />
          <div className="text-2xl font-bold">{totalCatches}</div>
          <div className="text-xs text-muted-foreground">Total Catches</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <TrendingUp className="mx-auto mb-1 h-5 w-5 text-green-500" />
          <div className="text-2xl font-bold">{uniqueSpecies}</div>
          <div className="text-xs text-muted-foreground">Unique Species</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <Award className="mx-auto mb-1 h-5 w-5 text-yellow-500" />
          <div className="text-2xl font-bold">
            {biggestCatch?.weight ? `${biggestCatch.weight} lbs` : "—"}
          </div>
          <div className="text-xs text-muted-foreground">
            Biggest
            {biggestCatch?.species ? ` (${biggestCatch.species.commonName})` : ""}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center text-muted-foreground py-12">
          Loading catches...
        </div>
      ) : catches.length === 0 ? (
        <div className="text-center py-12">
          <Fish className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
          <h2 className="text-lg font-semibold mb-1">No catches yet</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Start logging your catches to track your fishing journey.
          </p>
          <Link
            href="/catches/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <PlusCircle className="h-4 w-4" />
            Log Your First Catch
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {catches.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/50"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{c.species.commonName}</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
                    style={{ backgroundColor: getSpotTypeColor(c.spot.type) }}
                  >
                    {c.spot.name}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {formatDate(c.date)}
                  {c.lure && ` · ${c.lure}`}
                  {c.notes && ` · ${c.notes}`}
                </div>
              </div>
              <div className="text-right ml-4">
                <div className="font-medium">{formatWeight(c.weight)}</div>
                <div className="text-xs text-muted-foreground">
                  {formatLength(c.length)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
