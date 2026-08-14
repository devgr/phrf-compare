export type RatingBase = 480 | 550 | 600;

export interface RaceInput {
  id: string;
  ratingA: string;
  elapsedA: string;
  ratingB: string;
  elapsedB: string;
  ratingBase: RatingBase;
  notes: string;
}

export function createEmptyRace(): RaceInput {
  return {
    id: crypto.randomUUID(),
    ratingA: "",
    elapsedA: "",
    ratingB: "",
    elapsedB: "",
    ratingBase: 550,
    notes: "",
  };
}
