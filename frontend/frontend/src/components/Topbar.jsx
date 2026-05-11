import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaUserCircle } from "react-icons/fa";
import i18n from "../i18n";
import AppLogo from "./AppLogo";
import {
  getStoredNotifications,
  clearStoredNotifications,
} from "../utils/notificationService";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const getSystemName = () => localStorage.getItem("system_name") || "Bin Coffee";

export default function Topbar() {
  const navigate = useNavigate();

  const [, forceUpdate] = useState(0);
  const [openNotify, setOpenNotify] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [systemName, setSystemName] = useState(getSystemName());

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const reloadTopbar = () => {
    setSystemName(getSystemName());
    setNotifications(getStoredNotifications());
    forceUpdate((v) => v + 1);
  };

  useEffect(() => {
    reloadTopbar();

    i18n.on("languageChanged", reloadTopbar);
    window.addEventListener("app-language-changed", reloadTopbar);
    window.addEventListener("app-settings-updated", reloadTopbar);
    window.addEventListener("app-notification", reloadTopbar);
    window.addEventListener("app-notifications-updated", reloadTopbar);
    window.addEventListener("storage", reloadTopbar);

    return () => {
      i18n.off("languageChanged", reloadTopbar);
      window.removeEventListener("app-language-changed", reloadTopbar);
      window.removeEventListener("app-settings-updated", reloadTopbar);
      window.removeEventListener("app-notification", reloadTopbar);
      window.removeEventListener("app-notifications-updated", reloadTopbar);
      window.removeEventListener("storage", reloadTopbar);
    };
  }, []);

  const unreadCount = notifications.filter((x) => !x.read).length;

  const getIcon = (type) => {
    if (type === "warning") return "⚠️";
    if (type === "error") return "❌";
    if (type === "success") return "✅";
    return "🔔";
  };

  const translateText = (text) => {
    const value = String(text || "");
    if (!isEn()) return value;

    return value
      .replaceAll("Thông báo hệ thống", "System Notifications")
      .replaceAll("thông báo", "notifications")
      .replaceAll("Chưa có thông báo nào", "No notifications yet")
      .replaceAll("Xem tất cả thông báo", "View all notifications")
      .replaceAll("Cảnh báo kho", "Inventory Alert")
      .replaceAll(
        "Có nguyên liệu sắp hết hàng, vui lòng kiểm tra kho.",
        "Some ingredients are running low. Please check inventory."
      )
      .replaceAll("Đơn hàng mới", "New Order")
      .replaceAll(
        "Hệ thống vừa ghi nhận đơn hàng mới.",
        "The system has just recorded a new order."
      )
      .replaceAll("Báo cáo ca làm", "Shift Report")
      .replaceAll(
        "Nhân viên đã gửi báo cáo ca làm mới.",
        "An employee has submitted a new shift report."
      )
      .replaceAll("Cài đặt hệ thống", "System Settings")
      .replaceAll("Lưu cài đặt thành công.", "Settings saved successfully.")
      .replaceAll("Vừa xong", "Just now")
      .replaceAll("phút trước", "minutes ago");
  };

  return (
    <>
      <style>
        {`
          .topbar {
            height: 80px;
            background: var(--bg-card);
            border-bottom: 1px solid var(--border-main);
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 32px;
            box-shadow: var(--shadow-main);
            position: sticky;
            top: 0;
            z-index: 100;
            color: var(--text-main);
          }

          .topbar-left {
            display: flex;
            align-items: center;
            gap: 14px;
            min-width: 0;
          }

          .topbar-brand {
            font-weight: 800;
            font-size: 16px;
            color: var(--text-strong);
            max-width: 320px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .topbar-subtitle {
            font-size: 12px;
            color: var(--text-secondary);
          }

          .topbar-right {
            display: flex;
            align-items: center;
            gap: 18px;
          }

          .topbar-lang,
          .topbar-bell-btn {
            border: 1px solid var(--border-soft);
            background: var(--bg-input);
            color: var(--text-main);
          }

          .topbar-lang {
            padding: 6px 12px;
            border-radius: 9px;
            font-size: 13px;
            font-weight: 700;
          }

          .topbar-bell-wrap {
            position: relative;
          }

          .topbar-bell-btn {
            width: 38px;
            height: 38px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            position: relative;
          }

          .topbar-bell-btn:hover {
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-input));
            border-color: var(--primary-color);
          }

          .topbar-badge {
            position: absolute;
            top: -3px;
            right: -2px;
            background: #ef4444;
            color: #fff;
            border-radius: 999px;
            font-size: 10px;
            min-width: 18px;
            height: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            border: 2px solid var(--bg-card);
          }

          .notification-dropdown {
            position: absolute;
            top: 48px;
            right: -30px;
            width: 390px;
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 18px;
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.28);
            overflow: hidden;
            z-index: 999;
            color: var(--text-main);
          }

          .notification-header {
            padding: 14px 16px;
            border-bottom: 1px solid var(--border-main);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: color-mix(in srgb, var(--primary-color) 10%, var(--bg-card));
          }

          .notification-title {
            font-size: 15px;
            font-weight: 850;
            color: var(--text-strong);
          }

          .notification-count {
            font-size: 12px;
            font-weight: 800;
            color: var(--primary-color);
          }

          .notification-list {
            max-height: 340px;
            overflow-y: auto;
          }

          .notification-item {
            padding: 14px 16px;
            border-bottom: 1px solid var(--border-soft);
            display: flex;
            gap: 12px;
            background: var(--bg-card);
          }

          .notification-item:hover {
            background: color-mix(in srgb, var(--primary-color) 7%, var(--bg-card));
          }

          .notification-icon {
            width: 38px;
            height: 38px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-input));
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            flex-shrink: 0;
          }

          .notification-item-title {
            font-size: 14px;
            font-weight: 850;
            color: var(--text-strong);
            margin-bottom: 3px;
          }

          .notification-message {
            font-size: 13px;
            color: var(--text-main);
            line-height: 1.4;
          }

          .notification-time {
            font-size: 12px;
            color: var(--text-secondary);
            margin-top: 5px;
          }

          .notification-empty {
            padding: 28px 16px;
            text-align: center;
            color: var(--text-secondary);
            font-weight: 700;
          }

          .notification-footer {
            padding: 12px 16px;
            text-align: center;
            background: var(--bg-input);
            color: var(--primary-color);
            font-size: 13px;
            font-weight: 850;
            cursor: pointer;
            border: none;
            width: 100%;
          }

          .notification-clear {
            border: none;
            background: transparent;
            color: #ef4444;
            font-size: 12px;
            font-weight: 800;
          }

          .topbar-user {
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .topbar-user svg {
            color: var(--text-strong);
          }

          .topbar-username {
            font-weight: 750;
            color: var(--text-strong);
          }

          .topbar-role {
            font-size: 12px;
            color: var(--text-secondary);
          }

          .topbar-logout {
            background: #ef4444;
            color: #fff;
            border: none;
            padding: 9px 15px;
            border-radius: 10px;
            font-size: 13px;
            font-weight: 750;
          }

          .topbar-logout:hover {
            background: #dc2626;
          }
        `}
      </style>

      <div className="topbar">
        <div className="topbar-left">
          <div className="theme-logo-box">
            <AppLogo size={24} />
          </div>

          <div>
            <div className="topbar-brand">{systemName}</div>
            <div className="topbar-subtitle">
              {t("topbar.subtitle", "Hệ thống quản lý", "Management System")}
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <button className="topbar-lang" type="button">
            {isEn() ? "VI" : "EN"}
          </button>

          <div className="topbar-bell-wrap">
            <button
              className="topbar-bell-btn"
              onClick={() => setOpenNotify((prev) => !prev)}
              type="button"
            >
              <FaBell size={17} />
              {unreadCount > 0 && (
                <span className="topbar-badge">{unreadCount}</span>
              )}
            </button>

            {openNotify && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <div>
                    <div className="notification-title">
                      {t(
                        "notifications.systemTitle",
                        "Thông báo hệ thống",
                        "System Notifications"
                      )}
                    </div>
                    <div className="notification-count">
                      {notifications.length}{" "}
                      {t("notifications.count", "thông báo", "notifications")}
                    </div>
                  </div>

                  {notifications.length > 0 && (
                    <button
                      type="button"
                      className="notification-clear"
                      onClick={() => {
                        clearStoredNotifications();
                        setNotifications([]);
                      }}
                    >
                      {t("common.delete", "Xóa", "Clear")}
                    </button>
                  )}
                </div>

                <div className="notification-list">
                  {notifications.length === 0 ? (
                    <div className="notification-empty">
                      {t(
                        "notifications.empty",
                        "Chưa có thông báo nào",
                        "No notifications yet"
                      )}
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((item) => (
                      <div className="notification-item" key={item.id}>
                        <div className="notification-icon">
                          {getIcon(item.type)}
                        </div>

                        <div>
                          <div className="notification-item-title">
                            {translateText(item.title)}
                          </div>
                          <div className="notification-message">
                            {translateText(item.message)}
                          </div>
                          <div className="notification-time">
                            {translateText(item.time)}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  className="notification-footer"
                  onClick={() => {
                    setOpenNotify(false);
                    navigate("/notifications");
                  }}
                >
                  {t(
                    "notifications.viewAll",
                    "Xem tất cả thông báo",
                    "View all notifications"
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="topbar-user">
            <FaUserCircle size={29} />
            <div>
              <div className="topbar-username">{user?.username || "admin"}</div>
              <div className="topbar-role">{user?.role || "Admin"}</div>
            </div>
          </div>

          <button
            className="topbar-logout"
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
          >
            {t("auth.logout", "Đăng xuất", "Logout")}
          </button>
        </div>
      </div>
    </>
  );
}