import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (type) where.type = type;
  if (search) where.name = { contains: search };

  const spots = await prisma.fishingSpot.findMany({
    where,
    include: {
      species: { include: { species: true } },
      _count: { select: { catches: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(spots);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, type, latitude, longitude, description, state, county } = body;

  if (!name || !type || latitude == null || longitude == null) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const spot = await prisma.fishingSpot.create({
    data: { name, type, latitude, longitude, description, state, county },
    include: { species: { include: { species: true } } },
  });

  return NextResponse.json(spot, { status: 201 });
}
