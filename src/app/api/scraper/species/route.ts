import { prisma } from "@/lib/prisma";
import { scrapeRedditForSpecies } from "@/lib/scraper/reddit";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { spotId, locationName } = body;

  if (!spotId || !locationName) {
    return NextResponse.json(
      { error: "spotId and locationName are required" },
      { status: 400 }
    );
  }

  const scraped = await scrapeRedditForSpecies(locationName);

  const results = [];

  for (const item of scraped) {
    const species = await prisma.species.findUnique({
      where: { commonName: item.commonName },
    });

    if (!species) continue;

    const existing = await prisma.spotSpecies.findUnique({
      where: { spotId_speciesId: { spotId, speciesId: species.id } },
    });

    if (!existing) {
      const created = await prisma.spotSpecies.create({
        data: {
          spotId,
          speciesId: species.id,
          source: "reddit",
          confidence: item.confidence,
        },
        include: { species: true },
      });
      results.push(created);
    }
  }

  return NextResponse.json({
    scraped: scraped.length,
    added: results.length,
    species: results,
  });
}
