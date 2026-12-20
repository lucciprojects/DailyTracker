// Router and top-level layout.

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import { useMember } from "./hooks/useMember";
import { CreateGroup } from "./pages/CreateGroup";
import { GroupHome } from "./pages/GroupHome";
import { GroupSettings } from "./pages/GroupSettings";
import { JoinGroup } from "./pages/JoinGroup";

function GroupRoute({ token }: { token: string }) {
  const { hex } = useParams();
  if (!hex) return <Navigate to="/" />;
  return <GroupHome hex={hex.toUpperCase()} token={token} />;
}

function SettingsRoute({ token }: { token: string }) {
  return <GroupSettings token={token} />;
}

export default function App() {
  const { token, setToken } = useMember();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateGroup token={token} setToken={setToken} />} />
        <Route path="/join" element={<JoinGroup token={token} setToken={setToken} />} />
        <Route path="/g/:hex" element={<GroupRoute token={token} />} />
        <Route path="/g/:hex/settings" element={<SettingsRoute token={token} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
