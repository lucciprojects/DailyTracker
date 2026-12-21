// Paste input, detection preview and upload.

import { useState, type FormEvent } from "react";
import type { DetectionCandidate } from "@dailytracker/shared";
import { api } from "../api/client";

type Props = {
  onSubmit: (rawPaste: string, playDate: string) => Promise<boolean>;
};

export function PasteForm({ onSubmit }: Props) {
  const [rawPaste, setRawPaste] = useState("");
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [candidates, setCandidates] = useState<DetectionCandidate[] | null>(null);
  const [error, setError] = useState("");

  const check = async (): Promise<void> => {
    setError("");
    try {
      const result = await api.previewScore({ rawPaste });
      setCandidates(result.candidates);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (await onSubmit(rawPaste, todayStr())) {
      setRawPaste("");
      setCandidates(null);
    }
  };

  return (
    <section>
      <h2>Add a score</h2>
      <form onSubmit={submit}>
        <label>
          Paste your result
          <textarea
            value={rawPaste}
            onChange={(event) => setRawPaste(event.target.value)}
            rows={5}
            required
          />
        </label>
        <p className="muted" style={{ margin: 0 }}>Saving for today.</p>
        <div className="actions">
          <button type="button" onClick={() => void check()}>
            Check
          </button>
          <button type="submit">Save score</button>
        </div>
      </form>
      {candidates && (
        <p>
          Detected:{" "}
          {candidates.length
            ? candidates
                .map((candidate) => `${candidate.name}: ${candidate.scoreValue}`)
                .join(", ")
            : "no game found"}
        </p>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
