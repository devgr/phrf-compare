import type { RaceComputed } from "./phrf";
import type { RaceInput, RatingBase } from "./types";
import { XIcon } from "./icons";

interface RaceCardProps {
  race: RaceInput;
  index: number;
  computed: RaceComputed;
  onChange: (id: string, patch: Partial<RaceInput>) => void;
  onDelete: (id: string) => void;
}

function formatNumber(value: number | null): string {
  return value === null ? "—" : String(value);
}

export function RaceCard({ race, index, computed, onChange, onDelete }: RaceCardProps) {
  const idFor = (field: string) => `${field}-${race.id}`;

  return (
    <div className="race-card">
      <div className="race-card-header">
        <h3>Race {index + 1}</h3>
        <button
          type="button"
          className="icon-button delete-button"
          aria-label={`Delete race ${index + 1}`}
          title={`Delete race ${index + 1}`}
          onClick={() => onDelete(race.id)}
        >
          <XIcon />
        </button>
      </div>

      <div className="race-fields">
        <div className="field field-a">
          <label htmlFor={idFor("ratingA")}>Rating A</label>
          <input
            id={idFor("ratingA")}
            type="text"
            inputMode="decimal"
            value={race.ratingA}
            onChange={(e) => onChange(race.id, { ratingA: e.target.value })}
          />
        </div>
        <div className="field field-a">
          <label htmlFor={idFor("elapsedA")}>Elapsed A</label>
          <input
            id={idFor("elapsedA")}
            type="text"
            placeholder="H:M:S or seconds"
            value={race.elapsedA}
            onChange={(e) => onChange(race.id, { elapsedA: e.target.value })}
          />
        </div>
        <div className="field field-b">
          <label htmlFor={idFor("ratingB")}>Rating B</label>
          <input
            id={idFor("ratingB")}
            type="text"
            inputMode="decimal"
            value={race.ratingB}
            onChange={(e) => onChange(race.id, { ratingB: e.target.value })}
          />
        </div>
        <div className="field field-b">
          <label htmlFor={idFor("elapsedB")}>Elapsed B</label>
          <input
            id={idFor("elapsedB")}
            type="text"
            placeholder="H:M:S or seconds"
            value={race.elapsedB}
            onChange={(e) => onChange(race.id, { elapsedB: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor={idFor("ratingBase")}>Rating Base</label>
          <select
            id={idFor("ratingBase")}
            value={race.ratingBase}
            onChange={(e) => onChange(race.id, { ratingBase: Number(e.target.value) as RatingBase })}
          >
            <option value={480}>480</option>
            <option value={550}>550</option>
            <option value={600}>600</option>
          </select>
        </div>
      </div>

      <div className="race-results">
        <div className="result-group">
          <div className="result">
            <span>Calculated Rating A</span>
            <strong>{formatNumber(computed.calculatedRatingA)}</strong>
          </div>
          <div className="result">
            <span>Diff A (calc − actual)</span>
            <strong>{formatNumber(computed.diffA)}</strong>
          </div>
        </div>
        <div className="result-group boat-b">
          <div className="result">
            <span>Calculated Rating B</span>
            <strong>{formatNumber(computed.calculatedRatingB)}</strong>
          </div>
          <div className="result">
            <span>Diff B (calc − actual)</span>
            <strong>{formatNumber(computed.diffB)}</strong>
          </div>
        </div>
      </div>

      <div className="field notes-field">
        <label htmlFor={idFor("notes")}>Notes</label>
        <input
          id={idFor("notes")}
          type="text"
          value={race.notes}
          onChange={(e) => onChange(race.id, { notes: e.target.value })}
        />
      </div>
    </div>
  );
}
