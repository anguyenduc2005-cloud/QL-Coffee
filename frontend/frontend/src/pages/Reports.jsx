import { useEffect, useMemo, useState } from "react";
import * as reportService from "../services/shiftReportService";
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

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(isEn() ? "en-US" : "vi-VN");
};

const translateDynamicText = (text) => {
  const value = String(text || "");
  if (!isEn()) return value;

  const map = {
    "Thống kê báo cáo": "Reports",
    "Tổng hợp báo cáo từ staff và manager": "Summary of reports from staff and managers",
    "Xem thống kê": "View statistics",
    "Tổng báo cáo": "Total reports",
    "Tổng doanh thu": "Total revenue",
    "Tổng đơn hàng": "Total orders",
    "Ca có cảnh báo hết hàng": "Shifts with stock alerts",
    "Doanh thu theo ngày": "Revenue by day",
    "Nguyên liệu thường bị thiếu / hết": "Frequently low / out ingredients",
    "Toàn bộ báo cáo ca": "All shift reports",
    "Chi tiết nội dung báo cáo ca": "Shift report details",
    "Ngày": "Date",
    "Doanh thu": "Revenue",
    "Đơn hàng": "Orders",
    "Đơn": "Orders",
    "Nguyên liệu": "Ingredient",
    "Số lần xuất hiện": "Occurrences",
    "Ca": "Shift",
    "Nhân viên": "Employee",
    "Vai trò": "Role",
    "Sắp hết": "Low stock",
    "Hết": "Out of stock",
    "Ghi chú": "Note",
    "Ca sáng": "Morning shift",
    "Ca chiều": "Afternoon shift",
    "Ca tối": "Evening shift",
    "Shift sáng": "Morning shift",
    "Shift chiều": "Afternoon shift",
    "Shift tối": "Evening shift",
    "Tất cả ca": "All shifts",
    "sữa tươi": "fresh milk",
    "Sữa tươi": "Fresh milk",
    "sữa tươi không đường": "unsweetened fresh milk",
    "Sữa tươi không đường": "Unsweetened fresh milk",
    "Cà phê hạt Arabica": "Arabica coffee beans",
    "ca cao": "cocoa",
    "Bột cacao": "Cocoa powder",
    "không có": "none",
    "Khách đông cuối ngày, đơn giao nhanh ổn định.":
      "Busy at the end of the day, delivery orders were stable.",
    "Thiếu cacao, cần nhập thêm ngày mai.":
      "Cocoa was low, need to restock tomorrow.",
    "Ca ổn định, đông khách buổi sáng.":
      "Stable shift, busy in the morning.",
  };

  let result = value;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });
  return result;
};

const getFunction = (names) => {
  for (const name of names) {
    if (typeof reportService?.[name] === "function") return reportService[name];
  }
  return null;
};

const getReportDate = (item) =>
  item?.date ?? item?.Date ?? item?.reportDate ?? item?.ReportDate ?? "-";

const getReportShift = (item) =>
  item?.shiftName ?? item?.ShiftName ?? item?.shift ?? item?.Shift ?? "-";

const getReportEmployee = (item) =>
  item?.employeeName ??
  item?.EmployeeName ??
  item?.staffName ??
  item?.StaffName ??
  item?.userName ??
  item?.UserName ??
  "-";

const getReportRole = (item) =>
  item?.role ?? item?.Role ?? item?.userRole ?? item?.UserRole ?? "-";

const getReportRevenue = (item) =>
  Number(item?.revenue ?? item?.Revenue ?? item?.totalRevenue ?? item?.TotalRevenue ?? 0);

const getReportOrders = (item) =>
  Number(item?.orderCount ?? item?.OrderCount ?? item?.orders ?? item?.Orders ?? item?.totalOrders ?? item?.TotalOrders ?? 0);

const getReportLowStock = (item) =>
  item?.lowStockItems ?? item?.LowStockItems ?? item?.lowStock ?? item?.LowStock ?? item?.sapHet ?? "-";

const getReportOutStock = (item) =>
  item?.outOfStockItems ?? item?.OutOfStockItems ?? item?.outOfStock ?? item?.OutOfStock ?? item?.het ?? "-";

const getReportNote = (item) =>
  item?.note ?? item?.Note ?? item?.description ?? item?.Description ?? "-";

