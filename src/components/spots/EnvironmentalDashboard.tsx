"use client";

import { useEffect, useState } from "react";
import { EnvironmentalData } from "@/types";
import { getActivityColor } from "@/lib/utils";
import {
  Cloud,
  Wind,
  Thermometer,
  Waves,
  Moon,
  Activity,
  Droplets,
  Gauge,
} from "lucide-react";

interface Props {
  lat: number;
  lon: number;
  spotType: string;
}

function Card({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="h-4 w-4" />
        {title}
      </div>
      {children}
    </div>
  );
}

export default function EnvironmentalDashboard({ lat, lon, spotType }: Props) {
  const [data, setData] = useState<EnvironmentalData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/environmental?lat=${lat}&lon=${lon}`)
      .then((res) => res.json())
      .then((envData) => {
        setData(envData);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [lat, lon]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-lg border border-border bg-muted"
          />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const { weather, water, tides, moon, activityScore } = data;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <Card icon={Activity} title="Fish Activity">
        <div className="text-3xl font-bold">
          <span className={getActivityColor(activityScore.label)}>
            {activityScore.score}
          </span>
          <span className="text-sm font-normal text-muted-foreground">
            /100
          </span>
        </div>
        <div
          className={`text-sm font-semibold ${getActivityColor(activityScore.label)}`}
        >
          {activityScore.label}
        </div>
      </Card>

      {weather && (
        <Card icon={Cloud} title="Weather">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{weather.icon}</span>
            <div>
              <div className="text-2xl font-bold">
                {Math.round(weather.temperature)}°F
              </div>
              <div className="text-xs text-muted-foreground">
                {weather.description}
              </div>
            </div>
          </div>
        </Card>
      )}

      {weather && (
        <Card icon={Wind} title="Wind">
          <div className="text-2xl font-bold">
            {Math.round(weather.windSpeed)} mph
          </div>
          <div className="text-xs text-muted-foreground">
            Direction: {Math.round(weather.windDirection)}°
          </div>
        </Card>
      )}

      {weather && (
        <Card icon={Gauge} title="Pressure">
          <div className="text-2xl font-bold">
            {Math.round(weather.pressure)}
          </div>
          <div className="text-xs text-muted-foreground">hPa</div>
        </Card>
      )}

      {water && water.temperature !== null && (
        <Card icon={Thermometer} title="Water Temp">
          <div className="text-2xl font-bold">
            {Math.round(water.temperature)}°F
          </div>
          {water.stationName && (
            <div className="text-xs text-muted-foreground truncate">
              {water.stationName}
            </div>
          )}
        </Card>
      )}

      {water && water.dissolvedOxygen !== null && (
        <Card icon={Droplets} title="Dissolved O₂">
          <div className="text-2xl font-bold">
            {water.dissolvedOxygen.toFixed(1)}
          </div>
          <div className="text-xs text-muted-foreground">mg/L</div>
        </Card>
      )}

      <Card icon={Moon} title="Moon Phase">
        <div className="flex items-center gap-2">
          <span className="text-3xl">{moon.emoji}</span>
          <div>
            <div className="text-sm font-semibold">{moon.phaseName}</div>
            <div className="text-xs text-muted-foreground">
              {Math.round(moon.illumination * 100)}% illuminated
            </div>
          </div>
        </div>
      </Card>

      {spotType === "coastal" && tides && tides.predictions.length > 0 && (
        <Card icon={Waves} title="Tides">
          <div className="space-y-1">
            {tides.predictions.slice(0, 4).map((p, i) => (
              <div key={i} className="flex justify-between text-xs">
                <span
                  className={
                    p.type === "H" ? "text-blue-500" : "text-cyan-600"
                  }
                >
                  {p.type === "H" ? "▲ High" : "▼ Low"}
                </span>
                <span className="font-medium">{p.height.toFixed(1)} ft</span>
                <span className="text-muted-foreground">
                  {new Date(p.time).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
          {tides.stationName && (
            <div className="mt-1 text-[10px] text-muted-foreground truncate">
              {tides.stationName}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
