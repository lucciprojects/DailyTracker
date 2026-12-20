// Group member list.

import type { GroupMember } from "@dailytracker/shared";

type Props = {
  members: GroupMember[];
};

export function MemberList({ members }: Props) {
  return (
    <section>
      <h2>Members</h2>
      <ul>
        {members.map((member) => (
          <li key={member.memberId}>
            {member.displayName}
            {member.isOwner ? " (owner)" : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
