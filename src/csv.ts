import { computeRace } from "./phrf";
import type { RaceInput } from "./types";

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function racesToCsv(races: RaceInput[]): string {
  const headers = [
    "Rating A",
    "Elapsed A",
    "Rating B",
    "Elapsed B",
    "Rating Base",
    "Notes",
    "Calculated Rating A",
    "Calculated Rating B",
    "Diff A (calc - actual)",
    "Diff B (calc - actual)",
  ];

  const rows = races.map((race) => {
    const computed = computeRace(race);
    return [
      race.ratingA,
      race.elapsedA,
      race.ratingB,
      race.elapsedB,
      String(race.ratingBase),
      race.notes,
      computed.calculatedRatingA === null ? "" : String(computed.calculatedRatingA),
      computed.calculatedRatingB === null ? "" : String(computed.calculatedRatingB),
      computed.diffA === null ? "" : String(computed.diffA),
      computed.diffB === null ? "" : String(computed.diffB),
    ].map(csvEscape);
  });

  return [headers, ...rows].map((row) => row.join(",")).join("\n");
}

export function downloadTextFile(filename: string, contents: string, mimeType: string): void {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
