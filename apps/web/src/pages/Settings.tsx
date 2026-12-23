// Personal settings: home game visibility and appearance.

import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { GamePicker } from "../components/GamePicker";
import {
  getThemePreference,
  setThemePreferenceMode,
  subscribeThemeChange,
  type ThemePreference,
} from "../lib/theme";

const APPEARANCE_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export function Settings() {
  const qc = useQueryClient();
  const gamesQ = useQuery({ queryKey: ["games"], queryFn: () => api.getGames() });
  const hiddenQ = useQuery({ queryKey: ["hiddenGames"], queryFn: () => api.getHiddenGames() });
  const themePreference = useSyncExternalStore(subscribeThemeChange, getThemePreference, () => "system");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (hiddenQ.data) setHidden(new Set(hiddenQ.data));
  }, [hiddenQ.data]);

  const games = gamesQ.data?.games ?? [];
  const loading = gamesQ.isLoading || hiddenQ.isLoading;
  const visible = new Set(games.map((g) => g.slug).filter((s) => !hidden.has(s)));

  const toggle = (slug: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const save = async () => {
    setError(""); setMessage(""); setSaving(true);
    try {
      await api.setHiddenGames([...hidden]);
      await qc.invalidateQueries({ queryKey: ["hiddenGames"] });
      setMessage("Settings saved.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page">
      <div className="topbar">
        <Link className="btn-pill" to="/home">‹ Home</Link>
        <div className="brand">Settings</div>
        <span />
      </div>

      <div className="card stack">
        <div>
          <h2 className="section-title" style={{ margin: 0 }}>Appearance</h2>
          <p className="muted" style={{ margin: ".35rem 0 0" }}>Choose how Battle looks on this device.</p>
        </div>
        <div className="row wrap" role="group" aria-label="Appearance">
          {APPEARANCE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`period-btn ${themePreference === option.value ? "active" : ""}`}
              aria-pressed={themePreference === option.value}
              onClick={() => setThemePreferenceMode(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="muted" style={{ margin: 0, fontSize: ".9rem" }}>
          {themePreference === "system"
            ? "System matches your device appearance."
            : `Using ${themePreference} mode.`}
        </p>
      </div>

      <div className="card stack">
        <h2 className="section-title" style={{ margin: 0 }}>Home games</h2>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : (
          <GamePicker
            catalog={games}
            enabled={visible}
            onToggle={toggle}
            hint="Tap games to show or hide them on your home page."
            enabledLabel="Shown"
            disabledLabel="Hidden"
          />
        )}
        <button type="button" onClick={() => void save()} disabled={saving || loading}>{saving ? "Saving…" : "Save settings"}</button>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>

      <footer className="page-footer"><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms of Service</a></footer>
    </main>
  );
}
