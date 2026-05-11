import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "./components/AdminLayout";
import RequireRole from "./components/RequireRole";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tables from "./pages/Tables";
import Menu from "./pages/Menu";
import Orders from "./pages/Orders";
import Bills from "./pages/Bills";

import Ingredient from "./pages/Ingredient";
import Inventory from "./pages/Inventory";

import Promotions from "./pages/Promotions";
import LoyalCustomers from "./pages/LoyalCustomers";
import Reports from "./pages/Reports";
import ShiftReports from "./pages/ShiftReports";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import ChangePassword from "./pages/ChangePassword";
import Notifications from "./pages/Notifications";

const getRole = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return String(user?.role || "").trim().toLowerCase();
  } catch {
    return "";
  }
};

const RedirectByRole = () => {
  const token = localStorage.getItem("token");
  const role = getRole();

  if (!token) return <Navigate to="/login" replace />;

  if (role === "admin") return <Navigate to="/dashboard" replace />;

  if (role === "manager" || role === "staff") {
    return <Navigate to="/tables" replace />;
  }

  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<AdminLayout />}>
          <Route index element={<RedirectByRole />} />

          <Route
            path="dashboard"
            element={
              <RequireRole allowedRoles={["admin"]}>
                <Dashboard />
              </RequireRole>
            }
          />

          <Route
            path="tables"
            element={
              <RequireRole allowedRoles={["admin", "manager", "staff"]}>
                <Tables />
              </RequireRole>
            }
          />

          <Route
            path="menu"
            element={
              <RequireRole allowedRoles={["admin", "manager", "staff"]}>
                <Menu />
              </RequireRole>
            }
          />

          <Route
            path="orders"
            element={
              <RequireRole allowedRoles={["admin", "manager", "staff"]}>
                <Orders />
              </RequireRole>
            }
          />

          <Route
            path="bills"
            element={
              <RequireRole allowedRoles={["admin", "manager", "staff"]}>
                <Bills />
              </RequireRole>
            }
          />

          <Route
            path="ingredients"
            element={
              <RequireRole allowedRoles={["admin", "manager"]}>
                <Ingredient />
              </RequireRole>
            }
          />

          <Route
            path="inventory"
            element={
              <RequireRole allowedRoles={["admin", "manager"]}>
                <Inventory />
              </RequireRole>
            }
          />

          <Route
            path="promotions"
            element={
              <RequireRole allowedRoles={["admin", "manager", "staff"]}>
                <Promotions />
              </RequireRole>
            }
          />

          <Route
            path="loyal-customers"
            element={
              <RequireRole allowedRoles={["admin", "manager"]}>
                <LoyalCustomers />
              </RequireRole>
            }
          />

          <Route
            path="reports"
            element={
              <RequireRole allowedRoles={["admin"]}>
                <Reports />
              </RequireRole>
            }
          />

          <Route
            path="shift-reports"
            element={
              <RequireRole allowedRoles={["manager", "staff"]}>
                <ShiftReports />
              </RequireRole>
            }
          />

          <Route
            path="notifications"
            element={
              <RequireRole allowedRoles={["admin", "manager", "staff"]}>
                <Notifications />
              </RequireRole>
            }
          />

          <Route
            path="settings"
            element={
              <RequireRole allowedRoles={["admin"]}>
                <Settings />
              </RequireRole>
            }
          />

          <Route
            path="users"
            element={
              <RequireRole allowedRoles={["admin"]}>
                <Users />
              </RequireRole>
            }
          />

          <Route
            path="change-password"
            element={
              <RequireRole allowedRoles={["admin", "manager"]}>
                <ChangePassword />
              </RequireRole>
            }
          />

          <Route path="*" element={<RedirectByRole />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;