const STORAGE_KEY = "app_notifications";

const readSetting = (key, fallback = "true") => {
  return localStorage.getItem(key) ?? fallback;
};

export const notificationSettings = {
  lowStockEnabled: () =>
    readSetting("notifications.low_stock_enabled", "true") === "true",

  newOrderEnabled: () =>
    readSetting("notifications.new_order_enabled", "true") === "true",

  invoiceEnabled: () =>
    readSetting("notifications.invoice_enabled", "true") === "true",

  soundEnabled: () =>
    readSetting("notifications.sound_enabled", "false") === "true",
};

export const getStoredNotifications = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

export const saveStoredNotifications = (items) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
};

export const clearStoredNotifications = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("app-notifications-updated"));
};

const playSound = () => {
  if (!notificationSettings.soundEnabled()) return;

  try {
    const audio = new Audio("/sounds/notification.mp3");
    audio.volume = 0.45;
    audio.play().catch(() => {});
  } catch {
    // ignore
  }
};

const notify = (type, title, message) => {
  const notification = {
    id: Date.now() + Math.random(),
    type,
    title,
    message,
    time: new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    createdAt: new Date().toISOString(),
    read: false,
  };

  const oldItems = getStoredNotifications();
  saveStoredNotifications([notification, ...oldItems]);

  window.dispatchEvent(
    new CustomEvent("app-notification", {
      detail: notification,
    })
  );

  window.dispatchEvent(new CustomEvent("app-notifications-updated"));

  playSound();
};

export const appNotify = {
  success: (title, message) => notify("success", title, message),
  error: (title, message) => notify("error", title, message),
  warning: (title, message) => notify("warning", title, message),
  info: (title, message) => notify("info", title, message),

  newOrder: (message = "Có đơn hàng mới vừa được tạo.") => {
    if (notificationSettings.newOrderEnabled()) {
      notify("success", "Đơn hàng mới", message);
    }
  },

  invoice: (message = "Hóa đơn vừa được xử lý.") => {
    if (notificationSettings.invoiceEnabled()) {
      notify("success", "Thông báo hóa đơn", message);
    }
  },

  lowStock: (message = "Có nguyên liệu sắp hết hàng.") => {
    if (notificationSettings.lowStockEnabled()) {
      notify("warning", "Cảnh báo kho", message);
    }
  },
};