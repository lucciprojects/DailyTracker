// App router, auth gate, and tabbed shell.

import type { ReactNode } from "react";
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useMember } from "./hooks/useMember";
import { GroupHome } from "./pages/GroupHome";
import { GroupSettings } from "./pages/GroupSettings";
import { GroupsList } from "./pages/GroupsList";
import { Login } from "./pages/Login";
import { MyScores } from "./pages/MyScores";
import { Upload } from "./pages/Upload";

function Shell({ children, onLogout }: { children: ReactNode; onLogout: () => void }) {
  const loc = useLocation();
  const tab = loc.pathname.startsWith("/upload") ? "upload" : "groups";
  return (
    <main className="page">
      <div className="topbar">
        <div className="brand">DailyTracker</div>
        <button className="secondary" type="button" onClick={onLogout}>Log out</button>
      </div>
      <div className="tabs">
        <Link className={`tab ${tab === "groups" ? "active" : ""}`} to="/groups">Groups</Link>
        <Link className={`tab ${tab === "upload" ? "active" : ""}`} to="/upload">Upload</Link>
      </div>
      {children}
    </main>
  );
}

export default function App() {
  const { member, loading, logout } = useMember();

  if (loading) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <HashRouter>
      <Routes>
        {!member ? (
          <>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            <Route path="/groups" element={<Shell onLogout={() => void logout()}><GroupsList /></Shell>} />
            <Route path="/upload" element={<Shell onLogout={() => void logout()}><Upload /></Shell>} />
            <Route path="/me" element={<MyScores />} />
            <Route path="/g/:hex" element={<GroupHome />} />
            <Route path="/g/:hex/settings" element={<GroupSettings />} />
            <Route path="*" element={<Navigate to="/groups" replace />} />
          </>
        )}
      </Routes>
    </HashRouter>
  );
}
