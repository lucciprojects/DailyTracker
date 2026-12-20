// Group chat message list and composer.

import { useState, type FormEvent } from "react";
import { useMessages } from "../hooks/useMessages";

type Props = {
  hex: string;
  token: string;
};

export function ChatPanel({ hex, token }: Props) {
  const { messages, error, send } = useMessages(hex, token);
  const [body, setBody] = useState("");

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (!body.trim()) return;
    if (await send(body.trim())) setBody("");
  };

  return (
    <section>
      <h2>Chat</h2>
      <form onSubmit={submit}>
        <label>
          Message
          <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} />
        </label>
        <button type="submit">Send</button>
      </form>
      {error && <p className="error">{error}</p>}
      {!messages.length ? (
        <p>No messages yet.</p>
      ) : (
        <ul>
          {messages.map((message) => (
            <li key={message.id}>
              <strong>{message.displayName}</strong>: {message.body}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
