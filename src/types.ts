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

export interface SavedRace {
  ratingA: string;
  elapsedA: string;
  ratingB: string;
  elapsedB: string;
  ratingBase: RatingBase;
  notes: string;
}

export function toSavedRace(race: RaceInput): SavedRace {
  return {
    ratingA: race.ratingA,
    elapsedA: race.elapsedA,
    ratingB: race.ratingB,
    elapsedB: race.elapsedB,
    ratingBase: race.ratingBase,
    notes: race.notes,
  };
}

export function fromSavedRace(saved: Partial<SavedRace>): RaceInput {
  const base = saved.ratingBase;
  const ratingBase: RatingBase = base === 480 || base === 600 ? base : 550;
  return {
    id: crypto.randomUUID(),
    ratingA: typeof saved.ratingA === "string" ? saved.ratingA : "",
    elapsedA: typeof saved.elapsedA === "string" ? saved.elapsedA : "",
    ratingB: typeof saved.ratingB === "string" ? saved.ratingB : "",
    elapsedB: typeof saved.elapsedB === "string" ? saved.elapsedB : "",
    ratingBase,
    notes: typeof saved.notes === "string" ? saved.notes : "",
  };
}
