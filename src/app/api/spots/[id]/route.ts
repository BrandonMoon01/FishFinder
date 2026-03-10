import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const spot = await prisma.fishingSpot.findUnique({
    where: { id },
    include: {
      species: { include: { species: true } },
      catches: {
        include: { species: true },
        orderBy: { date: "desc" },
        take: 10,
      },
    },
  });

  if (!spot) {
    return NextResponse.json({ error: "Spot not found" }, { status: 404 });
  }

  return NextResponse.json(spot);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const spot = await prisma.fishingSpot.update({
    where: { id },
    data: body,
    include: { species: { include: { species: true } } },
  });

  return NextResponse.json(spot);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.fishingSpot.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
