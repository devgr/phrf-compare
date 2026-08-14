import { computeRace } from "./phrf";
import type { RaceInput, RatingBase } from "./types";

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

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * Parses a CSV file previously produced by racesToCsv, keeping only the input
 * columns (Rating A/B, Elapsed A/B, Rating Base, Notes) and ignoring the
 * calculated columns — those get recomputed by the app.
 */
export function racesFromCsv(text: string): RaceInput[] {
  const rows = parseCsvRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));
  if (rows.length === 0) return [];

  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const columnIndex = (name: string) => header.indexOf(name);

  const iRatingA = columnIndex("rating a");
  const iElapsedA = columnIndex("elapsed a");
  const iRatingB = columnIndex("rating b");
  const iElapsedB = columnIndex("elapsed b");
  const iRatingBase = columnIndex("rating base");
  const iNotes = columnIndex("notes");

  const cell = (row: string[], index: number) => (index >= 0 ? row[index] ?? "" : "");

  return rows.slice(1).map((row) => {
    const rawBase = Number(cell(row, iRatingBase));
    const ratingBase: RatingBase = rawBase === 480 || rawBase === 600 ? rawBase : 550;

    return {
      id: crypto.randomUUID(),
      ratingA: cell(row, iRatingA),
      elapsedA: cell(row, iElapsedA),
      ratingB: cell(row, iRatingB),
      elapsedB: cell(row, iElapsedB),
      ratingBase,
      notes: cell(row, iNotes),
    };
  });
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
