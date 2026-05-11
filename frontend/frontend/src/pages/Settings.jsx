import { useEffect, useMemo, useState } from "react";
import i18n from "../i18n";
import {
  getSystemSettings,
  updateSystemSettings,
} from "../services/systemSettingService";
import { appNotify } from "../utils/notificationService";

const DEFAULT_THEME = "dark";
const DEFAULT_PRIMARY_COLOR = "#2ea8ff";
const DEFAULT_SYSTEM_NAME = "Bin Coffee";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  const value = i18n.t(key);
  if (value && value !== key) return value;
  return isEn() ? en || vi || key : vi || key;
};

const isValidHexColor = (value) =>
  /^#[0-9A-Fa-f]{6}$/.test(String(value || ""));

const safeColor = (value) => {
  return isValidHexColor(value) ? value : DEFAULT_PRIMARY_COLOR;
};

const safeTheme = (value) => {
  return value === "light" || value === "dark" ? value : DEFAULT_THEME;
};

const getInitialLanguage = () => {
  const saved =
    localStorage.getItem("app_language") ||
    localStorage.getItem("lang") ||
    localStorage.getItem("default_language");

  return saved === "en" ? "en" : "vi";
};

const getInitialSystemName = () => {
  return localStorage.getItem("system_name") || DEFAULT_SYSTEM_NAME;
};

const applyThemeToDocument = (themeValue, colorValue) => {
  const theme = safeTheme(themeValue);
  const color = safeColor(colorValue);

  localStorage.setItem("theme_mode", theme);
  localStorage.setItem("primary_color", color);

  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.setProperty("--primary-color", color);
};

const applyLanguage = async (languageValue) => {
  const language = languageValue === "en" ? "en" : "vi";

  localStorage.setItem("app_language", language);
  localStorage.setItem("lang", language);
  localStorage.setItem("default_language", language);

  await i18n.changeLanguage(language);

  window.dispatchEvent(new Event("app-language-changed"));
  window.dispatchEvent(new Event("app-settings-updated"));
};

const applyAppSettings = async (nextSettings) => {
  const theme = safeTheme(nextSettings.theme);
  const color = safeColor(nextSettings.primaryColor);
  const language = nextSettings.defaultLanguage === "en" ? "en" : "vi";
  const systemName = nextSettings.systemName?.trim() || DEFAULT_SYSTEM_NAME;

  localStorage.setItem("theme_mode", theme);
  localStorage.setItem("primary_color", color);
  localStorage.setItem("system_name", systemName);

  localStorage.setItem(
    "notifications.low_stock_enabled",
    String(Boolean(nextSettings.lowStockEnabled))
  );
  localStorage.setItem(
    "notifications.new_order_enabled",
    String(Boolean(nextSettings.newOrderEnabled))
  );
  localStorage.setItem(
    "notifications.invoice_enabled",
    String(Boolean(nextSettings.invoiceEnabled))
  );
  localStorage.setItem(
    "notifications.sound_enabled",
    String(Boolean(nextSettings.soundEnabled))
  );

  applyThemeToDocument(theme, color);
  await applyLanguage(language);

  window.dispatchEvent(new Event("app-settings-updated"));
};

