import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Outlet renders the child route only when authentication succeeds.

function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait until authentication check finishes
  if (loading) {
    return null;
  }

  // Redirect unauthenticated users
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated users
  return <Outlet />;
}

export default ProtectedRoute;