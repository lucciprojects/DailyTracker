// Simple terms of service page.

import { Link } from "react-router-dom";

export function Terms() {
  return (
    <main className="page">
      <div className="topbar">
        <Link className="btn-pill" to="/login">‹ Back</Link>
        <div className="brand">Terms of Service</div>
        <span />
      </div>

      <div className="card stack">
        <p className="muted" style={{ margin: 0 }}>Last updated: 2026-04-04</p>

        <h2 className="section-title">Using Battle</h2>
        <p style={{ margin: 0 }}>
          Battle is provided as-is for personal, non-commercial use. By using it, you agree to use it
          lawfully and respectfully.
        </p>

        <h2 className="section-title">Your content</h2>
        <p style={{ margin: 0 }}>
          You are responsible for the scores, names, and messages you submit. Do not post harmful,
          abusive, or illegal content.
        </p>

        <h2 className="section-title">Accounts & groups</h2>
        <p style={{ margin: 0 }}>
          You sign in with Google. Group owners can manage group settings and membership. You can leave
          a group at any time (owners must transfer ownership first).
        </p>

        <h2 className="section-title">Availability</h2>
        <p style={{ margin: 0 }}>
          The service may change, be unavailable, or be discontinued at any time without notice.
        </p>

        <h2 className="section-title">Contact</h2>
        <p style={{ margin: 0 }}>
          For questions about these terms, contact the app owner.
        </p>
      </div>
    </main>
  );
}
