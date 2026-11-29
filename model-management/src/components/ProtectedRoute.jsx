import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({
  children,
  requireManager = false,
  requireModel = false,
}) {
  const { isLoggedIn, user } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (requireManager && !user?.isManager) {
    return <Navigate to="/" replace />;
  }

  if (requireModel && user?.isManager) {
    return <Navigate to="/" replace />;
  }

  return children;
}
