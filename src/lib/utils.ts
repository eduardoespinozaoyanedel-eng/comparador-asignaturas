import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function getCongruenceColor(level: number): string {
  if (level >= 80) return "hsl(142 76% 36%)";
  if (level >= 50) return "hsl(45 93% 47%)";
  if (level >= 20) return "hsl(25 95% 53%)";
  return "hsl(0 72% 51%)";
}

export function getDecisionVariant(decision: string): "valida" | "observada" | "novalida" {
  const d = decision?.toUpperCase() || "";
  if (d.includes("VÁLIDA") && !d.includes("NO")) return "valida";
  if (d.includes("OBSERVADA")) return "observada";
  return "novalida";
}
