// Legacy page (create/join now lives on Groups tab).

import { Navigate } from "react-router-dom";

export function CreateGroup() {
  return <Navigate to="/groups" replace />;
}
