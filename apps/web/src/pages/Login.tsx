// Login screen with Google OAuth via Supabase.

import { useState } from "react";
import { supabase, supabaseConfigured } from "../lib/supabase";

export function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    setError("");
    setBusy(true);
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="page big-center">
      <div className="login">
        <img className="login-logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="Battle" />
        <h1>Battle</h1>
        <p>Track your daily games with friends.</p>
        {!supabaseConfigured ? (
          <p className="error">Missing Supabase config. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</p>
        ) : (
          <button className="google" type="button" onClick={() => void signIn()} disabled={busy}>
            {busy ? "Redirecting..." : "Continue with Google"}
          </button>
        )}
        {error && <p className="error" style={{ marginTop: "1rem" }}>{error}</p>}
        <p className="muted" style={{ marginTop: "1rem", fontSize: ".9rem" }}>
          No passwords. Just your Google account.
        </p>
        <p className="muted" style={{ marginTop: ".75rem", fontSize: ".85rem" }}>
          <a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms of Service</a>
        </p>
      </div>
    </main>
  );
}
