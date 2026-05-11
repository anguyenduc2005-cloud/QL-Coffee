import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import i18n from "../i18n";

const isEn = () => i18n.language === "en";

const t2 = (key, vi, en) => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const formatMoney = (value) => {
  const number = Number(value || 0);
  return isEn()
    ? `${number.toLocaleString("en-US")} VND`
    : `${number.toLocaleString("vi-VN")} đ`;
};

const translateTableName = (value) => {
  const text = String(value || "-");
  if (!isEn()) return text;

  return text
    .replace(/Bàn/gi, "Table")
    .replace(/Tầng/gi, "Floor")
    .replace(/Đơn hàng/gi, "Order")
    .replace(/Đơn/gi, "Order")
    .replace(/Hóa đơn/gi, "Invoice");
};

const translateItemName = (value) => {
  const text = String(value || "-");
  if (!isEn()) return text;

  const map = {
    "Bánh tráng cuốn": "Rice paper roll",
    "Bánh tráng nướng": "Grilled rice paper",
    "Bánh tráng phô mai": "Cheese rice paper",
    "Bánh tráng trộn": "Mixed rice paper",
    "Croissant bơ": "Butter croissant",
    "Cà phê sữa đá": "Iced milk coffee",
    "Cà phê đen đá": "Iced black coffee",
  };

  let result = text;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const translateStatus = (value) => {
  const s = String(value || "").toLowerCase();

  if (
    s.includes("đã thanh toán") ||
    s === "paid" ||
    s === "completed" ||
    s === "done"
  ) {
    return t2("bills.paid", "Đã thanh toán", "Paid");
  }

  if (s.includes("chờ") || s === "pending" || s === "open") {
    return t2("bills.pending", "Chờ thanh toán", "Pending");
  }

  if (s.includes("hủy") || s === "cancelled" || s === "canceled") {
    return t2("common.cancelled", "Đã hủy", "Cancelled");
  }

  return value || t2("bills.completed", "Hoàn tất", "Completed");
};

const translateActivity = (value) => {
  const text = String(value || "-");

  if (!isEn()) return text;

  return text
    .replace(/Hóa đơn/gi, "Invoice")
    .replace(/Đơn hàng/gi, "Order")
    .replace(/Đơn/gi, "Order")
    .replace(/Thanh toán/gi, "Payment")
    .replace(/Tạo/gi, "Create")
    .replace(/Cập nhật/gi, "Update");
};

const Dashboard = () => {
  const [, forceUpdate] = useState(0);
  const [loading, setLoading] = useState(false);

  const [summary, setSummary] = useState({
    totalTables: 0,
    occupiedTables: 0,
    todayRevenue: 0,
    todayOrders: 0,
    todayInvoices: 0,
  });

  const [revenue7Days, setRevenue7Days] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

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

  const loadDashboard = async () => {
    setLoading(true);

    try {
      let response;

      try {
        response = await api.get("/Dashboard");
      } catch {
        response = await api.get("/Dashboard/summary");
      }

      const source = response.data?.data || response.data || {};

      setSummary({
        totalTables:
          source.totalTables ??
          source.totalTable ??
          source.tablesTotal ??
          source.tableCount ??
          0,

        occupiedTables:
          source.occupiedTables ??
          source.usingTables ??
          source.activeTables ??
          source.busyTables ??
          0,

        todayRevenue:
          source.todayRevenue ??
          source.revenueToday ??
          source.totalRevenueToday ??
          source.dailyRevenue ??
          0,

        todayOrders:
          source.todayOrders ??
          source.orderToday ??
          source.ordersToday ??
          source.totalOrdersToday ??
          0,

        todayInvoices:
          source.todayInvoices ??
          source.invoiceToday ??
          source.invoicesToday ??
          source.totalInvoicesToday ??
          0,
      });

      setRevenue7Days(
        source.revenue7Days ??
          source.revenueLast7Days ??
          source.weeklyRevenue ??
          source.revenueByDay ??
          []
      );

      setTopItems(
        source.topItems ??
          source.topSellingItems ??
          source.bestSellingItems ??
          source.topMenuItems ??
          []
      );

      setRecentActivities(
        source.recentActivities ??
          source.activities ??
          source.latestActivities ??
          source.recentInvoices ??
          []
      );
    } catch (error) {
      console.error("Load dashboard failed:", error);
      setRevenue7Days([]);
      setTopItems([]);
      setRecentActivities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const statCards = useMemo(
    () => [
      {
        label: t2("dashboard.totalTables", "Tổng số bàn", "Total tables"),
        value: summary.totalTables,
        note: `${t2("tables.occupied", "Đang dùng", "Occupied")}: ${
          summary.occupiedTables
        } / ${summary.totalTables}`,
        color: "normal",
      },
      {
        label: t2(
          "dashboard.todayRevenue",
          "Doanh thu hôm nay",
          "Today's revenue"
        ),
        value: formatMoney(summary.todayRevenue),
        color: "success",
      },
      {
        label: t2("dashboard.todayOrders", "Đơn hôm nay", "Today's orders"),
        value: summary.todayOrders,
        color: "normal",
      },
      {
        label: t2(
          "dashboard.todayInvoices",
          "Hóa đơn hôm nay",
          "Today's invoices"
        ),
        value: summary.todayInvoices,
        color: "normal",
      },
    ],
    [summary, i18n.language]
  );

  const getDateValue = (item) => {
    return item.date || item.day || item.ngay || item.createdDate || "-";
  };

  const getRevenueValue = (item) => {
    return item.revenue || item.totalRevenue || item.doanhThu || item.amount || 0;
  };

  const getItemName = (item) => {
    return translateItemName(
      item.itemName || item.name || item.menuItemName || item.tenMon || "-"
    );
  };

  const getSoldQuantity = (item) => {
    return (
      item.quantitySold ||
      item.soldQuantity ||
      item.totalQuantity ||
      item.soLuong ||
      0
    );
  };

  const getActivityText = (item) => {
    const raw =
      item.activity ||
      item.action ||
      item.description ||
      `${t2("bills.title", "Hóa đơn", "Invoice")} #${item.invoiceId || item.id || ""}`;

    return translateActivity(raw);
  };

  const getActivityTable = (item) => {
    return translateTableName(
      item.tableName || item.table || item.tableNumber || item.ban || "-"
    );
  };

  const getActivityTime = (item) => {
    return item.time || item.createdTime || item.createdAt || "-";
  };

  const getActivityStatus = (item) => {
    return translateStatus(item.status || item.trangThai);
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .dashboard-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .dashboard-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 800;
            margin-bottom: 0.2rem;
          }

          .dashboard-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .dashboard-refresh-btn {
            border: 1px solid var(--primary-color);
            color: var(--primary-color);
            background: transparent;
            border-radius: 14px;
            padding: 0.62rem 1rem;
            font-weight: 700;
          }

          .dashboard-refresh-btn:hover {
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
          }

          .dashboard-stat-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 1rem;
            min-height: 118px;
            box-shadow: var(--shadow-main);
          }

          .dashboard-stat-label {
            color: var(--text-secondary);
            font-size: 0.92rem;
            font-weight: 600;
            margin-bottom: 0.45rem;
          }

          .dashboard-stat-value {
            color: var(--text-strong);
            font-size: 2.15rem;
            font-weight: 850;
            line-height: 1.05;
          }

          .dashboard-stat-value-success {
            color: #16a34a;
          }

          .dashboard-stat-note {
            color: var(--text-secondary);
            font-size: 0.9rem;
            margin-top: 0.35rem;
          }

          .dashboard-panel {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            overflow: hidden;
            height: 100%;
          }

          .dashboard-panel-title {
            color: var(--text-strong);
            font-size: 1.15rem;
            font-weight: 800;
            padding: 1rem 1rem 0.4rem;
            margin: 0;
          }

          .dashboard-table-wrap {
            padding: 0.75rem 1rem 1rem;
            overflow-x: auto;
          }

          .dashboard-table {
            width: 100%;
            border-collapse: collapse;
            min-width: 560px;
          }

          .dashboard-table thead th {
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
            color: var(--text-strong);
            font-weight: 800;
            font-size: 0.92rem;
            padding: 0.75rem;
            border-bottom: 1px solid var(--border-soft);
          }

          .dashboard-table tbody td {
            color: var(--text-main);
            padding: 0.72rem 0.75rem;
            border-bottom: 1px solid var(--border-soft);
            font-size: 0.92rem;
          }

          .dashboard-table tbody tr:hover {
            background: color-mix(in srgb, var(--primary-color) 7%, transparent);
          }

          .dashboard-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 2rem 1rem;
          }
        `}
      </style>

      <div className="dashboard-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="dashboard-title">
              {t2("dashboard.title", "Tổng quan", "Dashboard")}
            </h2>
            <p className="dashboard-subtitle">
              {t2(
                "dashboard.subtitle",
                "Thống kê từ dữ liệu backend thật.",
                "Statistics from real backend data."
              )}
            </p>
          </div>

          <button
            type="button"
            className="dashboard-refresh-btn"
            onClick={loadDashboard}
            disabled={loading}
          >
            {loading
              ? t2("common.loading", "Đang tải...", "Loading...")
              : t2("common.refresh", "Làm mới", "Refresh")}
          </button>
        </div>

        <div className="row g-3 mb-4">
          {statCards.map((item, index) => (
            <div className="col-12 col-md-6 col-xl-3" key={index}>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-label">{item.label}</div>

                <div
                  className={`dashboard-stat-value ${
                    item.color === "success" ? "dashboard-stat-value-success" : ""
                  }`}
                >
                  {item.value}
                </div>

                {item.note && <div className="dashboard-stat-note">{item.note}</div>}
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-12 col-xl-6">
            <div className="dashboard-panel">
              <h5 className="dashboard-panel-title">
                {t2(
                  "dashboard.revenue7Days",
                  "Doanh thu 7 ngày gần nhất",
                  "Revenue in last 7 days"
                )}
              </h5>

              <div className="dashboard-table-wrap">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>{t2("common.date", "Ngày", "Date")}</th>
                      <th>{t2("common.revenue", "Doanh thu", "Revenue")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {revenue7Days.length > 0 ? (
                      revenue7Days.map((item, index) => (
                        <tr key={index}>
                          <td>{getDateValue(item)}</td>
                          <td>{formatMoney(getRevenueValue(item))}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="dashboard-empty">
                          {t2("common.noData", "Không có dữ liệu", "No data")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-6">
            <div className="dashboard-panel">
              <h5 className="dashboard-panel-title">
                {t2("dashboard.topItems", "Top món bán chạy", "Top selling items")}
              </h5>

              <div className="dashboard-table-wrap">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>{t2("dashboard.item", "Món", "Item")}</th>
                      <th>{t2("dashboard.quantitySold", "SL bán", "Sold qty")}</th>
                      <th>{t2("common.revenue", "Doanh thu", "Revenue")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {topItems.length > 0 ? (
                      topItems.map((item, index) => (
                        <tr key={index}>
                          <td>{getItemName(item)}</td>
                          <td>{getSoldQuantity(item)}</td>
                          <td>{formatMoney(getRevenueValue(item))}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="dashboard-empty">
                          {t2("common.noData", "Không có dữ liệu", "No data")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="dashboard-panel">
              <h5 className="dashboard-panel-title">
                {t2(
                  "dashboard.recentActivities",
                  "Hoạt động gần đây",
                  "Recent activities"
                )}
              </h5>

              <div className="dashboard-table-wrap">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>{t2("common.action", "Hoạt động", "Action")}</th>
                      <th>{t2("tables.table", "Bàn", "Table")}</th>
                      <th>{t2("common.time", "Thời gian", "Time")}</th>
                      <th>{t2("common.status", "Trạng thái", "Status")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentActivities.length > 0 ? (
                      recentActivities.map((item, index) => (
                        <tr key={index}>
                          <td>{getActivityText(item)}</td>
                          <td>{getActivityTable(item)}</td>
                          <td>{getActivityTime(item)}</td>
                          <td>{getActivityStatus(item)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="dashboard-empty">
                          {t2("common.noData", "Không có dữ liệu", "No data")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;