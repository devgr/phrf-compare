import { mean, median, removeOutliers } from "./phrf";

interface StatisticsProps {
  diffsA: number[];
  diffsB: number[];
  includeOutliers: boolean;
  onIncludeOutliersChange: (value: boolean) => void;
}

function formatStat(value: number | null): string {
  return value === null ? "—" : String(Math.round(value));
}

export function Statistics({ diffsA, diffsB, includeOutliers, onIncludeOutliersChange }: StatisticsProps) {
  const filteredA = includeOutliers ? diffsA : removeOutliers(diffsA);
  const filteredB = includeOutliers ? diffsB : removeOutliers(diffsB);

  return (
    <section className="statistics">
      <h2>Statistics</h2>
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={includeOutliers}
          onChange={(e) => onIncludeOutliersChange(e.target.checked)}
        />
        Include Outliers
      </label>

      <table className="statistics-table">
        <thead>
          <tr>
            <th></th>
            <th>Mean</th>
            <th>Median</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Boat A diff (calc − actual)</td>
            <td>{formatStat(mean(filteredA))}</td>
            <td>{formatStat(median(filteredA))}</td>
          </tr>
          <tr>
            <td>Boat B diff (calc − actual)</td>
            <td>{formatStat(mean(filteredB))}</td>
            <td>{formatStat(median(filteredB))}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
