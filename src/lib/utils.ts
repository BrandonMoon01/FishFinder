import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatWeight(weight: number | null): string {
  if (weight === null) return "—";
  return `${weight.toFixed(1)} lbs`;
}

export function formatLength(length: number | null): string {
  if (length === null) return "—";
  return `${length.toFixed(1)} in`;
}

export function getSpotTypeColor(type: string): string {
  switch (type) {
    case "lake":
      return "#3b82f6";
    case "river":
      return "#06b6d4";
    case "pond":
      return "#22c55e";
    case "coastal":
      return "#f97316";
    case "creek":
      return "#0ea5e9";
    case "reservoir":
      return "#8b5cf6";
    default:
      return "#6b7280";
  }
}

export function getSpotTypeLabel(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function getActivityLabel(score: number): "Poor" | "Fair" | "Good" | "Excellent" {
  if (score >= 75) return "Excellent";
  if (score >= 50) return "Good";
  if (score >= 25) return "Fair";
  return "Poor";
}

export function getActivityColor(label: string): string {
  switch (label) {
    case "Excellent":
      return "text-green-500";
    case "Good":
      return "text-blue-500";
    case "Fair":
      return "text-yellow-500";
    case "Poor":
      return "text-red-500";
    default:
      return "text-gray-500";
  }
}
