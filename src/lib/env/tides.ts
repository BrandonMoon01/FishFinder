import { TideData, TidePrediction } from "@/types";

interface NOAAStation {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

async function findNearestStation(lat: number, lon: number): Promise<NOAAStation | null> {
  try {
    const res = await fetch(
      "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions",
      { next: { revalidate: 86400 } }
    );

    if (!res.ok) return null;

    const data = await res.json();
    const stations = data?.stations;
    if (!stations?.length) return null;

    let nearest: NOAAStation | null = null;
    let minDist = Infinity;

    for (const s of stations) {
      const dlat = s.lat - lat;
      const dlon = s.lng - lon;
      const dist = dlat * dlat + dlon * dlon;
      if (dist < minDist) {
        minDist = dist;
        nearest = { id: s.id, name: s.name, lat: s.lat, lng: s.lng };
      }
    }

    // Only return if within ~100 miles (~1.5 degrees)
    if (minDist > 2.25) return null;

    return nearest;
  } catch {
    return null;
  }
}

export async function getTideData(lat: number, lon: number): Promise<TideData | null> {
  try {
    const station = await findNearestStation(lat, lon);
    if (!station) return null;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const beginDate = today.toISOString().slice(0, 10).replace(/-/g, "");
    const endDate = tomorrow.toISOString().slice(0, 10).replace(/-/g, "");

    const res = await fetch(
      `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?begin_date=${beginDate}&end_date=${endDate}&station=${station.id}&product=predictions&datum=MLLW&interval=hilo&units=english&time_zone=lst_ldt&application=fishfinder&format=json`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return null;

    const data = await res.json();
    if (!data?.predictions?.length) return null;

    const predictions: TidePrediction[] = data.predictions.map(
      (p: { t: string; v: string; type: string }) => ({
        time: p.t,
        height: parseFloat(p.v),
        type: p.type === "H" ? "H" : "L",
      })
    );

    return { predictions, stationName: station.name };
  } catch {
    return null;
  }
}
