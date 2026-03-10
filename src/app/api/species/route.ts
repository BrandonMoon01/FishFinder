import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { commonName: { contains: search } },
      { scientificName: { contains: search } },
    ];
  }

  const species = await prisma.species.findMany({
    where,
    orderBy: { commonName: "asc" },
  });

  return NextResponse.json(species);
}
