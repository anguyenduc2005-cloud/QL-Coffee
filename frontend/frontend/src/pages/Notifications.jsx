import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import i18n from "../i18n";
import { getStoredNotifications } from "../utils/notificationService";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const translateDynamicText = (text) => {
  const value = String(text || "");
  if (!isEn()) return value;

  const map = {
    "Tất cả thông báo": "All Notifications",
    "Danh sách thông báo hệ thống của Bin Coffee.":
      "System notification list for Bin Coffee.",
    "Thông báo hệ thống": "System Notifications",
    "Cảnh báo kho": "Inventory Alert",
    "Có nguyên liệu sắp hết hàng, vui lòng kiểm tra kho.":
      "Some ingredients are running low. Please check inventory.",
    "Đơn hàng mới": "New Order",
    "Hệ thống vừa ghi nhận đơn hàng mới.":
      "The system has just recorded a new order.",
    "Báo cáo ca làm": "Shift Report",
    "Nhân viên đã gửi báo cáo ca làm mới.":
      "An employee has submitted a new shift report.",
    "Cài đặt hệ thống": "System Settings",
    "Lưu cài đặt thành công.": "Settings saved successfully.",
    "Vừa xong": "Just now",
    "phút trước": "minutes ago",
    "Chưa có thông báo nào": "No notifications yet",
  };

  let result = value;

  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const fallbackNotifications = [
  {
    id: 1,
    title: "Cảnh báo kho",
    message: "Có nguyên liệu sắp hết hàng, vui lòng kiểm tra kho.",
    time: "Vừa xong",
    type: "warning",
  },
  {
    id: 2,
    title: "Đơn hàng mới",
    message: "Hệ thống vừa ghi nhận đơn hàng mới.",
    time: "5 phút trước",
    type: "success",
  },
  {
    id: 3,
    title: "Báo cáo ca làm",
    message: "Nhân viên đã gửi báo cáo ca làm mới.",
    time: "10 phút trước",
    type: "info",
  },
];

export default function Notifications() {
  const [, forceUpdate] = useState(0);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = () => {
    const stored = getStoredNotifications();
    setNotifications(stored.length > 0 ? stored : fallbackNotifications);
  };

  useEffect(() => {
    loadNotifications();

    const rerender = () => forceUpdate((v) => v + 1);

    i18n.on("languageChanged", rerender);
    window.addEventListener("app-language-changed", rerender);
    window.addEventListener("app-settings-updated", rerender);
    window.addEventListener("app-notification", loadNotifications);
    window.addEventListener("app-notifications-updated", loadNotifications);

    return () => {
      i18n.off("languageChanged", rerender);
      window.removeEventListener("app-language-changed", rerender);
      window.removeEventListener("app-settings-updated", rerender);
      window.removeEventListener("app-notification", loadNotifications);
      window.removeEventListener("app-notifications-updated", loadNotifications);
    };
  }, []);

  const getIcon = (type) => {
    if (type === "warning") return "⚠️";
    if (type === "error") return "❌";
    if (type === "success") return "✅";
    if (type === "info") return "🔔";
    return "🔔";
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .notify-page {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            padding: 1.5rem;
            color: var(--text-main);
          }

          .notify-title {
            font-size: 2rem;
            font-weight: 850;
            color: var(--text-strong);
            margin-bottom: 0.25rem;
          }

          .notify-subtitle {
            color: var(--text-secondary);
            margin-bottom: 1.5rem;
          }

          .notify-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 18px;
            padding: 1rem;
            display: flex;
            gap: 1rem;
            margin-bottom: 1rem;
          }

          .notify-card:hover {
            background: color-mix(in srgb, var(--primary-color) 7%, var(--bg-card-2));
          }

          .notify-icon {
            width: 46px;
            height: 46px;
            border-radius: 14px;
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-input));
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            flex-shrink: 0;
          }

          .notify-card-title {
            font-weight: 850;
            color: var(--text-strong);
            margin-bottom: 0.25rem;
          }

          .notify-message {
            color: var(--text-main);
          }

          .notify-time {
            margin-top: 0.35rem;
            font-size: 0.85rem;
            color: var(--text-secondary);
          }

          .notify-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
            font-weight: 700;
          }
        `}
      </style>

      <div className="notify-page">
        <h2 className="notify-title">
          <FaBell className="me-2" />
          {t("notifications.title", "Tất cả thông báo", "All Notifications")}
        </h2>

        <p className="notify-subtitle">
          {t(
            "notifications.subtitle",
            "Danh sách thông báo hệ thống của Bin Coffee.",
            "System notification list for Bin Coffee."
          )}
        </p>

        {notifications.length === 0 ? (
          <div className="notify-empty">
            {t(
              "notifications.empty",
              "Chưa có thông báo nào",
              "No notifications yet"
            )}
          </div>
        ) : (
          notifications.map((item) => (
            <div className="notify-card" key={item.id}>
              <div className="notify-icon">{getIcon(item.type)}</div>

              <div>
                <div className="notify-card-title">
                  {translateDynamicText(item.title)}
                </div>
                <div className="notify-message">
                  {translateDynamicText(item.message)}
                </div>
                <div className="notify-time">
                  {translateDynamicText(item.time)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}