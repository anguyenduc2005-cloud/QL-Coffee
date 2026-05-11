import { useEffect, useMemo, useState } from "react";
import * as orderService from "../services/orderService";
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
    : `${number.toLocaleString("vi-VN")} đ`;
};

const translateDynamicText = (text) => {
  const value = String(text || "");
  if (!isEn()) return value;

  const map = {
    Bàn: "Table",
    Tầng: "Floor",
    "Hóa đơn": "Invoice",
    "Đơn hàng": "Order",
    Đơn: "Order",
    "Đã thanh toán": "Paid",
    "Chờ thanh toán": "Pending",
    "Hoàn tất": "Completed",
    "Đã hủy": "Cancelled",

    "Bánh tráng cuốn": "Rice paper roll",
    "Bánh tráng nướng": "Grilled rice paper",
    "Bánh tráng phô mai": "Cheese rice paper",
    "Bánh tráng trộn": "Mixed rice paper",
    "Bông lan trứng muối": "Salted egg sponge cake",
    "Brownie socola": "Chocolate brownie",
    "Croissant bơ": "Butter croissant",

    "Cà phê sữa đá": "Iced milk coffee",
    "Cà phê đen đá": "Iced black coffee",
    "Nước giải khát": "Soft drinks",
    "Ăn vặt": "Snacks",
    Trà: "Tea",
    "Trà sữa": "Milk tea",
    Sữa: "Milk",
    Bánh: "Cake",
    Khác: "Other",
  };

  let result = value;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });
  return result;
};

const getFunction = (names) => {
  for (const name of names) {
    if (typeof orderService?.[name] === "function") return orderService[name];
  }
  return null;
};

const getOrderId = (order) =>
  order?.orderId ?? order?.OrderId ?? order?.id ?? order?.Id;

const getTableName = (order) =>
  order?.tableName ??
  order?.TableName ??
  order?.table?.tableName ??
  order?.table?.name ??
  order?.Table?.TableName ??
  order?.Table?.Name ??
  `${t("tables.table", "Bàn", "Table")} ${
    order?.tableId ?? order?.TableId ?? ""
  }`;

const getOrderStatus = (order) => order?.status ?? order?.Status ?? "pending";

const getOrderTotal = (order) =>
  Number(
    order?.totalAmount ??
      order?.TotalAmount ??
      order?.total ??
      order?.Total ??
      0
  );

const getOrderCreatedAt = (order) =>
  order?.createdAt ??
  order?.CreatedAt ??
  order?.orderDate ??
  order?.OrderDate ??
  order?.date ??
  order?.Date ??
  "";

const getOrderItems = (order) =>
  order?.orderItems ?? order?.OrderItems ?? order?.items ?? order?.Items ?? [];

const getItemName = (item) =>
  item?.itemName ??
  item?.ItemName ??
  item?.menuItemName ??
  item?.MenuItemName ??
  item?.menuItem?.itemName ??
  item?.MenuItem?.ItemName ??
  "-";

const getItemQty = (item) => Number(item?.quantity ?? item?.Quantity ?? 0);

const getItemPrice = (item) =>
  Number(
    item?.unitPrice ??
      item?.UnitPrice ??
      item?.price ??
      item?.Price ??
      item?.menuItem?.unitPrice ??
      item?.MenuItem?.UnitPrice ??
      0
  );

const getItemLineTotal = (item) => {
  const lineTotal = item?.lineTotal ?? item?.LineTotal;
  if (lineTotal !== undefined && lineTotal !== null) return Number(lineTotal);
  return getItemQty(item) * getItemPrice(item);
};

const normalizeStatus = (status) => String(status || "").toLowerCase();

const getStatusLabel = (status) => {
  const s = normalizeStatus(status);

  if (s === "paid" || s === "completed" || s === "done") {
    return t("bills.paid", "Đã thanh toán", "Paid");
  }

  if (s === "pending" || s === "open" || s === "processing") {
    return t("bills.pending", "Chờ thanh toán", "Pending");
  }

  if (s === "cancelled" || s === "canceled") {
    return t("common.cancel", "Đã hủy", "Cancelled");
  }

  return translateDynamicText(status || "-");
};

