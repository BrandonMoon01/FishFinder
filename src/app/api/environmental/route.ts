import { NextRequest, NextResponse } from "next/server";
import { getWeather } from "@/lib/env/weather";
import { getWaterData } from "@/lib/env/water";
import { getTideData } from "@/lib/env/tides";
import { getMoonData } from "@/lib/env/moon";
import { calculateActivityScore } from "@/lib/env/activity-score";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") ?? "0");
  const lon = parseFloat(searchParams.get("lon") ?? "0");

  if (!lat && !lon) {
    return NextResponse.json({ error: "lat and lon are required" }, { status: 400 });
  }

  const [weather, water, tides] = await Promise.all([
    getWeather(lat, lon),
    getWaterData(lat, lon),
    getTideData(lat, lon),
  ]);

  const moon = getMoonData(lat, lon);
  const activityScore = calculateActivityScore(weather, moon);

  return NextResponse.json({
    weather,
    water,
    tides,
    moon,
    activityScore,
  });
}
