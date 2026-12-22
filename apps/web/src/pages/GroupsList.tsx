// Groups tab: personal scores first, then groups, with compact create/join actions.

import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export function GroupsList() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["myGroups"],
    queryFn: () => api.myGroups(),
  });
  const [name, setName] = useState("");
  const [hexCode, setHexCode] = useState("");
  const [actionError, setActionError] = useState("");
  const [mode, setMode] = useState<"none" | "create" | "join">("none");

  const groups = data?.groups ?? [];

  const create = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setActionError("");
    try {
      const result = await api.createGroup({ name });
      setName("");
      setMode("none");
      await qc.invalidateQueries({ queryKey: ["myGroups"] });
      window.location.hash = `#/g/${result.hexCode}`;
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const join = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setActionError("");
    try {
      const result = await api.joinGroup({ hexCode: hexCode.trim().toUpperCase() });
      setHexCode("");
      setMode("none");
      await qc.invalidateQueries({ queryKey: ["myGroups"] });
      window.location.hash = `#/g/${result.hexCode}`;
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  return (
    <div className="stack">
      <Link className="hero-card" to="/me">
        <div>
          <div className="muted" style={{ marginBottom: ".25rem" }}>Personal tracker</div>
          <div className="hero-title">Your scores</div>
          <div className="muted">Stats and history by game</div>
        </div>
        <div className="hero-arrow">›</div>
      </Link>

      <div className="row between" style={{ marginTop: ".5rem" }}>
        <h2 className="section-title" style={{ margin: 0 }}>Your groups</h2>
        <div className="row" style={{ gap: ".5rem" }}>
          <button type="button" className={`small-btn ${mode === "join" ? "active" : ""}`} onClick={() => setMode(mode === "join" ? "none" : "join")}>Join</button>
          <button type="button" className={`small-btn ${mode === "create" ? "active" : ""}`} onClick={() => setMode(mode === "create" ? "none" : "create")}>New</button>
        </div>
      </div>

      {mode === "create" && (
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Create a group</h3>
          <form className="stack" onSubmit={create}>
            <label>Group name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <button type="submit">Create group</button>
          </form>
        </div>
      )}

      {mode === "join" && (
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Join a group</h3>
          <form className="stack" onSubmit={join}>
            <label>Group code<input value={hexCode} onChange={(e) => setHexCode(e.target.value)} maxLength={8} required /></label>
            <button type="submit">Join group</button>
          </form>
        </div>
      )}

      {(actionError || error) && <p className="error">{actionError || (error as Error).message}</p>}

      <div className="list">
        {isLoading ? (
          <div className="card"><p className="muted" style={{ margin: 0 }}>Loading groups…</p></div>
        ) : groups.length === 0 ? (
          <div className="card"><p className="muted" style={{ margin: 0 }}>No groups yet. Tap <strong>New</strong> or <strong>Join</strong>.</p></div>
        ) : (
          groups.map((group) => (
            <Link className="group-list-card" key={group.id} to={`/g/${group.hexCode}`}>
              <div className="row between" style={{ alignItems: "flex-start" }}>
                <div className="group-list-name">{group.name}</div>
                <span className="pill">{group.isOwner ? "Owner" : "Member"}</span>
              </div>
              <div className="group-list-code">Code: {group.hexCode}</div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
