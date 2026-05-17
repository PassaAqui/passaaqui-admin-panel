import { Navigate } from "react-router-dom";
import type { AuthUser } from "../types";

interface ProtectedRouteProps {
  user: AuthUser | null;
  children: React.ReactNode;
}

export default function ProtectedRoute({ user, children }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}
