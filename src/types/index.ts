export type SpotType = "lake" | "river" | "pond" | "coastal" | "creek" | "reservoir";

export interface FishingSpotWithRelations {
  id: string;
  name: string;
  type: SpotType;
  latitude: number;
  longitude: number;
  description: string | null;
  state: string | null;
  county: string | null;
  imageUrl: string | null;
  createdAt: Date;
  species: SpotSpeciesWithSpecies[];
  catches: CatchWithRelations[];
}

export interface SpotSpeciesWithSpecies {
  id: string;
  spotId: string;
  speciesId: string;
  source: string;
  confidence: number;
  species: SpeciesData;
}

export interface SpeciesData {
  id: string;
  commonName: string;
  scientificName: string | null;
  imageUrl: string | null;
  description: string | null;
  avgWeight: number | null;
  avgLength: number | null;
}

export interface CatchWithRelations {
  id: string;
  speciesId: string;
  spotId: string;
  date: string;
  weight: number | null;
  length: number | null;
  lure: string | null;
  notes: string | null;
  imageUrl: string | null;
  createdAt: string;
  species: SpeciesData;
  spot: {
    id: string;
    name: string;
    type: string;
  };
}

export interface FishDexEntryWithSpecies {
  id: string;
  speciesId: string;
  firstCaughtDate: string;
  totalCaught: number;
  personalBestWeight: number | null;
  personalBestLength: number | null;
  species: SpeciesData;
}

export interface EnvironmentalData {
  weather: WeatherData | null;
  water: WaterData | null;
  tides: TideData | null;
  moon: MoonData;
  activityScore: ActivityScore;
}

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  description: string;
  icon: string;
  precipitation: number;
}

export interface WaterData {
  temperature: number | null;
  dissolvedOxygen: number | null;
  flowRate: number | null;
  stationName: string | null;
}

export interface TideData {
  predictions: TidePrediction[];
  stationName: string | null;
}

export interface TidePrediction {
  time: string;
  height: number;
  type: "H" | "L";
}

export interface MoonData {
  phase: number;
  phaseName: string;
  illumination: number;
  emoji: string;
}

export interface ActivityScore {
  score: number;
  label: "Poor" | "Fair" | "Good" | "Excellent";
  factors: {
    moon: number;
    pressure: number;
    wind: number;
    temperature: number;
    timeOfDay: number;
  };
}

export interface CatchFormData {
  speciesId: string;
  spotId: string;
  date: string;
  weight: number | null;
  length: number | null;
  lure: string;
  notes: string;
}

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
};
