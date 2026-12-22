// App router, auth gate, and tabbed shell.

import { useEffect, useRef, type ReactNode } from "react";
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useMember } from "./hooks/useMember";
import { GroupHome } from "./pages/GroupHome";
import { GroupSettings } from "./pages/GroupSettings";
import { GroupsList } from "./pages/GroupsList";
import { Login } from "./pages/Login";
import { MyScores } from "./pages/MyScores";
import { Privacy } from "./pages/Privacy";
import { Terms } from "./pages/Terms";
import { Upload } from "./pages/Upload";

function Shell({ children, onLogout }: { children: ReactNode; onLogout: () => void }) {
  const loc = useLocation();
  const tab = loc.pathname.startsWith("/upload") ? "upload" : "groups";
  return (
    <main className="page">
      <div className="topbar">
        <div className="brand brand-mark"><img className="brand-logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" /><span>Battle</span></div>
        <button className="secondary" type="button" onClick={onLogout}>Log out</button>
      </div>
      <div className="tabs">
        <Link className={`tab ${tab === "groups" ? "active" : ""}`} to="/groups">Groups</Link>
        <Link className={`tab ${tab === "upload" ? "active" : ""}`} to="/upload">Upload</Link>
      </div>
      {children}
      <footer className="page-footer"><Link to="/privacy">Privacy Policy</Link> · <Link to="/terms">Terms of Service</Link></footer>
    </main>
  );
}

function PendingRedirect() {
  const nav = useNavigate();
  const loc = useLocation();
  const handled = useRef(false);
  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const pending = sessionStorage.getItem("pendingPath");
    if (pending) {
      sessionStorage.removeItem("pendingPath");
      nav(pending, { replace: true });
    } else if (loc.pathname === "/login" || loc.pathname === "/") {
      nav("/groups", { replace: true });
    }
  }, [nav, loc.pathname]);
  return null;
}

function GroupsOrPending({ onLogout }: { onLogout: () => void }) {
  const pending = sessionStorage.getItem("pendingPath");
  if (pending) return <PendingRedirect />;
  return <Shell onLogout={onLogout}><GroupsList /></Shell>;
}

function LoginGate() {
  const loc = useLocation();
  useEffect(() => {
    if (loc.pathname.startsWith("/g/")) {
      sessionStorage.setItem("pendingPath", loc.pathname);
    }
  }, [loc.pathname]);
  return <Navigate to="/login" replace />;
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
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<LoginGate />} />
          </>
        ) : (
          <>
            <Route path="/groups" element={<GroupsOrPending onLogout={() => void logout()} />} />
            <Route path="/upload" element={<Shell onLogout={() => void logout()}><Upload /></Shell>} />
            <Route path="/me" element={<MyScores />} />
            <Route path="/g/:hex" element={<GroupHome />} />
            <Route path="/g/:hex/settings" element={<GroupSettings />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/login" element={<PendingRedirect />} />
            <Route path="*" element={<PendingRedirect />} />
          </>
        )}
      </Routes>
    </HashRouter>
  );
}
