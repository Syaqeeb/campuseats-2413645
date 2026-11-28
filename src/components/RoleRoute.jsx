import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

// UI only: the real protection is firestore.rules.
function RoleRoute({ roles }) {
  const { user, role, loading } = useAuth();

  if (loading) return <div className="status-msg">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  // TODO 1: if roles does NOT include role, return message
  if (!roles.includes(role)) {
    return <p>This page is for {roles.join(" or ")} accounts.</p>;
  }

  return <Outlet />;
}

export default RoleRoute;
