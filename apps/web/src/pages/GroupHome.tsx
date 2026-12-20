// Group page: members, paste, timeline, leaderboard and chat.

import { Link } from "react-router-dom";
import { ChatPanel } from "../components/ChatPanel";
import { DayTimeline } from "../components/DayTimeline";
import { Leaderboard } from "../components/Leaderboard";
import { PasteForm } from "../components/PasteForm";
import { useGroup } from "../hooks/useGroup";
import { useScores } from "../hooks/useScores";

type Props = {
  hex: string;
  token: string;
};

export function GroupHome({ hex, token }: Props) {
  const { group, error: groupError } = useGroup(hex, token);
  const { scores, error: scoresError, submit } = useScores(hex, token);

  if (groupError) {
    return (
      <main>
        <p className="error">{groupError}</p>
        <Link to="/">Back home</Link>
      </main>
    );
  }
  if (!group) return <main><p>Loading…</p></main>;

  return (
    <main>
      <h1>{group.group.name}</h1>
      <p>
        Code: <strong>{group.group.hexCode}</strong>
        {group.isOwner ? " (you own this group)" : ""}
      </p>

      <h2>Members</h2>
      <ul>
        {group.members.map((member) => (
          <li key={member.memberId}>
            {member.displayName}
            {member.isOwner ? " (owner)" : ""}
          </li>
        ))}
      </ul>
      {group.isOwner && <p><Link to={`/g/${hex}/settings`}>Group settings</Link></p>}

      <PasteForm onSubmit={submit} />
      {scoresError && <p className="error">{scoresError}</p>}
      <Leaderboard hex={hex} games={group.games} />
      <DayTimeline scores={scores} members={group.members} games={group.games} />
      <ChatPanel hex={hex} token={token} />

      <p>
        <Link to="/">Back home</Link>
      </p>
    </main>
  );
}
