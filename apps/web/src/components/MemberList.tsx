// Group member list with owner actions.

import type { GroupMember } from "@dailytracker/shared";

type Props = {
  members: GroupMember[];
  isOwner: boolean;
  currentMemberId?: string;
  onRemove?: (memberId: string) => void;
  onTransfer?: (memberId: string) => void;
};

export function MemberList({ members, isOwner, currentMemberId, onRemove, onTransfer }: Props) {
  return (
    <section className="stack">
      <h2 className="section-title">Members</h2>
      <div className="list">
        {members.map((member) => (
          <div key={member.memberId} className="row between" style={{ padding: ".5rem 0", borderBottom: "1px solid var(--line)" }}>
            <div>
              <strong>{member.displayName}</strong>
              {member.isOwner ? <span className="muted"> (owner)</span> : null}
              {member.memberId === currentMemberId ? <span className="muted"> (you)</span> : null}
            </div>
            {isOwner && !member.isOwner && (
              <div className="row" style={{ gap: ".5rem" }}>
                {onTransfer && <button type="button" className="small-btn" onClick={() => onTransfer(member.memberId)}>Make owner</button>}
                {onRemove && <button type="button" className="small-danger" onClick={() => onRemove(member.memberId)}>Remove</button>}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
