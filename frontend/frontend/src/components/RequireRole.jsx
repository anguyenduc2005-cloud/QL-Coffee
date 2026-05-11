import { Navigate } from "react-router-dom";

const normalizeRole = (role) => {
  return String(role || "").trim().toLowerCase();
};

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const RequireRole = ({ allowedRoles = [], children }) => {
  const token = localStorage.getItem("token");
  const user = getCurrentUser();
  const userRole = normalizeRole(user?.role);

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const roles = allowedRoles.map(normalizeRole);

  if (!roles.includes(userRole)) {
    if (userRole === "admin") return <Navigate to="/dashboard" replace />;
    return <Navigate to="/tables" replace />;
  }

  return children;
};

export default RequireRole;