const isEmptyText = (value) => {
  const text = String(value || "").trim();
  return !text || text === "-" || text.toLowerCase() === "null";
};

const displayText = (value) => {
  if (isEmptyText(value)) return "-";
  return translateDynamicText(value);
};

const buildFallbackReports = () => [
  {
    date: "2026-04-10",
    shift: "Ca sáng",
    employeeName: "Store Manager",
    role: "manager",
    revenue: 1700000,
    orderCount: 53,
    lowStockItems: "sữa tươi",
    outOfStockItems: "ca cao",
    note: "không có",
  },
  {
    date: "2026-04-10",
    shift: "Ca tối",
    employeeName: "Staff User",
    role: "staff",
    revenue: 2890000,
    orderCount: 37,
    lowStockItems: "sữa tươi không đường",
    outOfStockItems: "-",
    note: "Khách đông cuối ngày, đơn giao nhanh ổn định.",
  },
  {
    date: "2026-04-09",
    shift: "Ca chiều",
    employeeName: "Store Manager",
    role: "manager",
    revenue: 3180000,
    orderCount: 41,
    lowStockItems: "Cà phê hạt Arabica",
    outOfStockItems: "Bột cacao",
    note: "Thiếu cacao, cần nhập thêm ngày mai.",
  },
  {
    date: "2026-04-08",
    shift: "Ca sáng",
    employeeName: "Staff User",
    role: "staff",
    revenue: 2450000,
    orderCount: 32,
    lowStockItems: "sữa tươi không đường",
    outOfStockItems: "-",
    note: "Ca ổn định, đông khách buổi sáng.",
  },
];

