import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("access_token");
  const role = localStorage.getItem("role") || "student";

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallback =
      role === "teacher" || role === "admin" ? "/dashboard" : "/webcam";
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default ProtectedRoute;
