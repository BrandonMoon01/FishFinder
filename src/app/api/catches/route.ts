import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const spotId = searchParams.get("spotId");
  const speciesId = searchParams.get("speciesId");
  const limit = parseInt(searchParams.get("limit") ?? "50");

  const where: Record<string, unknown> = {};
  if (spotId) where.spotId = spotId;
  if (speciesId) where.speciesId = speciesId;

  const catches = await prisma.catch.findMany({
    where,
    include: {
      species: true,
      spot: { select: { id: true, name: true, type: true } },
    },
    orderBy: { date: "desc" },
    take: limit,
  });

  return NextResponse.json(catches);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { speciesId, spotId, date, weight, length, lure, notes } = body;

  if (!speciesId || !spotId) {
    return NextResponse.json({ error: "speciesId and spotId are required" }, { status: 400 });
  }

  const catchEntry = await prisma.catch.create({
    data: {
      speciesId,
      spotId,
      date: date ? new Date(date) : new Date(),
      weight: weight ?? null,
      length: length ?? null,
      lure: lure ?? null,
      notes: notes ?? null,
    },
    include: { species: true, spot: { select: { id: true, name: true, type: true } } },
  });

  // Auto-create SpotSpecies link if it doesn't exist
  await prisma.spotSpecies.upsert({
    where: { spotId_speciesId: { spotId, speciesId } },
    create: { spotId, speciesId, source: "user_reported", confidence: 1.0 },
    update: {},
  });

  // Update FishDex
  const existing = await prisma.fishDexEntry.findUnique({
    where: { speciesId },
  });

  if (existing) {
    const updateData: Record<string, unknown> = {
      totalCaught: { increment: 1 },
    };
    if (weight && (!existing.personalBestWeight || weight > existing.personalBestWeight)) {
      updateData.personalBestWeight = weight;
    }
    if (length && (!existing.personalBestLength || length > existing.personalBestLength)) {
      updateData.personalBestLength = length;
    }
    await prisma.fishDexEntry.update({
      where: { speciesId },
      data: updateData,
    });
  } else {
    await prisma.fishDexEntry.create({
      data: {
        speciesId,
        firstCaughtDate: catchEntry.date,
        totalCaught: 1,
        personalBestWeight: weight ?? null,
        personalBestLength: length ?? null,
      },
    });
  }

  return NextResponse.json(catchEntry, { status: 201 });
}