const Settings = () => {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const rerender = () => forceUpdate((v) => v + 1);

    i18n.on("languageChanged", rerender);
    window.addEventListener("app-language-changed", rerender);
    window.addEventListener("app-settings-updated", rerender);

    return () => {
      i18n.off("languageChanged", rerender);
      window.removeEventListener("app-language-changed", rerender);
      window.removeEventListener("app-settings-updated", rerender);
    };
  }, []);

  const [activeTab, setActiveTab] = useState("general");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [settings, setSettings] = useState({
    systemName: getInitialSystemName(),
    defaultLanguage: getInitialLanguage(),

    timeZone: "GMT+7",
    dateFormat: "DD/MM/YYYY",

    storeName: DEFAULT_SYSTEM_NAME,
    storePhone: "",
    storeEmail: "",
    storeAddress: "",

    lowStockEnabled:
      localStorage.getItem("notifications.low_stock_enabled") !== "false",
    newOrderEnabled:
      localStorage.getItem("notifications.new_order_enabled") !== "false",
    invoiceEnabled:
      localStorage.getItem("notifications.invoice_enabled") !== "false",
    soundEnabled:
      localStorage.getItem("notifications.sound_enabled") === "true",

    theme: safeTheme(localStorage.getItem("theme_mode") || DEFAULT_THEME),
    primaryColor: safeColor(
      localStorage.getItem("primary_color") || DEFAULT_PRIMARY_COLOR
    ),

    openTime: "07:00",
    closeTime: "22:00",

    cashEnabled: true,
    bankEnabled: true,
    momoEnabled: false,

    facebook: "",
    instagram: "",

    autoBackup: false,
    retainDays: 30,
  });

  const tabs = useMemo(
    () => [
      { id: "general", label: t("settings.general", "Chung", "General") },
      { id: "store", label: t("settings.store", "Cửa hàng", "Store") },
      {
        id: "notifications",
        label: t("settings.notifications", "Thông báo", "Notifications"),
      },
      {
        id: "appearance",
        label: t("settings.appearance", "Giao diện", "Appearance"),
      },
      {
        id: "workingHours",
        label: t("settings.workingHours", "Giờ làm", "Working Hours"),
      },
      { id: "payment", label: t("settings.payment", "Thanh toán", "Payment") },
      {
        id: "social",
        label: t("settings.social", "Mạng xã hội", "Social Media"),
      },
      { id: "data", label: t("settings.data", "Dữ liệu", "Data") },
    ],
    [i18n.language]
  );

  const readValue = (list, key, fallback) => {
    const found = list.find(
      (x) =>
        x.settingKey === key ||
        x.SettingKey === key ||
        x.key === key ||
        x.Key === key
    );

    return found?.settingValue ?? found?.SettingValue ?? found?.value ?? fallback;
  };

  const readBoolean = (list, key, fallback) => {
    const value = readValue(list, key, fallback ? "true" : "false");
    return String(value).toLowerCase() === "true";
  };

  const loadSettings = async () => {
    try {
      setError("");

      const localTheme = safeTheme(
        localStorage.getItem("theme_mode") || DEFAULT_THEME
      );
      const localColor = safeColor(
        localStorage.getItem("primary_color") || DEFAULT_PRIMARY_COLOR
      );
      const localLanguage = getInitialLanguage();
      const localSystemName = getInitialSystemName();

      applyThemeToDocument(localTheme, localColor);

      const data = await getSystemSettings();
      const list = Array.isArray(data) ? data : data?.data || [];

      const loadedSettings = {
        systemName:
          localSystemName ||
          readValue(list, "general.system_name", DEFAULT_SYSTEM_NAME),

        defaultLanguage: localLanguage,

        timeZone: readValue(list, "general.time_zone", settings.timeZone),
        dateFormat: readValue(list, "general.date_format", settings.dateFormat),

        storeName: readValue(list, "store.name", settings.storeName),
        storePhone: readValue(list, "store.phone", settings.storePhone),
        storeEmail: readValue(list, "store.email", settings.storeEmail),
        storeAddress: readValue(list, "store.address", settings.storeAddress),

        lowStockEnabled:
          localStorage.getItem("notifications.low_stock_enabled") !== null
            ? localStorage.getItem("notifications.low_stock_enabled") === "true"
            : readBoolean(
                list,
                "notifications.low_stock_enabled",
                settings.lowStockEnabled
              ),

        newOrderEnabled:
          localStorage.getItem("notifications.new_order_enabled") !== null
            ? localStorage.getItem("notifications.new_order_enabled") === "true"
            : readBoolean(
                list,
                "notifications.new_order_enabled",
                settings.newOrderEnabled
              ),

        invoiceEnabled:
          localStorage.getItem("notifications.invoice_enabled") !== null
            ? localStorage.getItem("notifications.invoice_enabled") === "true"
            : readBoolean(
                list,
                "notifications.invoice_enabled",
                settings.invoiceEnabled
              ),

        soundEnabled:
          localStorage.getItem("notifications.sound_enabled") !== null
            ? localStorage.getItem("notifications.sound_enabled") === "true"
            : readBoolean(
                list,
                "notifications.sound_enabled",
                settings.soundEnabled
              ),

        theme: localTheme,
        primaryColor: localColor,

        openTime: readValue(list, "working_hours.open_time", settings.openTime),
        closeTime: readValue(
          list,
          "working_hours.close_time",
          settings.closeTime
        ),

        cashEnabled: readBoolean(
          list,
          "payment.cash_enabled",
          settings.cashEnabled
        ),
        bankEnabled: readBoolean(
          list,
          "payment.bank_enabled",
          settings.bankEnabled
        ),
        momoEnabled: readBoolean(
          list,
          "payment.momo_enabled",
          settings.momoEnabled
        ),

        facebook: readValue(list, "social.facebook", settings.facebook),
        instagram: readValue(list, "social.instagram", settings.instagram),

        autoBackup: readBoolean(list, "data.auto_backup", settings.autoBackup),
        retainDays: Number(
          readValue(list, "data.retain_days", settings.retainDays)
        ),
      };

      setSettings((prev) => ({
        ...prev,
        ...loadedSettings,
      }));

      await applyAppSettings(loadedSettings);
    } catch (err) {
      console.error("Load settings failed:", err);
      setError(
        t("settings.loadError", "Không thể tải cài đặt.", "Unable to load settings.")
      );
    }
  };

  useEffect(() => {
    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (field, value) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        [field]: value,
      };

      if (field === "theme" || field === "primaryColor") {
        applyThemeToDocument(next.theme, next.primaryColor);
      }

      if (field === "defaultLanguage") {
        applyLanguage(value);
      }

      return next;
    });
  };

  const handleSave = async () => {
    try {
      setMessage("");
      setError("");

      const nextSettings = {
        ...settings,
        systemName: settings.systemName?.trim() || DEFAULT_SYSTEM_NAME,
        theme: safeTheme(settings.theme),
        primaryColor: safeColor(settings.primaryColor),
        defaultLanguage: settings.defaultLanguage === "en" ? "en" : "vi",
      };

      const items = [
        {
          settingKey: "general.system_name",
          settingValue: nextSettings.systemName,
          dataType: "string",
        },
        {
          settingKey: "general.default_language",
          settingValue: nextSettings.defaultLanguage,
          dataType: "string",
        },
        {
          settingKey: "general.time_zone",
          settingValue: nextSettings.timeZone,
          dataType: "string",
        },
        {
          settingKey: "general.date_format",
          settingValue: nextSettings.dateFormat,
          dataType: "string",
        },
        {
          settingKey: "store.name",
          settingValue: nextSettings.storeName,
          dataType: "string",
        },
        {
          settingKey: "store.phone",
          settingValue: nextSettings.storePhone,
          dataType: "string",
        },
        {
          settingKey: "store.email",
          settingValue: nextSettings.storeEmail,
          dataType: "string",
        },
        {
          settingKey: "store.address",
          settingValue: nextSettings.storeAddress,
          dataType: "string",
        },
        {
          settingKey: "notifications.low_stock_enabled",
          settingValue: String(nextSettings.lowStockEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "notifications.new_order_enabled",
          settingValue: String(nextSettings.newOrderEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "notifications.invoice_enabled",
          settingValue: String(nextSettings.invoiceEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "notifications.sound_enabled",
          settingValue: String(nextSettings.soundEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "appearance.theme",
          settingValue: nextSettings.theme,
          dataType: "string",
        },
        {
          settingKey: "appearance.primary_color",
          settingValue: nextSettings.primaryColor,
          dataType: "string",
        },
        {
          settingKey: "working_hours.open_time",
          settingValue: nextSettings.openTime,
          dataType: "string",
        },
        {
          settingKey: "working_hours.close_time",
          settingValue: nextSettings.closeTime,
          dataType: "string",
        },
        {
          settingKey: "payment.cash_enabled",
          settingValue: String(nextSettings.cashEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "payment.bank_enabled",
          settingValue: String(nextSettings.bankEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "payment.momo_enabled",
          settingValue: String(nextSettings.momoEnabled),
          dataType: "boolean",
        },
        {
          settingKey: "social.facebook",
          settingValue: nextSettings.facebook,
          dataType: "string",
        },
        {
          settingKey: "social.instagram",
          settingValue: nextSettings.instagram,
          dataType: "string",
        },
        {
          settingKey: "data.auto_backup",
          settingValue: String(nextSettings.autoBackup),
          dataType: "boolean",
        },
        {
          settingKey: "data.retain_days",
          settingValue: String(nextSettings.retainDays),
          dataType: "number",
        },
      ];

      try {
        await updateSystemSettings(items);
      } catch (apiErr) {
        console.warn(
          "Save settings API failed, local settings still applied:",
          apiErr
        );
      }

      setSettings(nextSettings);
      await applyAppSettings(nextSettings);

      const successText = t(
        "settings.saved",
        "Lưu cài đặt thành công.",
        "Settings saved successfully."
      );

      setMessage(successText);
      appNotify.success(
        t("settings.title", "Cài đặt hệ thống", "System Settings"),
        successText
      );
    } catch (err) {
      console.error("Save settings failed:", err);

      const errorText = t(
        "settings.saveError",
        "Không thể lưu cài đặt.",
        "Unable to save settings."
      );

      setError(errorText);
      appNotify.error(
        t("settings.title", "Cài đặt hệ thống", "System Settings"),
        errorText
      );
    }
  };

  const renderGeneral = () => (
    <div className="settings-grid">
      <div>
        <label className="settings-label">
          {t("settings.systemName", "Tên hệ thống", "System Name")}
        </label>
        <input
          className="settings-input"
          value={settings.systemName}
          onChange={(e) => handleChange("systemName", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">
          {t("settings.defaultLanguage", "Ngôn ngữ mặc định", "Default Language")}
        </label>
        <select
          className="settings-input"
          value={settings.defaultLanguage}
          onChange={(e) => handleChange("defaultLanguage", e.target.value)}
        >
          <option value="vi">Tiếng Việt</option>
          <option value="en">English</option>
        </select>
      </div>

      <div>
        <label className="settings-label">
          {t("settings.timezone", "Múi giờ", "Time Zone")}
        </label>
        <input
          className="settings-input"
          value={settings.timeZone}
          onChange={(e) => handleChange("timeZone", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">
          {t("settings.dateFormat", "Định dạng ngày", "Date Format")}
        </label>
        <input
          className="settings-input"
          value={settings.dateFormat}
          onChange={(e) => handleChange("dateFormat", e.target.value)}
        />
      </div>
    </div>
  );

  const renderStore = () => (
    <div className="settings-grid">
      <div>
        <label className="settings-label">
          {t("settings.storeName", "Tên cửa hàng", "Store Name")}
        </label>
        <input
          className="settings-input"
          value={settings.storeName}
          onChange={(e) => handleChange("storeName", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">
          {t("settings.storePhone", "Số điện thoại", "Phone Number")}
        </label>
        <input
          className="settings-input"
          value={settings.storePhone}
          onChange={(e) => handleChange("storePhone", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">Email</label>
        <input
          className="settings-input"
          value={settings.storeEmail}
          onChange={(e) => handleChange("storeEmail", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">
          {t("settings.storeAddress", "Địa chỉ", "Address")}
        </label>
        <input
          className="settings-input"
          value={settings.storeAddress}
          onChange={(e) => handleChange("storeAddress", e.target.value)}
        />
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="settings-check-list">
      {[
        [
          "lowStockEnabled",
          t("settings.lowStock", "Cảnh báo sắp hết hàng", "Low stock alert"),
        ],
        [
          "newOrderEnabled",
          t(
            "settings.newOrder",
            "Thông báo đơn hàng mới",
            "New order notification"
          ),
        ],
        [
          "invoiceEnabled",
          t("settings.invoice", "Thông báo hóa đơn", "Invoice notification"),
        ],
        [
          "soundEnabled",
          t("settings.sound", "Âm thanh thông báo", "Notification sound"),
        ],
      ].map(([field, label]) => (
        <label className="settings-check" key={field}>
          <span>{label}</span>
          <input
            type="checkbox"
            checked={Boolean(settings[field])}
            onChange={(e) => handleChange(field, e.target.checked)}
          />
        </label>
      ))}
    </div>
  );

  const renderAppearance = () => (
    <div className="settings-grid">
      <div>
        <label className="settings-label">
          {t("settings.theme", "Giao diện", "Theme")}
        </label>
        <select
          className="settings-input"
          value={settings.theme}
          onChange={(e) => handleChange("theme", e.target.value)}
        >
          <option value="dark">{t("settings.dark", "Tối", "Dark")}</option>
          <option value="light">{t("settings.light", "Sáng", "Light")}</option>
        </select>
      </div>

      <div>
        <label className="settings-label">
          {t("settings.primaryColor", "Màu chính", "Primary Color")}
        </label>
        <div className="settings-color-row">
          <input
            type="color"
            className="settings-color"
            value={safeColor(settings.primaryColor)}
            onChange={(e) => handleChange("primaryColor", e.target.value)}
          />
          <input
            className="settings-input"
            value={settings.primaryColor}
            onChange={(e) => handleChange("primaryColor", e.target.value)}
            onBlur={() =>
              handleChange("primaryColor", safeColor(settings.primaryColor))
            }
          />
        </div>
      </div>
    </div>
  );

  const renderWorkingHours = () => (
    <div className="settings-grid">
      <div>
        <label className="settings-label">
          {t("settings.openTime", "Giờ mở cửa", "Opening Time")}
        </label>
        <input
          type="time"
          className="settings-input"
          value={settings.openTime}
          onChange={(e) => handleChange("openTime", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">
          {t("settings.closeTime", "Giờ đóng cửa", "Closing Time")}
        </label>
        <input
          type="time"
          className="settings-input"
          value={settings.closeTime}
          onChange={(e) => handleChange("closeTime", e.target.value)}
        />
      </div>
    </div>
  );

  const renderPayment = () => (
    <div className="settings-check-list">
      {[
        ["cashEnabled", t("common.cash", "Tiền mặt", "Cash")],
        [
          "bankEnabled",
          t("common.bankTransfer", "Chuyển khoản", "Bank transfer"),
        ],
        ["momoEnabled", "MoMo"],
      ].map(([field, label]) => (
        <label className="settings-check" key={field}>
          <span>{label}</span>
          <input
            type="checkbox"
            checked={Boolean(settings[field])}
            onChange={(e) => handleChange(field, e.target.checked)}
          />
        </label>
      ))}
    </div>
  );

  const renderSocial = () => (
    <div className="settings-grid">
      <div>
        <label className="settings-label">Facebook</label>
        <input
          className="settings-input"
          value={settings.facebook}
          onChange={(e) => handleChange("facebook", e.target.value)}
        />
      </div>

      <div>
        <label className="settings-label">Instagram</label>
        <input
          className="settings-input"
          value={settings.instagram}
          onChange={(e) => handleChange("instagram", e.target.value)}
        />
      </div>
    </div>
  );

  const renderData = () => (
    <div className="settings-grid">
      <label className="settings-check">
        <span>{t("settings.autoBackup", "Tự động sao lưu", "Auto Backup")}</span>
        <input
          type="checkbox"
          checked={Boolean(settings.autoBackup)}
          onChange={(e) => handleChange("autoBackup", e.target.checked)}
        />
      </label>

      <div>
        <label className="settings-label">
          {t("settings.retainDays", "Số ngày lưu dữ liệu", "Data retention days")}
        </label>
        <input
          type="number"
          className="settings-input"
          value={settings.retainDays}
          onChange={(e) => handleChange("retainDays", Number(e.target.value))}
        />
      </div>
    </div>
  );

  const renderContent = () => {
    if (activeTab === "store") return renderStore();
    if (activeTab === "notifications") return renderNotifications();
    if (activeTab === "appearance") return renderAppearance();
    if (activeTab === "workingHours") return renderWorkingHours();
    if (activeTab === "payment") return renderPayment();
    if (activeTab === "social") return renderSocial();
    if (activeTab === "data") return renderData();

    return renderGeneral();
  };

  const activeTitle =
    tabs.find((item) => item.id === activeTab)?.label ||
    t("settings.general", "Chung", "General");

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .settings-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .settings-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 800;
            margin-bottom: 0.2rem;
          }

          .settings-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .settings-save-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            padding: 0.72rem 1.15rem;
            font-weight: 800;
            box-shadow: 0 14px 28px color-mix(in srgb, var(--primary-color) 22%, transparent);
          }

          .settings-save-btn:hover {
            filter: brightness(0.96);
          }

          .settings-body {
            display: grid;
            grid-template-columns: 330px minmax(0, 1fr);
            gap: 1.25rem;
            margin-top: 1.35rem;
          }

          .settings-tabs {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            padding: 0.85rem;
            height: fit-content;
          }

          .settings-tab {
            width: 100%;
            border: 1px solid var(--border-soft);
            background: var(--bg-card);
            color: var(--text-main);
            border-radius: 14px;
            padding: 0.82rem 0.95rem;
            text-align: left;
            font-weight: 700;
            transition: all 0.2s ease;
          }

          .settings-tab:hover {
            border-color: var(--primary-color);
            color: var(--primary-color);
          }

          .settings-tab-active {
            background: color-mix(in srgb, var(--primary-color) 14%, var(--bg-card));
            border-color: var(--primary-color);
            color: var(--text-strong);
          }

          .settings-panel {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            overflow: hidden;
          }

          .settings-panel-header {
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-card));
            border-bottom: 1px solid var(--border-main);
            padding: 0.9rem 1rem;
            font-weight: 800;
            color: var(--text-strong);
          }

          .settings-panel-body {
            padding: 1rem;
          }

          .settings-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1rem;
          }

          .settings-label {
            display: block;
            color: var(--text-strong);
            font-weight: 700;
            margin-bottom: 0.45rem;
          }

          .settings-input {
            width: 100%;
            min-height: 44px;
            border-radius: 14px;
            border: 1px solid var(--border-soft);
            background: var(--bg-input);
            color: var(--text-main);
            padding: 0.55rem 0.75rem;
            outline: none;
          }

          .settings-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .settings-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .settings-color-row {
            display: grid;
            grid-template-columns: 70px 1fr;
            gap: 0.75rem;
            align-items: center;
          }

          .settings-color {
            width: 70px;
            height: 44px;
            border-radius: 14px;
            border: 1px solid var(--border-soft);
            background: var(--bg-input);
            padding: 0.25rem;
          }

          .settings-check-list {
            display: grid;
            gap: 0.85rem;
          }

          .settings-check {
            min-height: 50px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            border: 1px solid var(--border-soft);
            background: var(--bg-card);
            color: var(--text-main);
            border-radius: 16px;
            padding: 0.75rem 0.95rem;
            font-weight: 700;
          }

          .settings-check input {
            width: 20px;
            height: 20px;
            accent-color: var(--primary-color);
          }

          .settings-alert-success {
            background: color-mix(in srgb, #22c55e 14%, var(--bg-card));
            border: 1px solid color-mix(in srgb, #22c55e 40%, var(--border-main));
            color: color-mix(in srgb, #22c55e 75%, var(--text-main));
            border-radius: 14px;
            padding: 0.85rem 1rem;
            margin-top: 1rem;
            font-weight: 700;
          }

          .settings-alert-error {
            background: color-mix(in srgb, #ef4444 14%, var(--bg-card));
            border: 1px solid color-mix(in srgb, #ef4444 40%, var(--border-main));
            color: color-mix(in srgb, #ef4444 80%, var(--text-main));
            border-radius: 14px;
            padding: 0.85rem 1rem;
            margin-top: 1rem;
            font-weight: 700;
          }

          @media (max-width: 991.98px) {
            .settings-body {
              grid-template-columns: 1fr;
            }

            .settings-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div className="settings-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <h2 className="settings-title">
              {t("settings.title", "Cài đặt hệ thống", "System Settings")}
            </h2>
            <p className="settings-subtitle">
              {t(
                "settings.subtitle",
                "Quản lý cấu hình và tùy chỉnh hệ thống",
                "Manage configuration and customize the system"
              )}
            </p>
          </div>

          <button
            className="settings-save-btn"
            onClick={handleSave}
            type="button"
          >
            {t("common.saveChanges", "Lưu thay đổi", "Save Changes")}
          </button>
        </div>

        {message && <div className="settings-alert-success">{message}</div>}
        {error && <div className="settings-alert-error">{error}</div>}

        <div className="settings-body">
          <div className="settings-tabs">
            <div className="d-grid gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`settings-tab ${
                    activeTab === tab.id ? "settings-tab-active" : ""
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-panel">
            <div className="settings-panel-header">{activeTitle}</div>
            <div className="settings-panel-body">{renderContent()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;