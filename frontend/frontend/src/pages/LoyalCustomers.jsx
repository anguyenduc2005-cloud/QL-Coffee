import { useEffect, useMemo, useState } from "react";
import * as loyalCustomerService from "../services/loyalCustomerService";
import i18n from "../i18n";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const formatMoney = (value) => {
  const number = Number(value || 0);
  return isEn()
    ? `${number.toLocaleString("en-US")} VND`
    : `${number.toLocaleString("vi-VN")}đ`;
};

const formatNumber = (value) => {
  const number = Number(value || 0);
  return isEn()
    ? number.toLocaleString("en-US")
    : number.toLocaleString("vi-VN");
};

const translateDynamicText = (text) => {
  const value = String(text || "");
  if (!isEn()) return value;

  const map = {
    "Nguyễn Văn A": "Nguyen Van A",
    "Trần Thị B": "Tran Thi B",
    "Lê Văn C": "Le Van C",
    "Vàng": "Gold",
    "Bạc": "Silver",
    "Đồng": "Bronze",
    "Kim cương": "Diamond",
    "Hoạt động": "Active",
    "Khóa": "Locked",
    "Sửa": "Edit",
    "Xóa": "Delete",
  };

  let result = value;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const getFunction = (names) => {
  for (const name of names) {
    if (typeof loyalCustomerService?.[name] === "function") {
      return loyalCustomerService[name];
    }
  }
  return null;
};

const getCustomerId = (item) =>
  item?.customerId ?? item?.CustomerId ?? item?.id ?? item?.Id;

const getCustomerCode = (item) =>
  item?.customerCode ??
  item?.CustomerCode ??
  item?.code ??
  item?.Code ??
  `KH${String(getCustomerId(item) || "").padStart(3, "0")}`;

const getCustomerName = (item) =>
  item?.fullName ??
  item?.FullName ??
  item?.customerName ??
  item?.CustomerName ??
  item?.name ??
  item?.Name ??
  "-";

const getCustomerPhone = (item) =>
  item?.phoneNumber ??
  item?.PhoneNumber ??
  item?.phone ??
  item?.Phone ??
  "-";

const getCustomerTier = (item) =>
  item?.tier ??
  item?.Tier ??
  item?.rank ??
  item?.Rank ??
  item?.level ??
  item?.Level ??
  "Vàng";

const getCustomerPoints = (item) =>
  Number(item?.points ?? item?.Points ?? item?.rewardPoints ?? item?.RewardPoints ?? 0);

const getCustomerOrders = (item) =>
  Number(item?.orderCount ?? item?.OrderCount ?? item?.orders ?? item?.Orders ?? 0);

const getCustomerRevenue = (item) =>
  Number(
    item?.totalRevenue ??
      item?.TotalRevenue ??
      item?.revenue ??
      item?.Revenue ??
      item?.totalSpent ??
      item?.TotalSpent ??
      0
  );

const LoyalCustomers = () => {
  const [, forceUpdate] = useState(0);

  const [customers, setCustomers] = useState([]);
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

  const getCustomersFn = getFunction([
    "getLoyalCustomers",
    "getAllLoyalCustomers",
    "getCustomers",
    "getAllCustomers",
  ]);

  const deleteCustomerFn = getFunction([
    "deleteLoyalCustomer",
    "deleteCustomer",
    "removeCustomer",
  ]);

  const loadCustomers = async () => {
    try {
      setLoading(true);

      if (!getCustomersFn) {
        setCustomers([]);
        return;
      }

      const data = await getCustomersFn();
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setCustomers(normalized);
    } catch (error) {
      console.error("Load loyal customers failed:", error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return customers.filter((item) => {
      const code = getCustomerCode(item).toLowerCase();
      const name = getCustomerName(item).toLowerCase();
      const phone = getCustomerPhone(item).toLowerCase();

      return (
        !text ||
        code.includes(text) ||
        name.includes(text) ||
        translateDynamicText(name).toLowerCase().includes(text) ||
        phone.includes(text)
      );
    });
  }, [customers, keyword, i18n.language]);

  const stats = useMemo(() => {
    const total = customers.length;
    const totalPoints = customers.reduce(
      (sum, item) => sum + getCustomerPoints(item),
      0
    );
    const totalRevenue = customers.reduce(
      (sum, item) => sum + getCustomerRevenue(item),
      0
    );

    return { total, totalPoints, totalRevenue };
  }, [customers]);

  const handleDelete = async (item) => {
    if (!deleteCustomerFn) return;

    const ok = window.confirm(
      isEn()
        ? `Delete customer ${translateDynamicText(getCustomerName(item))}?`
        : `Xóa khách hàng ${getCustomerName(item)}?`
    );

    if (!ok) return;

    try {
      await deleteCustomerFn(getCustomerId(item));
      await loadCustomers();
    } catch (error) {
      console.error("Delete customer failed:", error);
      alert(t("common.error", "Lỗi", "Error"));
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .loyal-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .loyal-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .loyal-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .loyal-primary-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            padding: 0.72rem 1.05rem;
            font-weight: 850;
          }

          .loyal-primary-btn:hover {
            filter: brightness(0.96);
          }

          .loyal-stat-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            min-height: 112px;
          }

          .loyal-stat-label {
            color: var(--text-secondary);
            font-size: 0.92rem;
            font-weight: 650;
            margin-bottom: 0.35rem;
          }

          .loyal-stat-value {
            color: var(--text-strong);
            font-size: 2.15rem;
            font-weight: 850;
            line-height: 1.1;
          }

          .loyal-stat-success {
            color: #16a34a;
          }

          .loyal-stat-info {
            color: #22d3ee;
          }

          .loyal-filter-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 0.85rem;
            box-shadow: var(--shadow-main);
          }

          .loyal-input {
            width: 100%;
            min-height: 44px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.55rem 0.78rem;
            outline: none;
          }

          .loyal-input::placeholder {
            color: var(--text-muted);
            opacity: 1;
          }

          .loyal-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .loyal-table-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            overflow-x: auto;
          }

          .loyal-table {
            width: 100%;
            min-width: 920px;
            border-collapse: collapse;
          }

          .loyal-table thead th {
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
            color: var(--text-strong);
            font-weight: 850;
            font-size: 0.92rem;
            padding: 0.78rem;
            border-bottom: 1px solid var(--border-soft);
            white-space: nowrap;
          }

          .loyal-table tbody td {
            color: var(--text-main);
            padding: 0.75rem;
            border-bottom: 1px solid var(--border-soft);
            vertical-align: middle;
          }

          .loyal-table tbody tr:hover {
            background: color-mix(in srgb, var(--primary-color) 7%, transparent);
          }

          .loyal-tier {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            padding: 0.32rem 0.68rem;
            font-size: 0.8rem;
            font-weight: 850;
            color: #f59e0b;
            background: color-mix(in srgb, #facc15 18%, transparent);
            border: 1px solid color-mix(in srgb, #facc15 40%, transparent);
          }

          .loyal-action-btn {
            border-radius: 999px;
            padding: 0.38rem 0.72rem;
            font-size: 0.85rem;
            font-weight: 800;
            background: transparent;
          }

          .loyal-edit-btn {
            border: 1px solid var(--primary-color);
            color: var(--primary-color);
          }

          .loyal-edit-btn:hover {
            background: color-mix(in srgb, var(--primary-color) 12%, transparent);
          }

          .loyal-delete-btn {
            border: 1px solid #ef4444;
            color: #ef4444;
          }

          .loyal-delete-btn:hover {
            background: color-mix(in srgb, #ef4444 12%, transparent);
          }

          .loyal-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }
        `}
      </style>

      <div className="loyal-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="loyal-title">
              {t("customers.title", "Khách hàng thân thiết", "Loyal Customers")}
            </h2>
            <p className="loyal-subtitle">
              {t(
                "customers.subtitle",
                "Quản lý hội viên và điểm thưởng",
                "Manage members and reward points"
              )}
            </p>
          </div>

          <button type="button" className="loyal-primary-btn">
            + {t("customers.addCustomer", "Thêm khách hàng", "Add customer")}
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-4">
            <div className="loyal-stat-card">
              <div className="loyal-stat-label">
                {t("customers.totalCustomers", "Tổng khách hàng", "Total customers")}
              </div>
              <div className="loyal-stat-value">{stats.total}</div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="loyal-stat-card">
              <div className="loyal-stat-label">
                {t("customers.rewardPoints", "Điểm thưởng", "Reward points")}
              </div>
              <div className="loyal-stat-value loyal-stat-info">
                {formatNumber(stats.totalPoints)}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="loyal-stat-card">
              <div className="loyal-stat-label">
                {t("common.revenue", "Doanh thu", "Revenue")}
              </div>
              <div className="loyal-stat-value loyal-stat-success">
                {formatMoney(stats.totalRevenue)}
              </div>
            </div>
          </div>
        </div>

        <div className="loyal-filter-card mb-4">
          <input
            className="loyal-input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t(
              "customers.searchPlaceholder",
              "Tìm theo mã khách, tên hoặc số điện thoại...",
              "Search by customer code, name or phone..."
            )}
          />
        </div>

        <div className="loyal-table-card">
          {loading ? (
            <div className="loyal-empty">
              {t("common.loading", "Đang tải...", "Loading...")}
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="loyal-empty">
              {t("common.noData", "Không có dữ liệu phù hợp.", "No matching data.")}
            </div>
          ) : (
            <table className="loyal-table">
              <thead>
                <tr>
                  <th>{t("customers.customerCode", "Mã KH", "Customer ID")}</th>
                  <th>{t("customers.name", "Tên", "Name")}</th>
                  <th>{t("customers.phone", "SĐT", "Phone")}</th>
                  <th>{t("customers.rank", "Hạng", "Tier")}</th>
                  <th>{t("customers.points", "Điểm", "Points")}</th>
                  <th>{t("orders.title", "Đơn hàng", "Orders")}</th>
                  <th>{t("common.revenue", "Doanh thu", "Revenue")}</th>
                  <th>{t("common.action", "Thao tác", "Actions")}</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((item) => (
                  <tr key={getCustomerId(item)}>
                    <td>{getCustomerCode(item)}</td>
                    <td>{translateDynamicText(getCustomerName(item))}</td>
                    <td>{getCustomerPhone(item)}</td>
                    <td>
                      <span className="loyal-tier">
                        {translateDynamicText(getCustomerTier(item))}
                      </span>
                    </td>
                    <td>{formatNumber(getCustomerPoints(item))}</td>
                    <td>{formatNumber(getCustomerOrders(item))}</td>
                    <td>{formatMoney(getCustomerRevenue(item))}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <button type="button" className="loyal-action-btn loyal-edit-btn">
                          {t("common.edit", "Sửa", "Edit")}
                        </button>

                        <button
                          type="button"
                          className="loyal-action-btn loyal-delete-btn"
                          onClick={() => handleDelete(item)}
                        >
                          {t("common.delete", "Xóa", "Delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoyalCustomers;