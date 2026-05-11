import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import i18n from "../i18n";
import AppLogo from "./AppLogo";

import {
  HiOutlineHome,
  HiOutlineTableCells,
  HiOutlineShoppingCart,
  HiOutlineReceiptPercent,
  HiOutlineArchiveBox,
  HiOutlineGift,
  HiOutlineUsers,
  HiOutlineChartBar,
  HiOutlineCog6Tooth,
  HiOutlineUserCircle,
  HiOutlineKey,
  HiOutlineDocumentText,
} from "react-icons/hi2";

import { FaCoffee } from "react-icons/fa";

const Sidebar = () => {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const rerender = () => forceUpdate((v) => v + 1);

    i18n.on("languageChanged", rerender);
    window.addEventListener("app-language-changed", rerender);
    window.addEventListener("app-settings-updated", rerender);
    window.addEventListener("storage", rerender);

    return () => {
      i18n.off("languageChanged", rerender);
      window.removeEventListener("app-language-changed", rerender);
      window.removeEventListener("app-settings-updated", rerender);
      window.removeEventListener("storage", rerender);
    };
  }, []);

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const user = getUser();
  const role = String(user?.role || "staff").trim().toLowerCase();

  const isAdmin = role === "admin";
  const isManager = role === "manager";
  const isStaff = role === "staff";

  const systemName = localStorage.getItem("system_name") || "Bin Coffee";

  const tr = (key, fallback) => {
    const value = i18n.t(key);
    return value && value !== key ? value : fallback;
  };

  const roleLabel = isAdmin
    ? tr("common.admin", "Admin")
    : isManager
    ? tr("common.manager", "Manager")
    : tr("common.staff", "Staff");

  const menuItems = [
    {
      label: tr("nav.dashboard", "Tổng quan"),
      path: "/dashboard",
      icon: <HiOutlineHome />,
      show: isAdmin,
    },
    {
      label: tr("nav.tables", "Quản lý bàn"),
      path: "/tables",
      icon: <HiOutlineTableCells />,
      show: isAdmin || isManager || isStaff,
    },
    {
      label: tr("nav.menu", "Thực đơn"),
      path: "/menu",
      icon: <FaCoffee />,
      show: isAdmin || isManager || isStaff,
    },
    {
      label: tr("nav.orders", "Đơn hàng"),
      path: "/orders",
      icon: <HiOutlineShoppingCart />,
      show: isAdmin || isManager || isStaff,
    },
    {
      label: tr("nav.bills", "Hóa đơn"),
      path: "/bills",
      icon: <HiOutlineReceiptPercent />,
      show: isAdmin || isManager || isStaff,
    },
    {
      label: tr("nav.ingredients", "Danh mục nguyên liệu"),
      path: "/ingredients",
      icon: <HiOutlineArchiveBox />,
      show: isAdmin || isManager,
    },
    {
      label: tr("nav.inventory", "Quản lý kho hàng"),
      path: "/inventory",
      icon: <HiOutlineArchiveBox />,
      show: isAdmin || isManager,
    },
    {
      label: tr("nav.promotions", "Khuyến mãi"),
      path: "/promotions",
      icon: <HiOutlineGift />,
      show: isAdmin || isManager || isStaff,
    },
    {
      label: tr("nav.customers", "Khách hàng"),
      path: "/loyal-customers",
      icon: <HiOutlineUsers />,
      show: isAdmin || isManager,
    },
    {
      label: tr("nav.reports", "Thống kê báo cáo"),
      path: "/reports",
      icon: <HiOutlineChartBar />,
      show: isAdmin,
    },
    {
      label: tr("nav.shiftReports", "Báo cáo"),
      path: "/shift-reports",
      icon: <HiOutlineDocumentText />,
      show: isManager || isStaff,
    },
    {
      label: tr("nav.settings", "Cài đặt"),
      path: "/settings",
      icon: <HiOutlineCog6Tooth />,
      show: isAdmin,
    },
    {
      label: tr("nav.users", "Người dùng"),
      path: "/users",
      icon: <HiOutlineUserCircle />,
      show: isAdmin,
    },
    {
      label: tr("nav.changePassword", "Đổi mật khẩu"),
      path: "/change-password",
      icon: <HiOutlineKey />,
      show: isAdmin || isManager,
    },
  ];

  return (
    <aside className="theme-sidebar d-flex flex-column">
      <div className="theme-sidebar-header">
        <div className="d-flex align-items-center gap-3">
          <div className="theme-logo-box">
            <AppLogo size={24} />
          </div>

          <div>
            <div className="theme-brand-title">{systemName}</div>
            <div className="theme-brand-subtitle">{roleLabel}</div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-2 p-3 flex-grow-1">
        {menuItems
          .filter((item) => item.show)
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `theme-sidebar-link ${
                  isActive ? "theme-sidebar-link-active" : ""
                }`
              }
            >
              <span className="theme-sidebar-link-icon">{item.icon}</span>
              <span className="theme-sidebar-link-text">{item.label}</span>
            </NavLink>
          ))}
      </div>

      <div className="theme-sidebar-footer">
        <div className="theme-user-card">
          <div className="theme-user-card-title">
            {tr("common.user", "Người dùng")}
          </div>

          <div className="theme-user-card-name">{user?.username || "guest"}</div>

          <div className="mt-2">
            <span className="theme-role-badge">{roleLabel}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;