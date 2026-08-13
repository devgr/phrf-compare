import { useRef, useState } from "react";
import "./App.css";
import { racesToCsv, downloadTextFile } from "./csv";
import { DownloadIcon, OpenFolderIcon, SaveIcon } from "./icons";
import { computeRace } from "./phrf";
import { RaceCard } from "./RaceCard";
import { Statistics } from "./Statistics";
import { createEmptyRace, fromSavedRace, toSavedRace } from "./types";
import type { RaceInput, SavedRace } from "./types";

function hasAnyData(races: RaceInput[]): boolean {
  return races.some(
    (race) => race.ratingA !== "" || race.elapsedA !== "" || race.ratingB !== "" || race.elapsedB !== "" || race.notes !== "",
  );
}

function App() {
  const [races, setRaces] = useState<RaceInput[]>([createEmptyRace()]);
  const [includeOutliers, setIncludeOutliers] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateRace = (id: string, patch: Partial<RaceInput>) => {
    setRaces((prev) => prev.map((race) => (race.id === id ? { ...race, ...patch } : race)));
  };

  const deleteRace = (id: string) => {
    setRaces((prev) => prev.filter((race) => race.id !== id));
  };

  const addRace = () => {
    setRaces((prev) => [...prev, createEmptyRace()]);
  };

  const handleSave = () => {
    const saved: SavedRace[] = races.map(toSavedRace);
    downloadTextFile("Race Data.json", JSON.stringify(saved, null, 2), "application/json");
  };

  const handleOpenClick = () => {
    if (hasAnyData(races)) {
      const proceed = window.confirm("Loading a file will overwrite the current data. Proceed?");
      if (!proceed) return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error("Invalid file format");
        const loaded = parsed.map((item) => fromSavedRace(item as Partial<SavedRace>));
        setRaces(loaded.length > 0 ? loaded : [createEmptyRace()]);
      } catch {
        window.alert("Could not load this file. Please choose a valid PHRF races JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadCsv = () => {
    downloadTextFile("Calculations.csv", racesToCsv(races), "text/csv");
  };

  const computedRaces = races.map((race) => computeRace(race));
  const diffsA = computedRaces.map((c) => c.diffA).filter((v): v is number => v !== null);
  const diffsB = computedRaces.map((c) => c.diffB).filter((v): v is number => v !== null);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>PHRF Rating Comparison</h1>
          <p className="tagline">Find the ratings that would make two boats tie.</p>
        </div>
        <div className="toolbar">
          <button
            type="button"
            className="icon-button"
            aria-label="Save races to file"
            title="Save races to file"
            onClick={handleSave}
          >
            <SaveIcon />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Open races from file"
            title="Open races from file"
            onClick={handleOpenClick}
          >
            <OpenFolderIcon />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <button type="button" className="button" onClick={handleDownloadCsv}>
            <DownloadIcon />
            Download CSV
          </button>
        </div>
      </header>

      <main>
        <div className="races">
          {races.map((race, index) => (
            <RaceCard
              key={race.id}
              race={race}
              index={index}
              computed={computedRaces[index]}
              onChange={updateRace}
              onDelete={deleteRace}
            />
          ))}
        </div>

        <button type="button" className="button primary add-race-button" onClick={addRace}>
          Add Race
        </button>

        <hr className="divider" />

        <Statistics
          diffsA={diffsA}
          diffsB={diffsB}
          includeOutliers={includeOutliers}
          onIncludeOutliersChange={setIncludeOutliers}
        />
      </main>
    </div>
  );
}

export default App;