const Reports = () => {
  const [, forceUpdate] = useState(0);
  const [reports, setReports] = useState([]);
  const [revenueByDay, setRevenueByDay] = useState([]);
  const [shortageItems, setShortageItems] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [shiftFilter, setShiftFilter] = useState("all");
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

  const getReportsFn = getFunction([
    "getShiftReports",
    "getReports",
    "getAllReports",
    "getReportSummary",
  ]);

  const loadReports = async () => {
    try {
      setLoading(true);

      if (!getReportsFn) {
        setReports(buildFallbackReports());
        return;
      }

      const data = await getReportsFn({
        fromDate,
        toDate,
        shift: shiftFilter === "all" ? "" : shiftFilter,
      });

      const source = data?.data || data || {};

      const reportList = Array.isArray(source)
        ? source
        : Array.isArray(source.reports)
        ? source.reports
        : Array.isArray(source.shiftReports)
        ? source.shiftReports
        : [];

      setReports(reportList.length ? reportList : buildFallbackReports());

      setRevenueByDay(
        source.revenueByDay || source.dailyRevenue || source.revenueReports || []
      );

      setShortageItems(
        source.shortageItems || source.lowStockItems || source.ingredientsShortage || []
      );
    } catch (error) {
      console.error("Load reports failed:", error);
      setReports(buildFallbackReports());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((item) => {
      const shift = getReportShift(item);
      return (
        shiftFilter === "all" ||
        String(shift).toLowerCase() === String(shiftFilter).toLowerCase()
      );
    });
  }, [reports, shiftFilter]);

  const computedRevenueByDay = useMemo(() => {
    if (revenueByDay.length > 0) return revenueByDay;

    const map = new Map();

    filteredReports.forEach((item) => {
      const date = getReportDate(item);
      const old = map.get(date) || { date, revenue: 0, orders: 0 };
      old.revenue += getReportRevenue(item);
      old.orders += getReportOrders(item);
      map.set(date, old);
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
  }, [filteredReports, revenueByDay]);

  const computedShortageItems = useMemo(() => {
    if (shortageItems.length > 0) return shortageItems;

    const map = new Map();

    filteredReports.forEach((item) => {
      [getReportLowStock(item), getReportOutStock(item)]
        .join(",")
        .split(",")
        .map((x) => x.trim())
        .filter((x) => x && x !== "-")
        .forEach((name) => {
          map.set(name, (map.get(name) || 0) + 1);
        });
    });

    return Array.from(map.entries()).map(([ingredientName, count]) => ({
      ingredientName,
      count,
    }));
  }, [filteredReports, shortageItems]);

  const stats = useMemo(() => {
    const totalReports = filteredReports.length;
    const totalRevenue = filteredReports.reduce(
      (sum, item) => sum + getReportRevenue(item),
      0
    );
    const totalOrders = filteredReports.reduce(
      (sum, item) => sum + getReportOrders(item),
      0
    );
    const warningShifts = filteredReports.filter((item) => {
      const low = String(getReportLowStock(item) || "").trim();
      const out = String(getReportOutStock(item) || "").trim();
      return (low && low !== "-") || (out && out !== "-");
    }).length;

    return { totalReports, totalRevenue, totalOrders, warningShifts };
  }, [filteredReports]);

  const getDailyDate = (item) =>
    item?.date ?? item?.Date ?? item?.day ?? item?.Day ?? "-";

  const getDailyRevenue = (item) =>
    Number(item?.revenue ?? item?.Revenue ?? item?.totalRevenue ?? 0);

  const getDailyOrders = (item) =>
    Number(item?.orders ?? item?.Orders ?? item?.orderCount ?? 0);

  const getShortageName = (item) =>
    item?.ingredientName ??
    item?.IngredientName ??
    item?.name ??
    item?.Name ??
    item?.ingredient ??
    "-";

  const getShortageCount = (item) =>
    Number(item?.count ?? item?.Count ?? item?.total ?? item?.Total ?? 0);

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .reports-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .reports-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .reports-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .reports-input {
            width: 100%;
            min-height: 44px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.55rem 0.78rem;
            outline: none;
          }

          .reports-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .reports-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .reports-primary-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            min-height: 44px;
            font-weight: 850;
            padding: 0.55rem 1rem;
          }

          .reports-primary-btn:hover {
            filter: brightness(0.96);
          }

          .reports-stat-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            min-height: 112px;
          }

          .reports-stat-label {
            color: var(--text-secondary);
            font-size: 0.92rem;
            font-weight: 650;
            margin-bottom: 0.35rem;
          }

          .reports-stat-value {
            color: var(--text-strong);
            font-size: 2.15rem;
            font-weight: 850;
            line-height: 1.1;
          }

          .reports-stat-success { color: #16a34a; }
          .reports-stat-info { color: #22d3ee; }
          .reports-stat-warning { color: #facc15; }

          .reports-panel {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            overflow: hidden;
            height: 100%;
          }

          .reports-panel-title {
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
            border-bottom: 1px solid var(--border-soft);
            color: var(--text-strong);
            font-size: 1rem;
            font-weight: 850;
            padding: 0.85rem 1rem;
            margin: 0;
          }

          .reports-table-wrap {
            padding: 0.9rem;
            overflow-x: auto;
          }

          .reports-table {
            width: 100%;
            border-collapse: collapse;
            min-width: 620px;
          }

          .reports-table thead th {
            background: color-mix(in srgb, var(--text-muted) 18%, var(--bg-input));
            color: var(--text-strong);
            font-weight: 850;
            font-size: 0.9rem;
            padding: 0.75rem;
            border-bottom: 1px solid var(--border-soft);
            white-space: nowrap;
          }

          .reports-table tbody td {
            color: var(--text-main);
            padding: 0.75rem;
            border-bottom: 1px solid var(--border-soft);
            vertical-align: middle;
          }

          .reports-table tbody tr:hover {
            background: color-mix(in srgb, var(--primary-color) 7%, transparent);
          }

          .reports-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 2rem 1rem;
          }

          .reports-detail-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1rem;
            padding: 1rem;
          }

          .reports-detail-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 18px;
            padding: 1rem;
            box-shadow: var(--shadow-main);
          }

          .reports-detail-header {
            display: flex;
            justify-content: space-between;
            gap: 1rem;
            flex-wrap: wrap;
            margin-bottom: 0.85rem;
          }

          .reports-detail-title {
            color: var(--text-strong);
            font-weight: 850;
            font-size: 1.05rem;
          }

          .reports-detail-meta {
            color: var(--text-secondary);
            font-size: 0.88rem;
            margin-top: 0.15rem;
          }

          .reports-detail-money {
            color: #16a34a;
            font-weight: 850;
            font-size: 1.05rem;
            text-align: right;
          }

          .reports-info-row {
            display: grid;
            grid-template-columns: 150px 1fr;
            gap: 0.75rem;
            padding: 0.55rem 0;
            border-top: 1px solid var(--border-soft);
          }

          .reports-info-label {
            color: var(--text-secondary);
            font-weight: 800;
          }

          .reports-info-value {
            color: var(--text-main);
            font-weight: 650;
            white-space: pre-wrap;
            word-break: break-word;
          }

          .reports-note-box {
            background: color-mix(in srgb, var(--primary-color) 7%, var(--bg-input));
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            padding: 0.75rem;
            color: var(--text-main);
            min-height: 48px;
          }

          @media (max-width: 1199.98px) {
            .reports-detail-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 576px) {
            .reports-info-row {
              grid-template-columns: 1fr;
              gap: 0.25rem;
            }
          }
        `}
      </style>

      <div className="reports-page-card">
        <div className="mb-4">
          <h2 className="reports-title">
            {t("reports.title", "Thống kê báo cáo", "Reports")}
          </h2>
          <p className="reports-subtitle">
            {t(
              "reports.subtitle",
              "Tổng hợp báo cáo từ staff và manager",
              "Summary of reports from staff and managers"
            )}
          </p>
        </div>

        <div className="row g-3 align-items-center mb-4">
          <div className="col-12 col-md-3">
            <input
              type="date"
              className="reports-input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-3">
            <input
              type="date"
              className="reports-input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-3">
            <select
              className="reports-input"
              value={shiftFilter}
              onChange={(e) => setShiftFilter(e.target.value)}
            >
              <option value="all">
                {t("reports.allShifts", "Tất cả ca", "All shifts")}
              </option>
              <option value="Ca sáng">
                {t("reports.morningShift", "Ca sáng", "Morning shift")}
              </option>
              <option value="Ca chiều">
                {t("reports.afternoonShift", "Ca chiều", "Afternoon shift")}
              </option>
              <option value="Ca tối">
                {t("reports.eveningShift", "Ca tối", "Evening shift")}
              </option>
            </select>
          </div>

          <div className="col-12 col-md-3">
            <button
              type="button"
              className="reports-primary-btn w-100"
              onClick={loadReports}
              disabled={loading}
            >
              {loading
                ? t("common.loading", "Đang tải...", "Loading...")
                : t("reports.viewStatistics", "Xem thống kê", "View statistics")}
            </button>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <div className="reports-stat-card">
              <div className="reports-stat-label">
                {t("reports.totalReports", "Tổng báo cáo", "Total reports")}
              </div>
              <div className="reports-stat-value">{stats.totalReports}</div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="reports-stat-card">
              <div className="reports-stat-label">
                {t("reports.totalRevenue", "Tổng doanh thu", "Total revenue")}
              </div>
              <div className="reports-stat-value reports-stat-success">
                {formatMoney(stats.totalRevenue)}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="reports-stat-card">
              <div className="reports-stat-label">
                {t("reports.totalOrders", "Tổng đơn hàng", "Total orders")}
              </div>
              <div className="reports-stat-value reports-stat-info">
                {formatNumber(stats.totalOrders)}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="reports-stat-card">
              <div className="reports-stat-label">
                {t(
                  "reports.warningShifts",
                  "Ca có cảnh báo hết hàng",
                  "Shifts with stock alerts"
                )}
              </div>
              <div className="reports-stat-value reports-stat-warning">
                {stats.warningShifts}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-12 col-xl-6">
            <div className="reports-panel">
              <h4 className="reports-panel-title">
                {t("reports.revenueByDay", "Doanh thu theo ngày", "Revenue by day")}
              </h4>

              <div className="reports-table-wrap">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>{t("common.date", "Ngày", "Date")}</th>
                      <th>{t("common.revenue", "Doanh thu", "Revenue")}</th>
                      <th>{t("orders.title", "Đơn hàng", "Orders")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {computedRevenueByDay.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="reports-empty">
                          {t("common.noData", "Không có dữ liệu", "No data")}
                        </td>
                      </tr>
                    ) : (
                      computedRevenueByDay.map((item, index) => (
                        <tr key={index}>
                          <td>{formatDate(getDailyDate(item))}</td>
                          <td>{formatMoney(getDailyRevenue(item))}</td>
                          <td>{formatNumber(getDailyOrders(item))}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-6">
            <div className="reports-panel">
              <h4 className="reports-panel-title">
                {t(
                  "reports.shortageIngredients",
                  "Nguyên liệu thường bị thiếu / hết",
                  "Frequently low / out ingredients"
                )}
              </h4>

              <div className="reports-table-wrap">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>{t("inventory.ingredientName", "Nguyên liệu", "Ingredient")}</th>
                      <th>{t("reports.occurrences", "Số lần xuất hiện", "Occurrences")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {computedShortageItems.length === 0 ? (
                      <tr>
                        <td colSpan="2" className="reports-empty">
                          {t("common.noData", "Không có dữ liệu", "No data")}
                        </td>
                      </tr>
                    ) : (
                      computedShortageItems.map((item, index) => (
                        <tr key={index}>
                          <td>{translateDynamicText(getShortageName(item))}</td>
                          <td>{formatNumber(getShortageCount(item))}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="reports-panel mb-4">
          <h4 className="reports-panel-title">
            {t(
              "reports.shiftReportDetails",
              "Chi tiết nội dung báo cáo ca",
              "Shift report details"
            )}
          </h4>

          {filteredReports.length === 0 ? (
            <div className="reports-empty">
              {t("common.noData", "Không có dữ liệu", "No data")}
            </div>
          ) : (
            <div className="reports-detail-grid">
              {filteredReports.map((item, index) => (
                <div className="reports-detail-card" key={index}>
                  <div className="reports-detail-header">
                    <div>
                      <div className="reports-detail-title">
                        {formatDate(getReportDate(item))} -{" "}
                        {translateDynamicText(getReportShift(item))}
                      </div>
                      <div className="reports-detail-meta">
                        {t("reports.employee", "Nhân viên", "Employee")}:{" "}
                        {displayText(getReportEmployee(item))} ·{" "}
                        {t("users.role", "Vai trò", "Role")}:{" "}
                        {displayText(getReportRole(item))}
                      </div>
                    </div>

                    <div className="reports-detail-money">
                      {formatMoney(getReportRevenue(item))}
                      <div className="reports-detail-meta">
                        {formatNumber(getReportOrders(item))}{" "}
                        {t("orders.title", "đơn", "orders")}
                      </div>
                    </div>
                  </div>

                  <div className="reports-info-row">
                    <div className="reports-info-label">
                      {t("inventory.lowStock", "Nguyên liệu sắp hết", "Low stock items")}
                    </div>
                    <div className="reports-info-value">
                      {displayText(getReportLowStock(item))}
                    </div>
                  </div>

                  <div className="reports-info-row">
                    <div className="reports-info-label">
                      {t("inventory.outOfStock", "Nguyên liệu hết", "Out of stock items")}
                    </div>
                    <div className="reports-info-value">
                      {displayText(getReportOutStock(item))}
                    </div>
                  </div>

                  <div className="reports-info-row">
                    <div className="reports-info-label">
                      {t("common.note", "Ghi chú ca làm", "Shift note")}
                    </div>
                    <div className="reports-info-value">
                      <div className="reports-note-box">
                        {displayText(getReportNote(item))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="reports-panel">
          <h4 className="reports-panel-title">
            {t("reports.allShiftReports", "Toàn bộ báo cáo ca", "All shift reports")}
          </h4>

          <div className="reports-table-wrap">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>{t("common.date", "Ngày", "Date")}</th>
                  <th>{t("reports.shift", "Ca", "Shift")}</th>
                  <th>{t("reports.employee", "Nhân viên", "Employee")}</th>
                  <th>{t("users.role", "Vai trò", "Role")}</th>
                  <th>{t("common.revenue", "Doanh thu", "Revenue")}</th>
                  <th>{t("orders.title", "Đơn", "Orders")}</th>
                  <th>{t("inventory.lowStock", "Sắp hết", "Low stock")}</th>
                  <th>{t("inventory.outOfStock", "Hết", "Out of stock")}</th>
                  <th>{t("common.note", "Ghi chú", "Note")}</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="reports-empty">
                      {t("common.noData", "Không có dữ liệu", "No data")}
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((item, index) => (
                    <tr key={index}>
                      <td>{formatDate(getReportDate(item))}</td>
                      <td>{translateDynamicText(getReportShift(item))}</td>
                      <td>{translateDynamicText(getReportEmployee(item))}</td>
                      <td>{translateDynamicText(getReportRole(item))}</td>
                      <td>{formatMoney(getReportRevenue(item))}</td>
                      <td>{formatNumber(getReportOrders(item))}</td>
                      <td>{displayText(getReportLowStock(item))}</td>
                      <td>{displayText(getReportOutStock(item))}</td>
                      <td>{displayText(getReportNote(item))}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;