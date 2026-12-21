// Group chat message list and composer.

import { useState, type FormEvent } from "react";
import { useMessages } from "../hooks/useMessages";

type Props = { hex: string };

export function ChatPanel({ hex }: Props) {
  const { messages, error, send } = useMessages(hex);
  const [body, setBody] = useState("");

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (!body.trim()) return;
    if (await send(body.trim())) setBody("");
  };

  // messages come newest-first from API; show oldest-first for chat feel.
  const ordered = [...messages].reverse();

  return (
    <section className="stack">
      <h2 className="section-title">Chat</h2>
      <div className="chat">
        {!ordered.length ? (
          <p className="muted">No messages yet.</p>
        ) : (
          ordered.map((message) => (
            <div key={message.id} className="bubble">
              <div className="meta">{message.displayName}</div>
              <div>{message.body}</div>
            </div>
          ))
        )}
      </div>
      <form className="row" onSubmit={submit}>
        <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} placeholder="Message" />
        <button type="submit">Send</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
