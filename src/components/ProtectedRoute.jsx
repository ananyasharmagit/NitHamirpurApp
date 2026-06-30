import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, userData, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium text-sm animate-pulse">Verifying session...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, redirect to the login page (path: "/")
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  // If the route is admin-only, check if the user has the isAdmin flag
  if (adminOnly && (!userData || !userData.isAdmin)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
