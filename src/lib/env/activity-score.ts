import { ActivityScore, WeatherData, MoonData } from "@/types";
import { getActivityLabel } from "@/lib/utils";

function moonScore(moon: MoonData): number {
  // Best near new moon (0) and full moon (0.5)
  const distFromNewOrFull = Math.min(moon.phase, Math.abs(moon.phase - 0.5), 1 - moon.phase);
  return Math.max(0, 100 - distFromNewOrFull * 400);
}

function pressureScore(pressure: number): number {
  // Ideal barometric pressure: 1005-1015 hPa (falling/low = good for fishing)
  if (pressure < 1000) return 60;
  if (pressure < 1010) return 90;
  if (pressure < 1015) return 100;
  if (pressure < 1020) return 75;
  if (pressure < 1030) return 50;
  return 30;
}

function windScore(windSpeed: number): number {
  // 5-15 mph is ideal
  if (windSpeed < 3) return 50;
  if (windSpeed <= 8) return 80;
  if (windSpeed <= 15) return 100;
  if (windSpeed <= 20) return 70;
  if (windSpeed <= 30) return 40;
  return 20;
}

function temperatureScore(tempF: number): number {
  // General sweet spot: 55-75°F for most freshwater species
  if (tempF < 40) return 20;
  if (tempF < 50) return 50;
  if (tempF < 55) return 70;
  if (tempF <= 75) return 100;
  if (tempF <= 85) return 70;
  if (tempF <= 95) return 40;
  return 20;
}

function timeOfDayScore(): number {
  const hour = new Date().getHours();
  // Dawn (5-7) and dusk (17-19) are best
  if ((hour >= 5 && hour <= 7) || (hour >= 17 && hour <= 19)) return 100;
  // Early morning (7-9) and late afternoon (15-17) are good
  if ((hour >= 7 && hour <= 9) || (hour >= 15 && hour <= 17)) return 75;
  // Midday (10-14) is fair
  if (hour >= 10 && hour <= 14) return 40;
  // Night is poor
  return 25;
}

export function calculateActivityScore(
  weather: WeatherData | null,
  moon: MoonData
): ActivityScore {
  const factors = {
    moon: moonScore(moon),
    pressure: weather ? pressureScore(weather.pressure) : 50,
    wind: weather ? windScore(weather.windSpeed) : 50,
    temperature: weather ? temperatureScore(weather.temperature) : 50,
    timeOfDay: timeOfDayScore(),
  };

  const weightedScore =
    factors.moon * 0.25 +
    factors.pressure * 0.25 +
    factors.wind * 0.15 +
    factors.temperature * 0.2 +
    factors.timeOfDay * 0.15;

  const score = Math.round(weightedScore);

  return {
    score,
    label: getActivityLabel(score),
    factors,
  };
}
