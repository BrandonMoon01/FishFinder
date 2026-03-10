import { WaterData } from "@/types";

// USGS parameter codes
const PARAM_WATER_TEMP = "00010"; // Temperature, water, degrees Celsius
const PARAM_DISSOLVED_O2 = "00300"; // Dissolved oxygen, mg/L
const PARAM_DISCHARGE = "00060"; // Discharge, cubic feet per second

export async function getWaterData(lat: number, lon: number): Promise<WaterData | null> {
  try {
    const bbox = `${lon - 0.5},${lat - 0.5},${lon + 0.5},${lat + 0.5}`;
    const parameterCd = [PARAM_WATER_TEMP, PARAM_DISSOLVED_O2, PARAM_DISCHARGE].join(",");

    const res = await fetch(
      `https://waterservices.usgs.gov/nwis/iv/?format=json&bBox=${bbox}&parameterCd=${parameterCd}&siteStatus=active`,
      { next: { revalidate: 1800 } }
    );

    if (!res.ok) return null;

    const data = await res.json();
    const timeSeries = data?.value?.timeSeries;

    if (!timeSeries || timeSeries.length === 0) return null;

    let temperature: number | null = null;
    let dissolvedOxygen: number | null = null;
    let flowRate: number | null = null;
    let stationName: string | null = null;

    for (const series of timeSeries) {
      const paramCode = series.variable?.variableCode?.[0]?.value;
      const value = parseFloat(series.values?.[0]?.value?.[0]?.value);

      if (!stationName) {
        stationName = series.sourceInfo?.siteName ?? null;
      }

      if (isNaN(value) || value < 0) continue;

      switch (paramCode) {
        case PARAM_WATER_TEMP:
          temperature = (value * 9) / 5 + 32; // C to F
          break;
        case PARAM_DISSOLVED_O2:
          dissolvedOxygen = value;
          break;
        case PARAM_DISCHARGE:
          flowRate = value;
          break;
      }
    }

    if (temperature === null && dissolvedOxygen === null && flowRate === null) {
      return null;
    }

    return { temperature, dissolvedOxygen, flowRate, stationName };
  } catch {
    return null;
  }
}