const getStatusClass = (status) => {
  const s = normalizeStatus(status);

  if (s === "paid" || s === "completed" || s === "done") {
    return "orders-badge orders-badge-success";
  }

  if (s === "pending" || s === "open" || s === "processing") {
    return "orders-badge orders-badge-warning";
  }

  if (s === "cancelled" || s === "canceled") {
    return "orders-badge orders-badge-danger";
  }

  return "orders-badge orders-badge-muted";
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  return d.toLocaleString(isEn() ? "en-US" : "vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const formatDateOnly = (value) => {
  if (!value) return t("orders.unknownDate", "Không rõ ngày", "Unknown date");

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  return d.toLocaleDateString(isEn() ? "en-US" : "vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getDateKey = (value) => {
  if (!value) return "unknown";

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "unknown";

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const Orders = () => {
  const [, forceUpdate] = useState(0);

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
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

  const getOrdersFn = getFunction([
    "getOrders",
    "getAllOrders",
    "getOrderList",
    "fetchOrders",
  ]);

  const getOrderByIdFn = getFunction([
    "getOrderById",
    "getOrderDetail",
    "getOrder",
  ]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      if (!getOrdersFn) {
        setOrders([]);
        setError("Missing getOrders function in orderService.js");
        return;
      }

      const data = await getOrdersFn();
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setOrders(normalized);
    } catch (err) {
      console.error("Load orders failed:", err);
      setOrders([]);
      setError(
        err?.response?.data?.message ||
          t("orders.loadError", "Không thể tải đơn hàng.", "Unable to load orders.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return orders.filter((order) => {
      const id = String(getOrderId(order) || "").toLowerCase();
      const tableName = String(getTableName(order) || "").toLowerCase();
      const translatedTableName = translateDynamicText(tableName).toLowerCase();
      const status = normalizeStatus(getOrderStatus(order));
      const createdAt = getOrderCreatedAt(order);
      const orderDateKey = getDateKey(createdAt);

      const matchText =
        !text ||
        id.includes(text) ||
        tableName.includes(text) ||
        translatedTableName.includes(text);

      const matchStatus = !statusFilter || status === statusFilter;
      const matchDate = !dateFilter || orderDateKey === dateFilter;

      return matchText && matchStatus && matchDate;
    });
  }, [orders, keyword, statusFilter, dateFilter, i18n.language]);

  const groupedOrders = useMemo(() => {
    const map = new Map();

    filteredOrders.forEach((order) => {
      const createdAt = getOrderCreatedAt(order);
      const key = getDateKey(createdAt);

      if (!map.has(key)) {
        map.set(key, {
          key,
          label: formatDateOnly(createdAt),
          orders: [],
          totalAmount: 0,
        });
      }

      const group = map.get(key);
      group.orders.push(order);
      group.totalAmount += getOrderTotal(order);
    });

    return Array.from(map.values())
      .sort((a, b) => {
        if (a.key === "unknown") return 1;
        if (b.key === "unknown") return -1;
        return new Date(b.key) - new Date(a.key);
      })
      .map((group) => ({
        ...group,
        orders: group.orders.sort(
          (a, b) =>
            new Date(getOrderCreatedAt(b)).getTime() -
            new Date(getOrderCreatedAt(a)).getTime()
        ),
      }));
  }, [filteredOrders, i18n.language]);

  const stats = useMemo(() => {
    const total = orders.length;
    const paid = orders.filter((x) => {
      const s = normalizeStatus(getOrderStatus(x));
      return s === "paid" || s === "completed" || s === "done";
    }).length;

    const pending = orders.filter((x) => {
      const s = normalizeStatus(getOrderStatus(x));
      return s === "pending" || s === "open" || s === "processing";
    }).length;

    const revenue = orders.reduce((sum, item) => sum + getOrderTotal(item), 0);

    return { total, paid, pending, revenue };
  }, [orders]);

  const handleSelectOrder = async (order) => {
    const id = getOrderId(order);

    if (!id || !getOrderByIdFn) {
      setSelectedOrder(order);
      return;
    }

    try {
      const detail = await getOrderByIdFn(id);
      setSelectedOrder(detail || order);
    } catch {
      setSelectedOrder(order);
    }
  };

  const selectedItems = getOrderItems(selectedOrder);

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .orders-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .orders-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .orders-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .orders-refresh-btn {
            border: 1px solid var(--primary-color);
            color: var(--primary-color);
            background: transparent;
            border-radius: 14px;
            padding: 0.68rem 1.05rem;
            font-weight: 800;
          }

          .orders-refresh-btn:hover {
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
          }

          .orders-stat-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            min-height: 100px;
          }

          .orders-stat-label {
            color: var(--text-secondary);
            font-size: 0.9rem;
            font-weight: 650;
            margin-bottom: 0.35rem;
          }

          .orders-stat-value {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            line-height: 1.1;
          }

          .orders-stat-success {
            color: #16a34a;
          }

          .orders-stat-warning {
            color: #f59e0b;
          }

          .orders-panel {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            height: 100%;
          }

          .orders-panel-title {
            color: var(--text-strong);
            font-size: 1.25rem;
            font-weight: 850;
            margin-bottom: 0.85rem;
          }

          .orders-input {
            width: 100%;
            min-height: 44px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.55rem 0.78rem;
            outline: none;
          }

          .orders-input::placeholder {
            color: var(--text-muted);
            opacity: 1;
          }

          .orders-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .orders-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .orders-clear-date-btn {
            min-height: 44px;
            border-radius: 14px;
            border: 1px solid var(--border-soft);
            background: var(--bg-card);
            color: var(--text-main);
            font-weight: 800;
            padding: 0.55rem 0.78rem;
            width: 100%;
          }

          .orders-clear-date-btn:hover {
            border-color: var(--primary-color);
            color: var(--primary-color);
          }

          .orders-scroll {
            max-height: 650px;
            overflow-y: auto;
            overflow-x: hidden;
            padding-right: 8px;
          }

          .orders-scroll::-webkit-scrollbar {
            width: 8px;
          }

          .orders-scroll::-webkit-scrollbar-track {
            background: color-mix(in srgb, var(--bg-main) 88%, transparent);
            border-radius: 999px;
          }

          .orders-scroll::-webkit-scrollbar-thumb {
            background: color-mix(in srgb, var(--primary-color) 70%, #64748b);
            border-radius: 999px;
          }

          .orders-date-group {
            margin-bottom: 1rem;
          }

          .orders-date-header {
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-card));
            border: 1px solid var(--border-soft);
            border-radius: 16px;
            padding: 0.8rem 1rem;
            margin-bottom: 0.75rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 0.75rem;
            flex-wrap: wrap;
          }

          .orders-date-title {
            color: var(--text-strong);
            font-size: 1rem;
            font-weight: 850;
          }

          .orders-date-summary {
            color: var(--text-secondary);
            font-size: 0.9rem;
            font-weight: 700;
          }

          .orders-item-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 1rem;
            box-shadow: var(--shadow-main);
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .orders-item-card:hover {
            transform: translateY(-1px);
            border-color: var(--primary-color);
            box-shadow: 0 16px 32px color-mix(in srgb, var(--primary-color) 14%, transparent);
          }

          .orders-item-active {
            border-color: var(--primary-color);
            background: color-mix(in srgb, var(--primary-color) 9%, var(--bg-card));
            box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-color) 16%, transparent);
          }

          .orders-item-title {
            color: var(--text-strong);
            font-size: 1.15rem;
            font-weight: 850;
            margin-bottom: 0.25rem;
          }

          .orders-meta {
            color: var(--text-secondary);
            font-size: 0.9rem;
            margin-top: 0.25rem;
          }

          .orders-total {
            color: #16a34a;
            font-size: 1.15rem;
            font-weight: 850;
            white-space: nowrap;
          }

          .orders-badge {
            border-radius: 999px;
            padding: 0.35rem 0.7rem;
            font-size: 0.8rem;
            font-weight: 850;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }

          .orders-badge-success {
            color: #16a34a;
            background: color-mix(in srgb, #22c55e 14%, transparent);
            border: 1px solid color-mix(in srgb, #22c55e 35%, transparent);
          }

          .orders-badge-warning {
            color: #f59e0b;
            background: color-mix(in srgb, #f59e0b 14%, transparent);
            border: 1px solid color-mix(in srgb, #f59e0b 35%, transparent);
          }

          .orders-badge-danger {
            color: #ef4444;
            background: color-mix(in srgb, #ef4444 14%, transparent);
            border: 1px solid color-mix(in srgb, #ef4444 35%, transparent);
          }

          .orders-badge-muted {
            color: var(--text-secondary);
            background: color-mix(in srgb, var(--bg-input) 85%, transparent);
            border: 1px solid var(--border-soft);
          }

          .orders-detail-box {
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 18px;
            padding: 1rem;
            margin-bottom: 1rem;
          }

          .orders-detail-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            padding: 0.45rem 0;
            border-bottom: 1px solid color-mix(in srgb, var(--border-soft) 70%, transparent);
          }

          .orders-detail-row:last-child {
            border-bottom: 0;
          }

          .orders-detail-label {
            color: var(--text-secondary);
            font-weight: 650;
          }

          .orders-detail-value {
            color: var(--text-strong);
            font-weight: 800;
            text-align: right;
          }

          .orders-food-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 16px;
            padding: 0.85rem;
          }

          .orders-food-title {
            color: var(--text-strong);
            font-weight: 800;
          }

          .orders-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }

          .orders-alert {
            border-radius: 16px;
            padding: 0.85rem 1rem;
            font-weight: 700;
          }

          @media (max-width: 1199.98px) {
            .orders-scroll {
              max-height: none;
              overflow: visible;
              padding-right: 0;
            }
          }
        `}
      </style>

      <div className="orders-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="orders-title">
              {t("orders.title", "Đơn hàng", "Orders")}
            </h2>
            <p className="orders-subtitle">
              {t(
                "orders.subtitle",
                "Danh sách đơn hàng được phân theo ngày để dễ tìm kiếm.",
                "Orders are grouped by date for easier searching."
              )}
            </p>
          </div>

          <button
            type="button"
            className="orders-refresh-btn"
            onClick={loadOrders}
            disabled={loading}
          >
            {loading
              ? t("common.loading", "Đang tải...", "Loading...")
              : t("common.refresh", "Làm mới", "Refresh")}
          </button>
        </div>

        {error && <div className="alert alert-danger orders-alert">{error}</div>}

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <div className="orders-stat-card">
              <div className="orders-stat-label">
                {t("orders.totalOrders", "Tổng đơn hàng", "Total orders")}
              </div>
              <div className="orders-stat-value">{stats.total}</div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="orders-stat-card">
              <div className="orders-stat-label">
                {t("bills.paid", "Đã thanh toán", "Paid")}
              </div>
              <div className="orders-stat-value orders-stat-success">
                {stats.paid}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="orders-stat-card">
              <div className="orders-stat-label">
                {t("bills.pending", "Chờ thanh toán", "Pending")}
              </div>
              <div className="orders-stat-value orders-stat-warning">
                {stats.pending}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="orders-stat-card">
              <div className="orders-stat-label">
                {t("common.revenue", "Doanh thu", "Revenue")}
              </div>
              <div className="orders-stat-value orders-stat-success">
                {formatMoney(stats.revenue)}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-12 col-xl-7">
            <div className="orders-panel">
              <div className="row g-3 mb-3">
                <div className="col-12 col-lg-5">
                  <input
                    className="orders-input"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={t(
                      "orders.searchPlaceholder",
                      "Tìm theo mã đơn hoặc bàn...",
                      "Search by order or table..."
                    )}
                  />
                </div>

                <div className="col-12 col-lg-3">
                  <input
                    type="date"
                    className="orders-input"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />
                </div>

                <div className="col-12 col-lg-3">
                  <select
                    className="orders-input"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">{t("common.all", "Tất cả", "All")}</option>
                    <option value="pending">
                      {t("bills.pending", "Chờ thanh toán", "Pending")}
                    </option>
                    <option value="open">
                      {t("bills.pending", "Chờ thanh toán", "Pending")}
                    </option>
                    <option value="paid">
                      {t("bills.paid", "Đã thanh toán", "Paid")}
                    </option>
                    <option value="completed">
                      {t("bills.completed", "Hoàn tất", "Completed")}
                    </option>
                    <option value="cancelled">
                      {t("common.cancel", "Đã hủy", "Cancelled")}
                    </option>
                  </select>
                </div>

                <div className="col-12 col-lg-1">
                  <button
                    type="button"
                    className="orders-clear-date-btn"
                    onClick={() => setDateFilter("")}
                    title={t("orders.clearDate", "Xóa lọc ngày", "Clear date")}
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="orders-scroll">
                {loading ? (
                  <div className="orders-empty">
                    {t("common.loading", "Đang tải...", "Loading...")}
                  </div>
                ) : groupedOrders.length === 0 ? (
                  <div className="orders-empty">
                    {t(
                      "common.noData",
                      "Không có dữ liệu phù hợp.",
                      "No matching data."
                    )}
                  </div>
                ) : (
                  <div>
                    {groupedOrders.map((group) => (
                      <div className="orders-date-group" key={group.key}>
                        <div className="orders-date-header">
                          <div className="orders-date-title">📅 {group.label}</div>
                          <div className="orders-date-summary">
                            {group.orders.length}{" "}
                            {t("orders.title", "đơn hàng", "orders")} ·{" "}
                            {formatMoney(group.totalAmount)}
                          </div>
                        </div>

                        <div className="d-grid gap-3">
                          {group.orders.map((order) => {
                            const id = getOrderId(order);
                            const status = getOrderStatus(order);
                            const isSelected =
                              String(getOrderId(selectedOrder)) === String(id);

                            return (
                              <div
                                key={id}
                                className={`orders-item-card ${
                                  isSelected ? "orders-item-active" : ""
                                }`}
                                onClick={() => handleSelectOrder(order)}
                              >
                                <div className="d-flex justify-content-between align-items-start gap-3">
                                  <div>
                                    <div className="orders-item-title">
                                      {t("orders.order", "Đơn", "Order")} #{id}
                                    </div>

                                    <div className="orders-meta">
                                      {t("tables.table", "Bàn", "Table")}:{" "}
                                      {translateDynamicText(getTableName(order))}
                                    </div>

                                    <div className="orders-meta">
                                      {t(
                                        "orders.createdAt",
                                        "Thời gian tạo",
                                        "Created at"
                                      )}
                                      : {formatDateTime(getOrderCreatedAt(order))}
                                    </div>
                                  </div>

                                  <div className="text-end">
                                    <span className={getStatusClass(status)}>
                                      {getStatusLabel(status)}
                                    </span>

                                    <div className="orders-total mt-3">
                                      {formatMoney(getOrderTotal(order))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-5">
            <div className="orders-panel">
              <h4 className="orders-panel-title">
                {selectedOrder
                  ? `${t("orders.order", "Đơn", "Order")} #${getOrderId(
                      selectedOrder
                    )}`
                  : t("orders.detail", "Chi tiết đơn hàng", "Order detail")}
              </h4>

              {!selectedOrder ? (
                <div className="orders-empty">
                  {t(
                    "orders.selectOrderToView",
                    "Chọn một đơn hàng để xem chi tiết.",
                    "Select an order to view details."
                  )}
                </div>
              ) : (
                <>
                  <div className="orders-detail-box">
                    <div className="orders-detail-row">
                      <span className="orders-detail-label">
                        {t("tables.table", "Bàn", "Table")}
                      </span>
                      <span className="orders-detail-value">
                        {translateDynamicText(getTableName(selectedOrder))}
                      </span>
                    </div>

                    <div className="orders-detail-row">
                      <span className="orders-detail-label">
                        {t("common.status", "Trạng thái", "Status")}
                      </span>
                      <span className={getStatusClass(getOrderStatus(selectedOrder))}>
                        {getStatusLabel(getOrderStatus(selectedOrder))}
                      </span>
                    </div>

                    <div className="orders-detail-row">
                      <span className="orders-detail-label">
                        {t("common.totalAmount", "Tổng tiền", "Total amount")}
                      </span>
                      <span className="orders-detail-value text-success">
                        {formatMoney(getOrderTotal(selectedOrder))}
                      </span>
                    </div>

                    <div className="orders-detail-row">
                      <span className="orders-detail-label">
                        {t("common.time", "Thời gian", "Time")}
                      </span>
                      <span className="orders-detail-value">
                        {formatDateTime(getOrderCreatedAt(selectedOrder))}
                      </span>
                    </div>
                  </div>

                  <h5 className="orders-panel-title">
                    {t("tables.currentOrderItems", "Món trong đơn", "Order items")}
                  </h5>

                  {selectedItems.length === 0 ? (
                    <div className="orders-empty">
                      {t(
                        "orders.noItems",
                        "Không có món trong đơn hàng này.",
                        "No items in this order."
                      )}
                    </div>
                  ) : (
                    <div className="d-grid gap-2 orders-scroll">
                      {selectedItems.map((item, index) => (
                        <div className="orders-food-card" key={index}>
                          <div className="d-flex justify-content-between align-items-start gap-3">
                            <div>
                              <div className="orders-food-title">
                                {translateDynamicText(getItemName(item))}
                              </div>

                              <div className="orders-meta">
                                {t(
                                  "dashboard.quantitySold",
                                  "Số lượng",
                                  "Quantity"
                                )}
                                : {getItemQty(item)}
                              </div>

                              <div className="orders-meta">
                                {t("menu.price", "Đơn giá", "Unit price")}:{" "}
                                {formatMoney(getItemPrice(item))}
                              </div>
                            </div>

                            <div className="orders-total">
                              {formatMoney(getItemLineTotal(item))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;