import { useEffect, useState } from "react";
import * as userService from "../services/userService";
import i18n from "../i18n";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const getFunction = (names) => {
  for (const name of names) {
    if (typeof userService?.[name] === "function") {
      return userService[name];
    }
  }
  return null;
};

const ChangePassword = () => {
  const [, forceUpdate] = useState(0);
  const currentUser = getCurrentUser();

  const [form, setForm] = useState({
    username: currentUser?.username || currentUser?.Username || "admin",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  const changePasswordFn = getFunction([
    "changePassword",
    "updatePassword",
    "changeUserPassword",
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    if (!form.currentPassword.trim()) {
      return t(
        "changePassword.currentPasswordRequired",
        "Vui lòng nhập mật khẩu hiện tại.",
        "Please enter your current password."
      );
    }

    if (!form.newPassword.trim()) {
      return t(
        "changePassword.newPasswordRequired",
        "Vui lòng nhập mật khẩu mới.",
        "Please enter a new password."
      );
    }

    if (form.newPassword.length < 6) {
      return t(
        "changePassword.passwordMinLength",
        "Mật khẩu mới phải có ít nhất 6 ký tự.",
        "New password must be at least 6 characters."
      );
    }

    if (form.newPassword !== form.confirmPassword) {
      return t(
        "changePassword.confirmPasswordNotMatch",
        "Xác nhận mật khẩu mới không khớp.",
        "Confirm password does not match."
      );
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const validateMessage = validate();

    if (validateMessage) {
      setError(validateMessage);
      return;
    }

    try {
      setLoading(true);

      if (changePasswordFn) {
        await changePasswordFn({
          username: form.username,
          currentPassword: form.currentPassword,
          oldPassword: form.currentPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        });
      }

      setMessage(
        t(
          "changePassword.success",
          "Đổi mật khẩu thành công.",
          "Password changed successfully."
        )
      );

      setForm((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    } catch (err) {
      console.error("Change password failed:", err);

      setError(
        err?.response?.data?.message ||
          t(
            "changePassword.error",
            "Không thể đổi mật khẩu. Vui lòng kiểm tra lại thông tin.",
            "Unable to change password. Please check your information."
          )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .change-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
            min-height: 520px;
          }

          .change-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .change-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .change-form-card {
            width: min(760px, 100%);
            margin: 1.5rem auto 0;
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            padding: 1.35rem;
          }

          .change-label {
            color: var(--text-strong);
            font-weight: 800;
            margin-bottom: 0.45rem;
            font-size: 0.92rem;
          }

          .change-input {
            width: 100%;
            min-height: 45px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.58rem 0.78rem;
            outline: none;
          }

          .change-input::placeholder {
            color: var(--text-muted);
            opacity: 1;
          }

          .change-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .change-input:disabled {
            opacity: 0.82;
            cursor: not-allowed;
          }

          .change-primary-btn {
            width: 100%;
            min-height: 48px;
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            font-weight: 850;
          }

          .change-primary-btn:hover {
            filter: brightness(0.96);
          }

          .change-primary-btn:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .change-alert {
            border-radius: 16px;
            padding: 0.85rem 1rem;
            font-weight: 700;
          }
        `}
      </style>

      <div className="change-page-card">
        <div className="mb-4">
          <h2 className="change-title">
            {t("changePassword.title", "Đổi mật khẩu", "Change Password")}
          </h2>
          <p className="change-subtitle">
            {t(
              "changePassword.subtitle",
              "Cập nhật mật khẩu cho tài khoản hiện tại.",
              "Update the password for your current account."
            )}
          </p>
        </div>

        <form className="change-form-card" onSubmit={handleSubmit}>
          {message && (
            <div className="alert alert-success change-alert">{message}</div>
          )}

          {error && (
            <div className="alert alert-danger change-alert">{error}</div>
          )}

          <div className="mb-3">
            <label className="change-label">
              {t("users.username", "Tên đăng nhập", "Username")}
            </label>
            <input
              className="change-input"
              name="username"
              value={form.username}
              onChange={handleChange}
              disabled
            />
          </div>

          <div className="mb-3">
            <label className="change-label">
              {t(
                "changePassword.currentPassword",
                "Mật khẩu hiện tại",
                "Current password"
              )}
            </label>
            <input
              className="change-input"
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder={t(
                "changePassword.currentPasswordPlaceholder",
                "Nhập mật khẩu hiện tại",
                "Enter current password"
              )}
            />
          </div>

          <div className="mb-3">
            <label className="change-label">
              {t("changePassword.newPassword", "Mật khẩu mới", "New password")}
            </label>
            <input
              className="change-input"
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder={t(
                "changePassword.newPasswordPlaceholder",
                "Nhập mật khẩu mới",
                "Enter new password"
              )}
            />
          </div>

          <div className="mb-4">
            <label className="change-label">
              {t(
                "changePassword.confirmPassword",
                "Xác nhận mật khẩu mới",
                "Confirm new password"
              )}
            </label>
            <input
              className="change-input"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder={t(
                "changePassword.confirmPasswordPlaceholder",
                "Nhập lại mật khẩu mới",
                "Re-enter new password"
              )}
            />
          </div>

          <button className="change-primary-btn" type="submit" disabled={loading}>
            {loading
              ? t("common.loading", "Đang xử lý...", "Processing...")
              : t("changePassword.submit", "Đổi mật khẩu", "Change Password")}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;