import SunCalc from "suncalc";
import { MoonData } from "@/types";

const PHASE_NAMES: { max: number; name: string; emoji: string }[] = [
  { max: 0.03, name: "New Moon", emoji: "🌑" },
  { max: 0.22, name: "Waxing Crescent", emoji: "🌒" },
  { max: 0.28, name: "First Quarter", emoji: "🌓" },
  { max: 0.47, name: "Waxing Gibbous", emoji: "🌔" },
  { max: 0.53, name: "Full Moon", emoji: "🌕" },
  { max: 0.72, name: "Waning Gibbous", emoji: "🌖" },
  { max: 0.78, name: "Last Quarter", emoji: "🌗" },
  { max: 0.97, name: "Waning Crescent", emoji: "🌘" },
  { max: 1.0, name: "New Moon", emoji: "🌑" },
];

export function getMoonData(_lat: number, _lon: number): MoonData {
  const now = new Date();
  const illumination = SunCalc.getMoonIllumination(now);
  const phase = illumination.phase;

  const entry = PHASE_NAMES.find((p) => phase <= p.max) ?? PHASE_NAMES[0];

  return {
    phase,
    phaseName: entry.name,
    illumination: illumination.fraction,
    emoji: entry.emoji,
  };
}
