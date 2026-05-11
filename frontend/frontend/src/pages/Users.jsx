import { useEffect, useMemo, useState } from "react";
import * as userService from "../services/userService";
import i18n from "../i18n";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const translateDynamicText = (text) => {
  const value = String(text || "");
  if (!isEn()) return value;

  const map = {
    "Người dùng": "Users",
    "Quản lý tài khoản từ backend mới.": "Manage accounts from the new backend.",
    "Mã": "ID",
    "Tên đăng nhập": "Username",
    "Họ tên": "Full name",
    "Số điện thoại": "Phone number",
    "Vai trò": "Role",
    "Trạng thái": "Status",
    "Thao tác": "Actions",
    "Hoạt động": "Active",
    "Khóa": "Lock",
    "Đã khóa": "Locked",
    "Mở khóa": "Unlock",
    "Nhân viên 02": "Employee 02",
    "Quản trị viên": "Administrator",
    "Quản lý": "Manager",
    "Nhân viên": "Staff",
    "admin": "admin",
    "manager": "manager",
    "staff": "staff",
  };

  let result = value;

  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const getFunction = (names) => {
  for (const name of names) {
    if (typeof userService?.[name] === "function") {
      return userService[name];
    }
  }
  return null;
};

const getUserId = (user) =>
  user?.userId ??
  user?.UserId ??
  user?.id ??
  user?.Id;

const getUsername = (user) =>
  user?.username ??
  user?.Username ??
  user?.userName ??
  user?.UserName ??
  "-";

const getFullName = (user) =>
  user?.fullName ??
  user?.FullName ??
  user?.name ??
  user?.Name ??
  "-";

const getEmail = (user) =>
  user?.email ??
  user?.Email ??
  "-";

const getPhone = (user) =>
  user?.phoneNumber ??
  user?.PhoneNumber ??
  user?.phone ??
  user?.Phone ??
  "-";

const getRole = (user) =>
  user?.role ??
  user?.Role ??
  "-";

const getStatus = (user) =>
  String(user?.status ?? user?.Status ?? "active").toLowerCase();

const getStatusLabel = (status) => {
  const s = String(status || "").toLowerCase();

  if (
    s === "active" ||
    s === "hoatdong" ||
    s === "hoạt động" ||
    s === "enabled"
  ) {
    return t("users.active", "Hoạt động", "Active");
  }

  if (
    s === "locked" ||
    s === "blocked" ||
    s === "disabled" ||
    s === "khoa" ||
    s === "khóa"
  ) {
    return t("users.locked", "Đã khóa", "Locked");
  }

  return translateDynamicText(status);
};

const getRoleLabel = (role) => {
  const s = String(role || "").toLowerCase();

  if (s === "admin") return t("users.admin", "Quản trị viên", "Administrator");
  if (s === "manager") return t("users.manager", "Quản lý", "Manager");
  if (s === "staff") return t("users.staff", "Nhân viên", "Staff");

  return translateDynamicText(role);
};

const getStatusClass = (status) => {
  const s = String(status || "").toLowerCase();

  if (
    s === "active" ||
    s === "hoatdong" ||
    s === "hoạt động" ||
    s === "enabled"
  ) {
    return "users-badge users-badge-success";
  }

  return "users-badge users-badge-danger";
};

const getRoleClass = (role) => {
  const s = String(role || "").toLowerCase();

  if (s === "admin") return "users-role users-role-admin";
  if (s === "manager") return "users-role users-role-manager";
  return "users-role users-role-staff";
};

const Users = () => {
  const [, forceUpdate] = useState(0);

  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);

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

  const getUsersFn = getFunction([
    "getUsers",
    "getUserList",
    "getAllUsers",
    "getUserAccounts",
  ]);

  const updateStatusFn = getFunction([
    "updateUserStatus",
    "changeUserStatus",
    "lockUser",
    "updateStatus",
  ]);

  const loadUsers = async () => {
    try {
      setLoading(true);

      if (!getUsersFn) {
        setUsers([]);
        return;
      }

      const data = await getUsersFn();
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setUsers(normalized);
    } catch (error) {
      console.error("Load users failed:", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return users.filter((user) => {
      const username = getUsername(user).toLowerCase();
      const fullName = getFullName(user).toLowerCase();
      const email = getEmail(user).toLowerCase();
      const phone = getPhone(user).toLowerCase();
      const role = getRole(user).toLowerCase();

      return (
        !text ||
        username.includes(text) ||
        fullName.includes(text) ||
        translateDynamicText(fullName).toLowerCase().includes(text) ||
        email.includes(text) ||
        phone.includes(text) ||
        role.includes(text)
      );
    });
  }, [users, keyword, i18n.language]);

  const handleToggleStatus = async (user) => {
    if (!updateStatusFn) return;

    const id = getUserId(user);
    const current = getStatus(user);
    const isActive =
      current === "active" ||
      current === "hoatdong" ||
      current === "hoạt động" ||
      current === "enabled";

    const nextStatus = isActive ? "locked" : "active";

    const ok = window.confirm(
      isEn()
        ? `${isActive ? "Lock" : "Unlock"} account ${getUsername(user)}?`
        : `${isActive ? "Khóa" : "Mở khóa"} tài khoản ${getUsername(user)}?`
    );

    if (!ok) return;

    try {
      await updateStatusFn(id, nextStatus);
      await loadUsers();
    } catch (error) {
      console.error("Update user status failed:", error);
      alert(t("common.error", "Lỗi", "Error"));
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .users-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .users-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .users-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .users-search-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 0.85rem;
            box-shadow: var(--shadow-main);
          }

          .users-input {
            width: 100%;
            min-height: 44px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.55rem 0.78rem;
            outline: none;
          }

          .users-input::placeholder {
            color: var(--text-muted);
            opacity: 1;
          }

          .users-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .users-table-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            overflow-x: auto;
          }

          .users-table {
            width: 100%;
            min-width: 980px;
            border-collapse: collapse;
          }

          .users-table thead th {
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
            color: var(--text-strong);
            font-weight: 850;
            font-size: 0.92rem;
            padding: 0.78rem;
            border-bottom: 1px solid var(--border-soft);
            white-space: nowrap;
          }

          .users-table tbody td {
            color: var(--text-main);
            padding: 0.78rem;
            border-bottom: 1px solid var(--border-soft);
            vertical-align: middle;
          }

          .users-table tbody tr:hover {
            background: color-mix(in srgb, var(--primary-color) 7%, transparent);
          }

          .users-role {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            padding: 0.33rem 0.75rem;
            font-size: 0.8rem;
            font-weight: 850;
            text-transform: capitalize;
          }

          .users-role-admin {
            color: #db2777;
            background: color-mix(in srgb, #f9a8d4 20%, transparent);
            border: 1px solid color-mix(in srgb, #f9a8d4 45%, transparent);
          }

          .users-role-manager {
            color: #d97706;
            background: color-mix(in srgb, #facc15 18%, transparent);
            border: 1px solid color-mix(in srgb, #facc15 45%, transparent);
          }

          .users-role-staff {
            color: #0891b2;
            background: color-mix(in srgb, #67e8f9 18%, transparent);
            border: 1px solid color-mix(in srgb, #67e8f9 45%, transparent);
          }

          .users-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            padding: 0.33rem 0.75rem;
            font-size: 0.8rem;
            font-weight: 850;
          }

          .users-badge-success {
            color: #16a34a;
            background: color-mix(in srgb, #22c55e 14%, transparent);
            border: 1px solid color-mix(in srgb, #22c55e 35%, transparent);
          }

          .users-badge-danger {
            color: #ef4444;
            background: color-mix(in srgb, #ef4444 14%, transparent);
            border: 1px solid color-mix(in srgb, #ef4444 35%, transparent);
          }

          .users-action-btn {
            border-radius: 999px;
            padding: 0.38rem 0.8rem;
            font-size: 0.85rem;
            font-weight: 850;
            background: transparent;
            border: 1px solid #ef4444;
            color: #ef4444;
          }

          .users-action-btn:hover {
            background: color-mix(in srgb, #ef4444 12%, transparent);
          }

          .users-unlock-btn {
            border-color: #16a34a;
            color: #16a34a;
          }

          .users-unlock-btn:hover {
            background: color-mix(in srgb, #22c55e 12%, transparent);
          }

          .users-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }
        `}
      </style>

      <div className="users-page-card">
        <div className="mb-4">
          <h2 className="users-title">
            {t("users.title", "Người dùng", "Users")}
          </h2>
          <p className="users-subtitle">
            {t(
              "users.subtitle",
              "Quản lý tài khoản từ backend mới.",
              "Manage accounts from the new backend."
            )}
          </p>
        </div>

        <div className="users-search-card mb-4">
          <input
            className="users-input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t(
              "users.searchPlaceholder",
              "Tìm theo tên đăng nhập, họ tên, email hoặc số điện thoại...",
              "Search by username, full name, email or phone..."
            )}
          />
        </div>

        <div className="users-table-card">
          {loading ? (
            <div className="users-empty">
              {t("common.loading", "Đang tải...", "Loading...")}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="users-empty">
              {t("common.noData", "Không có dữ liệu phù hợp.", "No matching data.")}
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>{t("common.id", "Mã", "ID")}</th>
                  <th>{t("users.username", "Tên đăng nhập", "Username")}</th>
                  <th>{t("users.fullName", "Họ tên", "Full name")}</th>
                  <th>Email</th>
                  <th>{t("users.phoneNumber", "Số điện thoại", "Phone number")}</th>
                  <th>{t("users.role", "Vai trò", "Role")}</th>
                  <th>{t("common.status", "Trạng thái", "Status")}</th>
                  <th>{t("common.action", "Thao tác", "Actions")}</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => {
                  const status = getStatus(user);
                  const role = getRole(user);
                  const isActive =
                    status === "active" ||
                    status === "hoatdong" ||
                    status === "hoạt động" ||
                    status === "enabled";

                  return (
                    <tr key={getUserId(user)}>
                      <td>#{getUserId(user)}</td>
                      <td>{getUsername(user)}</td>
                      <td>{translateDynamicText(getFullName(user))}</td>
                      <td>{getEmail(user)}</td>
                      <td>{getPhone(user)}</td>
                      <td>
                        <span className={getRoleClass(role)}>
                          {getRoleLabel(role)}
                        </span>
                      </td>
                      <td>
                        <span className={getStatusClass(status)}>
                          {getStatusLabel(status)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`users-action-btn ${
                            isActive ? "" : "users-unlock-btn"
                          }`}
                          onClick={() => handleToggleStatus(user)}
                        >
                          {isActive
                            ? t("users.lock", "Khóa", "Lock")
                            : t("users.unlock", "Mở khóa", "Unlock")}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Users;