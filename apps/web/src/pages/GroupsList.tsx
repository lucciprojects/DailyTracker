// Groups tab: your groups, personal tracker, and create/join.

import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Group } from "@dailytracker/shared";
import { api } from "../api/client";

type GroupItem = Group & { isOwner: boolean };

export function GroupsList() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [name, setName] = useState("");
  const [hexCode, setHexCode] = useState("");
  const [error, setError] = useState("");

  const load = async (): Promise<void> => {
    try {
      setGroups((await api.myGroups()).groups);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const create = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setError("");
    try {
      await api.createGroup({ name });
      setName("");
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const join = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setError("");
    try {
      await api.joinGroup({ hexCode: hexCode.trim().toUpperCase() });
      setHexCode("");
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="stack">
      <div className="list">
        <Link className="list-item" to="/me">
          <div>
            <div className="title">Your scores</div>
            <div className="sub">Your personal tracker</div>
          </div>
          <span className="pill">›</span>
        </Link>
        {groups.map((group) => (
          <Link className="list-item" key={group.id} to={`/g/${group.hexCode}`}>
            <div>
              <div className="title">{group.name}</div>
              <div className="sub">Code: {group.hexCode}</div>
            </div>
            <span className="pill">{group.isOwner ? "Owner" : "Member"}</span>
          </Link>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="card stack">
        <h2 className="section-title">Create a group</h2>
        <form className="stack" onSubmit={create}>
          <label>Group name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <button type="submit">Create</button>
        </form>
      </div>

      <div className="card stack">
        <h2 className="section-title">Join a group</h2>
        <form className="stack" onSubmit={join}>
          <label>Group code<input value={hexCode} onChange={(e) => setHexCode(e.target.value)} maxLength={8} required /></label>
          <button type="submit">Join</button>
        </form>
      </div>
    </div>
  );
}
