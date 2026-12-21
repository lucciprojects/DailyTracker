// Login screen with Google OAuth.

export function Login() {
  const params = new URLSearchParams(window.location.hash.split("?")[1] ?? "");
  const error = params.get("error");

  return (
    <main className="page big-center">
      <div className="login">
        <h1>DailyTracker</h1>
        <p>Track your daily games with friends.</p>
        <a className="google" href="/api/auth/google/start">
          <span className="button-like">Continue with Google</span>
        </a>
        {error && <p className="error" style={{ marginTop: "1rem" }}>Login failed. Check Google OAuth setup.</p>}
        <p className="muted" style={{ marginTop: "1rem", fontSize: ".9rem" }}>
          No passwords. Just your Google account.
        </p>
      </div>
    </main>
  );
}
