// Upload tab: paste a score once.

import { useState } from "react";
import { PasteForm } from "../components/PasteForm";
import { api } from "../api/client";

export function Upload() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (rawPaste: string, playDate: string): Promise<boolean> => {
    setError("");
    setMessage("");
    try {
      const result = await api.uploadScore({ rawPaste, playDate });
      setMessage(`Saved ${result.score.gameSlug} score (${result.score.scoreValue}).`);
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  };

  return (
    <div className="stack">
      <div className="card">
        <p className="muted" style={{ marginTop: 0 }}>
          Paste once. It shows up in every group you're in.
        </p>
        <PasteForm onSubmit={submit} />
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
