// Paste input and upload.

import { useState, type FormEvent } from "react";

type Props = {
  onSubmit: (rawPaste: string, playDate: string) => Promise<boolean>;
};

export function PasteForm({ onSubmit }: Props) {
  const [rawPaste, setRawPaste] = useState("");
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (await onSubmit(rawPaste, todayStr())) {
      setRawPaste("");
    }
  };

  return (
    <section>
      <form onSubmit={submit} className="stack">
        <label>
          Paste your result
          <textarea
            value={rawPaste}
            onChange={(event) => setRawPaste(event.target.value)}
            rows={5}
            required
          />
        </label>
        <div className="actions">
          <button type="submit">Save score</button>
        </div>
      </form>
    </section>
  );
}
