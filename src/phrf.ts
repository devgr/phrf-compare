import type { RaceInput } from "./types";

export interface RaceComputed {
  calculatedRatingA: number | null;
  calculatedRatingB: number | null;
  diffA: number | null;
  diffB: number | null;
}

/**
 * Parses an elapsed time string, inferring the format from the number of colons:
 * "H:M:S", "M:S", or a plain count of seconds.
 */
export function parseElapsedSeconds(input: string): number | null {
  const trimmed = input.trim();
  if (trimmed === "") return null;

  const parts = trimmed.split(":");
  if (parts.some((p) => p.trim() === "")) return null;
  const numbers = parts.map(Number);
  if (numbers.some((n) => Number.isNaN(n))) return null;

  let seconds: number;
  if (numbers.length === 1) {
    seconds = numbers[0];
  } else if (numbers.length === 2) {
    const [m, s] = numbers;
    seconds = m * 60 + s;
  } else if (numbers.length === 3) {
    const [h, m, s] = numbers;
    seconds = h * 3600 + m * 60 + s;
  } else {
    return null;
  }

  return seconds;
}

export function computeRace(race: RaceInput): RaceComputed {
  const empty: RaceComputed = {
    calculatedRatingA: null,
    calculatedRatingB: null,
    diffA: null,
    diffB: null,
  };

  if (
    race.ratingA.trim() === "" ||
    race.ratingB.trim() === "" ||
    race.elapsedA.trim() === "" ||
    race.elapsedB.trim() === ""
  ) {
    return empty;
  }

  const ratingA = Number(race.ratingA);
  const ratingB = Number(race.ratingB);
  const elapsedA = parseElapsedSeconds(race.elapsedA);
  const elapsedB = parseElapsedSeconds(race.elapsedB);
  const base = race.ratingBase;

  if (
    Number.isNaN(ratingA) ||
    Number.isNaN(ratingB) ||
    elapsedA === null ||
    elapsedB === null ||
    elapsedA <= 0 ||
    elapsedB <= 0
  ) {
    return empty;
  }

  const calculatedRatingA = Math.round((elapsedA * (ratingB + base)) / elapsedB - base);
  const calculatedRatingB = Math.round((elapsedB * (ratingA + base)) / elapsedA - base);

  return {
    calculatedRatingA,
    calculatedRatingB,
    diffA: calculatedRatingA - ratingA,
    diffB: calculatedRatingB - ratingB,
  };
}

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return quantile(sorted, 0.5);
}

/** Filters out statistical outliers using the 1.5 * IQR rule. */
export function removeOutliers(values: number[]): number[] {
  if (values.length < 4) return values;
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lower = q1 - 1.5 * iqr;
  const upper = q3 + 1.5 * iqr;
  return values.filter((v) => v >= lower && v <= upper);
}
