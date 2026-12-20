// Join an existing group with its hex code.

import { useState, type FormEvent } from "react";
import type { JoinGroupRequest } from "@dailytracker/shared";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";

type Props = {
  token: string;
  setToken: (token: string) => void;
};

export function JoinGroup({ token, setToken }: Props) {
  const navigate = useNavigate();
  const [hexCode, setHexCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError("");
    try {
      const body: JoinGroupRequest = {
        hexCode: hexCode.trim().toUpperCase(),
        displayName,
        clientToken: token || undefined,
      };
      const result = await api.joinGroup(body);
      setToken(result.memberToken);
      navigate(`/g/${result.hexCode}`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main>
      <h1>Join a group</h1>
      <form onSubmit={submit}>
        <label>
          Group code
          <input
            value={hexCode}
            onChange={(e) => setHexCode(e.target.value)}
            maxLength={8}
            required
          />
        </label>
        <label>
          Your name
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </label>
        <button type="submit">Join</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p>
        No code yet? <Link to="/">Create a group</Link>
      </p>
    </main>
  );
}
