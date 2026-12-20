// Create a group; the creator becomes its owner.

import { useState, type FormEvent } from "react";
import type { CreateGroupRequest } from "@dailytracker/shared";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";

type Props = {
  token: string;
  setToken: (token: string) => void;
};

export function CreateGroup({ token, setToken }: Props) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    try {
      const body: CreateGroupRequest = {
        name,
        displayName,
        clientToken: token || undefined,
      };
      const result = await api.createGroup(body);
      setToken(result.memberToken);
      navigate(`/g/${result.hexCode}`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main>
      <h1>DailyTracker</h1>
      <p>Paste once, compare with friends.</p>
      <form onSubmit={submit}>
        <label>
          Group name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Your name
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </label>
        <button type="submit">Create group</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p>
        Already have a code? <Link to="/join">Join a group</Link>
      </p>
    </main>
  );
}
