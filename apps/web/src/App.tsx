// App router, auth gate, and tabbed shell.

import { useEffect, useRef, type ReactNode } from "react";
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useMember } from "./hooks/useMember";
import { GroupHome } from "./pages/GroupHome";
import { GroupSettings } from "./pages/GroupSettings";
import { GroupsList } from "./pages/GroupsList";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Privacy } from "./pages/Privacy";
import { Settings } from "./pages/Settings";
import { Terms } from "./pages/Terms";

function Shell({ children, onLogout }: { children: ReactNode; onLogout: () => void }) {
  const loc = useLocation();
  const tab = loc.pathname.startsWith("/groups") ? "groups" : "home";
  return (
    <main className="page">
      <div className="topbar">
        <div className="brand brand-mark"><img className="brand-logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" /><span>Battle</span></div>
        <div className="row" style={{ gap: ".5rem" }}>
          <Link className="btn-pill" to="/settings">Settings</Link>
          <button className="secondary" type="button" onClick={onLogout}>Log out</button>
        </div>
      </div>
      <div className="tabs">
        <Link className={`tab ${tab === "home" ? "active" : ""}`} to="/home">Home</Link>
        <Link className={`tab ${tab === "groups" ? "active" : ""}`} to="/groups">Groups</Link>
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
    } else if (loc.pathname === "/login" || loc.pathname === "/" || loc.pathname === "/upload" || loc.pathname === "/me") {
      nav("/home", { replace: true });
    }
  }, [nav, loc.pathname]);
  return null;
}

function HomeOrPending({ onLogout }: { onLogout: () => void }) {
  const pending = sessionStorage.getItem("pendingPath");
  if (pending) return <PendingRedirect />;
  return <Shell onLogout={onLogout}><Home /></Shell>;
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
            <Route path="/home" element={<HomeOrPending onLogout={() => void logout()} />} />
            <Route path="/groups" element={<Shell onLogout={() => void logout()}><GroupsList /></Shell>} />
            <Route path="/upload" element={<PendingRedirect />} />
            <Route path="/me" element={<PendingRedirect />} />
            <Route path="/settings" element={<Settings />} />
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
