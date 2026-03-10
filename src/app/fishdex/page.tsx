"use client";

import { useEffect, useState } from "react";
import { formatDate, formatWeight, formatLength } from "@/lib/utils";
import { BookOpen, Trophy, Fish, Award, Star, Target, Zap } from "lucide-react";

interface FishDexEntry {
  id: string;
  speciesId: string;
  firstCaughtDate: string;
  totalCaught: number;
  personalBestWeight: number | null;
  personalBestLength: number | null;
  species: {
    id: string;
    commonName: string;
    scientificName: string | null;
    description: string | null;
    avgWeight: number | null;
    avgLength: number | null;
  };
}

interface FishDexData {
  entries: FishDexEntry[];
  totalSpecies: number;
  discoveredSpecies: number;
  totalCatches: number;
}

interface AllSpecies {
  id: string;
  commonName: string;
  scientificName: string | null;
  description: string | null;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  unlocked: boolean;
}

function getAchievements(data: FishDexData): Achievement[] {
  return [
    {
      id: "first_catch",
      name: "First Catch",
      description: "Log your first catch",
      icon: Fish,
      unlocked: data.totalCatches >= 1,
    },
    {
      id: "five_species",
      name: "Explorer",
      description: "Catch 5 different species",
      icon: Target,
      unlocked: data.discoveredSpecies >= 5,
    },
    {
      id: "ten_species",
      name: "10 Species Club",
      description: "Catch 10 different species",
      icon: Star,
      unlocked: data.discoveredSpecies >= 10,
    },
    {
      id: "twenty_catches",
      name: "Dedicated Angler",
      description: "Log 20 total catches",
      icon: Award,
      unlocked: data.totalCatches >= 20,
    },
    {
      id: "lunker",
      name: "Lunker",
      description: "Catch a fish over 10 lbs",
      icon: Trophy,
      unlocked: data.entries.some(
        (e) => e.personalBestWeight && e.personalBestWeight >= 10
      ),
    },
    {
      id: "half_dex",
      name: "Halfway There",
      description: "Discover 50% of all species",
      icon: Zap,
      unlocked: data.discoveredSpecies >= data.totalSpecies * 0.5,
    },
  ];
}

export default function FishDexPage() {
  const [data, setData] = useState<FishDexData | null>(null);
  const [allSpecies, setAllSpecies] = useState<AllSpecies[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/fishdex").then((r) => r.json()),
      fetch("/api/species").then((r) => r.json()),
    ])
      .then(([fishdexData, speciesData]) => {
        setData(fishdexData);
        setAllSpecies(speciesData);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  if (isLoading || !data) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center">
        <div className="text-muted-foreground">Loading FishDex...</div>
      </div>
    );
  }

  const discoveredIds = new Set(data.entries.map((e) => e.speciesId));
  const achievements = getAchievements(data);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold flex items-center gap-2">
        <BookOpen className="h-6 w-6 text-primary" />
        FishDex
      </h1>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <div className="text-2xl font-bold text-primary">
            {data.discoveredSpecies}
            <span className="text-sm font-normal text-muted-foreground">
              /{data.totalSpecies}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">Species Discovered</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <div className="text-2xl font-bold">{data.totalCatches}</div>
          <div className="text-xs text-muted-foreground">Total Catches</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <div className="text-2xl font-bold">
            {Math.round((data.discoveredSpecies / data.totalSpecies) * 100)}%
          </div>
          <div className="text-xs text-muted-foreground">Completion</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <div className="text-2xl font-bold text-yellow-500">
            {unlockedCount}
            <span className="text-sm font-normal text-muted-foreground">
              /{achievements.length}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">Achievements</div>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">Achievements</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`rounded-lg border p-3 text-center transition-colors ${
                a.unlocked
                  ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-950/20"
                  : "border-border bg-muted/50 opacity-50"
              }`}
            >
              <a.icon
                className={`mx-auto mb-1 h-6 w-6 ${
                  a.unlocked ? "text-yellow-500" : "text-muted-foreground"
                }`}
              />
              <div className="text-xs font-semibold">{a.name}</div>
              <div className="text-[10px] text-muted-foreground">
                {a.description}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">All Species</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {allSpecies.map((species) => {
            const entry = data.entries.find(
              (e) => e.speciesId === species.id
            );
            const discovered = discoveredIds.has(species.id);

            return (
              <div
                key={species.id}
                className={`rounded-lg border p-3 transition-colors ${
                  discovered
                    ? "border-primary/30 bg-card"
                    : "border-border bg-muted/30"
                }`}
              >
                <div className="mb-2 flex h-12 items-center justify-center">
                  {discovered ? (
                    <span className="text-4xl">🐟</span>
                  ) : (
                    <span className="text-4xl grayscale opacity-30">🐟</span>
                  )}
                </div>
                <div
                  className={`text-sm font-medium text-center ${
                    discovered ? "" : "text-muted-foreground"
                  }`}
                >
                  {discovered ? species.commonName : "???"}
                </div>
                {discovered && species.scientificName && (
                  <div className="text-[10px] italic text-muted-foreground text-center">
                    {species.scientificName}
                  </div>
                )}
                {entry && (
                  <div className="mt-2 space-y-0.5 text-center">
                    <div className="text-xs text-muted-foreground">
                      Caught:{" "}
                      <span className="font-medium text-foreground">
                        {entry.totalCaught}x
                      </span>
                    </div>
                    {entry.personalBestWeight && (
                      <div className="text-xs text-muted-foreground">
                        PB: {formatWeight(entry.personalBestWeight)}
                        {entry.personalBestLength
                          ? ` / ${formatLength(entry.personalBestLength)}`
                          : ""}
                      </div>
                    )}
                    <div className="text-[10px] text-muted-foreground">
                      First: {formatDate(entry.firstCaughtDate)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
