import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const [entries, allSpecies, totalCatches] = await Promise.all([
    prisma.fishDexEntry.findMany({
      include: { species: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.species.count(),
    prisma.catch.count(),
  ]);

  return NextResponse.json({
    entries,
    totalSpecies: allSpecies,
    discoveredSpecies: entries.length,
    totalCatches,
  });
}
