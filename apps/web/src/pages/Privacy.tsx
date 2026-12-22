// Simple privacy policy page.

import { Link } from "react-router-dom";

export function Privacy() {
  return (
    <main className="page">
      <div className="topbar">
        <Link className="btn-pill" to="/login">‹ Back</Link>
        <div className="brand">Privacy Policy</div>
        <span />
      </div>

      <div className="card stack">
        <p className="muted" style={{ margin: 0 }}>Last updated: 2026-04-04</p>

        <h2 className="section-title">What Battle stores</h2>
        <p style={{ margin: 0 }}>
          Battle stores the information needed to run the app: your Google account basic profile
          (name, email, avatar), groups you create/join, scores you paste, and messages you send in group chat.
        </p>

        <h2 className="section-title">How it is used</h2>
        <p style={{ margin: 0 }}>
          This data is used only to show your account, your scores, your groups, leaderboards, and group chat.
          Scores you submit are visible to members of groups you belong to.
        </p>

        <h2 className="section-title">Authentication & storage</h2>
        <p style={{ margin: 0 }}>
          Sign-in is handled by Google through Supabase Auth. Data is stored in Supabase (Postgres).
        </p>

        <h2 className="section-title">Sharing</h2>
        <p style={{ margin: 0 }}>
          Battle does not sell your personal data. Data is only shared as needed to operate the service
          (Google/Supabase infrastructure) and with people in your groups as part of normal app use.
        </p>

        <h2 className="section-title">Contact</h2>
        <p style={{ margin: 0 }}>
          For privacy questions or data requests, contact the app owner.
        </p>
      </div>
    </main>
  );
}
