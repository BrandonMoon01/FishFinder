"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { Suspense } from "react";

interface SpeciesOption {
  id: string;
  commonName: string;
}

interface SpotOption {
  id: string;
  name: string;
  type: string;
}

function CatchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedSpotId = searchParams.get("spotId") ?? "";

  const [species, setSpecies] = useState<SpeciesOption[]>([]);
  const [spots, setSpots] = useState<SpotOption[]>([]);
  const [speciesId, setSpeciesId] = useState("");
  const [spotId, setSpotId] = useState(preselectedSpotId);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [weight, setWeight] = useState("");
  const [length, setLength] = useState("");
  const [lure, setLure] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/species")
      .then((res) => res.json())
      .then(setSpecies)
      .catch(() => {});
    fetch("/api/spots")
      .then((res) => res.json())
      .then(setSpots)
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!speciesId || !spotId) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/catches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          speciesId,
          spotId,
          date,
          weight: weight ? parseFloat(weight) : null,
          length: length ? parseFloat(length) : null,
          lure: lure || null,
          notes: notes || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to log catch");
      router.push("/catches");
    } catch {
      setError("Failed to log catch. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Fishing Spot <span className="text-destructive">*</span>
        </label>
        <select
          value={spotId}
          onChange={(e) => setSpotId(e.target.value)}
          required
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select a spot...</option>
          {spots.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.type})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Species <span className="text-destructive">*</span>
        </label>
        <select
          value={speciesId}
          onChange={(e) => setSpeciesId(e.target.value)}
          required
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select a species...</option>
          {species.map((s) => (
            <option key={s.id} value={s.id}>
              {s.commonName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Weight (lbs)
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 4.5"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Length (in)
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            placeholder="e.g. 18.0"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Lure / Bait</label>
        <input
          type="text"
          value={lure}
          onChange={(e) => setLure(e.target.value)}
          placeholder="e.g. Texas-rigged worm, live shiner..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Weather, technique, conditions..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !speciesId || !spotId}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Check className="h-4 w-4" />
        )}
        {submitting ? "Logging..." : "Log Catch"}
      </button>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}

export default function NewCatchPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <Link
        href="/catches"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to catches
      </Link>

      <h1 className="mb-6 text-2xl font-bold">Log a Catch</h1>

      <Suspense
        fallback={
          <div className="text-muted-foreground text-sm">Loading form...</div>
        }
      >
        <CatchForm />
      </Suspense>
    </div>
  );
}
