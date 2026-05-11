import { useEffect, useMemo, useState } from "react";
import i18n from "../i18n";
import { appNotify } from "../utils/notificationService";
import {
  getShiftReports,
  createShiftReport,
} from "../services/shiftReportService";

const formatMoney = (value) => {
  const number = Number(value || 0);
  return `${number.toLocaleString("vi-VN")} VND`;
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const tr = (key, vi, en) => {
  const value = i18n.t(key);
  if (value && value !== key) return value;
  return i18n.language === "en" ? en : vi;
};

const getValue = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return value;
    }
  }
  return "-";
};

const ShiftReports = () => {
  const user = getUser();
  const role = String(user?.role || "staff").toLowerCase();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    reportDate: new Date().toISOString().slice(0, 10),
    shiftName: "Ca sáng",
    revenue: "",
    orderCount: "",
    lowStockItems: "",
    outOfStockItems: "",
    note: "",
  });

  const myReports = useMemo(() => {
    return reports.filter((x) => {
      const createdBy = getValue(
        x.createdBy,
        x.CreatedBy,
        x.employeeName,
        x.EmployeeName,
        x.staffName,
        x.StaffName
      );

      if (role === "manager") return true;
      return createdBy === "-" || createdBy === user?.username;
    });
  }, [reports, role, user?.username]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await getShiftReports();
      setReports(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      console.error("Load shift reports failed:", err);
      appNotify.error(
        tr("shiftReports.title", "Báo cáo", "Shift Reports"),
        tr(
          "shiftReports.loadError",
          "Không thể tải danh sách báo cáo.",
          "Unable to load shift reports."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.reportDate || !form.shiftName) {
      appNotify.warning(
        tr("shiftReports.title", "Báo cáo", "Shift Reports"),
        tr(
          "shiftReports.required",
          "Vui lòng nhập đầy đủ ngày và ca làm.",
          "Please enter report date and shift."
        )
      );
      return;
    }

    const username = user?.username || "staff";
    const lowStockText = form.lowStockItems.trim();
    const outOfStockText = form.outOfStockItems.trim();
    const noteText = form.note.trim();

    const payload = {
      reportDate: form.reportDate,
      shiftName: form.shiftName,
      revenue: Number(form.revenue || 0),
      orderCount: Number(form.orderCount || 0),

      lowStockIngredients: lowStockText,
      outOfStockIngredients: outOfStockText,
      notes: noteText,

      lowStockItems: lowStockText,
      outOfStockItems: outOfStockText,
      note: noteText,

      createdBy: username,
      role,
    };

    try {
      await createShiftReport(payload);

      appNotify.success(
        tr("shiftReports.title", "Báo cáo", "Shift Reports"),
        tr(
          "shiftReports.created",
          "Đã gửi báo cáo ca thành công.",
          "Shift report submitted successfully."
        )
      );

      setForm({
        reportDate: new Date().toISOString().slice(0, 10),
        shiftName: "Ca sáng",
        revenue: "",
        orderCount: "",
        lowStockItems: "",
        outOfStockItems: "",
        note: "",
      });

      await loadReports();
    } catch (err) {
      console.error("Create shift report failed:", err);
      appNotify.error(
        tr("shiftReports.title", "Báo cáo", "Shift Reports"),
        err?.response?.data?.message ||
          tr(
            "shiftReports.createError",
            "Không thể gửi báo cáo ca.",
            "Unable to submit shift report."
          )
      );
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .shift-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .shift-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .shift-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .shift-grid {
            display: grid;
            grid-template-columns: 420px minmax(0, 1fr);
            gap: 1.25rem;
            margin-top: 1.35rem;
          }

          .shift-panel {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            overflow: hidden;
          }

          .shift-panel-header {
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-card));
            border-bottom: 1px solid var(--border-main);
            color: var(--text-strong);
            font-weight: 850;
            padding: 0.9rem 1rem;
          }

          .shift-panel-body {
            padding: 1rem;
          }

          .shift-form-grid {
            display: grid;
            gap: 0.9rem;
          }

          .shift-label {
            color: var(--text-strong);
            font-weight: 750;
            margin-bottom: 0.38rem;
            display: block;
          }

          .shift-input,
          .shift-select,
          .shift-textarea {
            width: 100%;
            min-height: 44px;
            border-radius: 14px;
            border: 1px solid var(--border-soft);
            background: var(--bg-input);
            color: var(--text-main);
            padding: 0.55rem 0.75rem;
            outline: none;
          }

          .shift-textarea {
            min-height: 100px;
            resize: vertical;
          }

          .shift-input:focus,
          .shift-select:focus,
          .shift-textarea:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .shift-submit-btn {
            width: 100%;
            border: 1px solid var(--primary-color);
            background: var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            min-height: 46px;
            font-weight: 850;
          }

          .shift-submit-btn:hover {
            filter: brightness(0.96);
          }

          .shift-table-wrap {
            overflow-x: auto;
          }

          .shift-table {
            width: 100%;
            border-collapse: collapse;
            color: var(--text-main);
          }

          .shift-table th {
            background: color-mix(in srgb, var(--primary-color) 12%, var(--bg-card));
            color: var(--text-strong);
            padding: 0.85rem;
            border-bottom: 1px solid var(--border-main);
            white-space: nowrap;
          }

          .shift-table td {
            padding: 0.85rem;
            border-bottom: 1px solid var(--border-soft);
            color: var(--text-main);
            vertical-align: top;
          }

          .shift-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 2rem;
          }

          .shift-role-badge {
            display: inline-flex;
            align-items: center;
            border: 1px solid var(--border-main);
            background: color-mix(in srgb, var(--primary-color) 10%, var(--bg-card));
            color: var(--text-strong);
            border-radius: 999px;
            padding: 0.25rem 0.65rem;
            font-weight: 800;
            font-size: 0.82rem;
          }

          @media (max-width: 1199.98px) {
            .shift-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div className="shift-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <h2 className="shift-title">
              {tr("shiftReports.title", "Báo cáo", "Shift Reports")}
            </h2>
            <p className="shift-subtitle">
              {tr(
                "shiftReports.subtitle",
                "Staff và manager gửi báo cáo ca hằng ngày cho admin.",
                "Staff and managers submit daily shift reports to admin."
              )}
            </p>
          </div>

          <span className="shift-role-badge">
            {role === "manager"
              ? tr("common.manager", "Quản lý", "Manager")
              : tr("common.staff", "Nhân viên", "Staff")}
          </span>
        </div>

        <div className="shift-grid">
          <form className="shift-panel" onSubmit={handleSubmit}>
            <div className="shift-panel-header">
              {tr("shiftReports.createTitle", "Tạo báo cáo ca", "Create Shift Report")}
            </div>

            <div className="shift-panel-body shift-form-grid">
              <div>
                <label className="shift-label">
                  {tr("shiftReports.reportDate", "Ngày báo cáo", "Report Date")}
                </label>
                <input
                  type="date"
                  className="shift-input"
                  value={form.reportDate}
                  onChange={(e) => handleChange("reportDate", e.target.value)}
                />
              </div>

              <div>
                <label className="shift-label">
                  {tr("shiftReports.shiftName", "Ca làm", "Shift")}
                </label>
                <select
                  className="shift-select"
                  value={form.shiftName}
                  onChange={(e) => handleChange("shiftName", e.target.value)}
                >
                  <option value="Ca sáng">
                    {tr("shiftReports.morningShift", "Ca sáng", "Morning shift")}
                  </option>
                  <option value="Ca chiều">
                    {tr("shiftReports.afternoonShift", "Ca chiều", "Afternoon shift")}
                  </option>
                  <option value="Ca tối">
                    {tr("shiftReports.eveningShift", "Ca tối", "Evening shift")}
                  </option>
                </select>
              </div>

              <div>
                <label className="shift-label">
                  {tr("shiftReports.revenue", "Doanh thu", "Revenue")}
                </label>
                <input
                  type="number"
                  className="shift-input"
                  value={form.revenue}
                  onChange={(e) => handleChange("revenue", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="shift-label">
                  {tr("shiftReports.orderCount", "Số đơn hàng", "Order Count")}
                </label>
                <input
                  type="number"
                  className="shift-input"
                  value={form.orderCount}
                  onChange={(e) => handleChange("orderCount", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="shift-label">
                  {tr("shiftReports.lowStockItems", "Nguyên liệu sắp hết", "Low-stock items")}
                </label>
                <input
                  className="shift-input"
                  value={form.lowStockItems}
                  onChange={(e) => handleChange("lowStockItems", e.target.value)}
                  placeholder={tr("shiftReports.exampleLow", "Ví dụ: Sữa tươi, cà phê", "Example: Milk, coffee")}
                />
              </div>

              <div>
                <label className="shift-label">
                  {tr("shiftReports.outOfStockItems", "Nguyên liệu hết", "Out-of-stock items")}
                </label>
                <input
                  className="shift-input"
                  value={form.outOfStockItems}
                  onChange={(e) => handleChange("outOfStockItems", e.target.value)}
                  placeholder={tr("shiftReports.exampleOut", "Ví dụ: Bột cacao", "Example: Cocoa powder")}
                />
              </div>

              <div>
                <label className="shift-label">
                  {tr("shiftReports.note", "Ghi chú", "Note")}
                </label>
                <textarea
                  className="shift-textarea"
                  value={form.note}
                  onChange={(e) => handleChange("note", e.target.value)}
                  placeholder={tr(
                    "shiftReports.notePlaceholder",
                    "Nhập tình hình ca làm, sự cố, ghi chú bàn giao...",
                    "Enter shift situation, issues, handover notes..."
                  )}
                />
              </div>

              <button className="shift-submit-btn" type="submit">
                {tr("shiftReports.submit", "Gửi báo cáo", "Submit Report")}
              </button>
            </div>
          </form>

          <div className="shift-panel">
            <div className="shift-panel-header">
              {tr("shiftReports.listTitle", "Danh sách báo cáo đã gửi", "Submitted Reports")}
            </div>

            <div className="shift-panel-body">
              <div className="shift-table-wrap">
                <table className="shift-table">
                  <thead>
                    <tr>
                      <th>{tr("common.date", "Ngày", "Date")}</th>
                      <th>{tr("shiftReports.shiftName", "Ca", "Shift")}</th>
                      <th>{tr("common.employee", "Nhân viên", "Employee")}</th>
                      <th>{tr("common.role", "Vai trò", "Role")}</th>
                      <th>{tr("shiftReports.revenue", "Doanh thu", "Revenue")}</th>
                      <th>{tr("shiftReports.orderCount", "Đơn", "Orders")}</th>
                      <th>{tr("shiftReports.lowStockItems", "Sắp hết", "Low stock")}</th>
                      <th>{tr("shiftReports.outOfStockItems", "Hết", "Out")}</th>
                      <th>{tr("shiftReports.note", "Ghi chú", "Note")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="9" className="shift-empty">
                          {tr("common.loading", "Đang tải...", "Loading...")}
                        </td>
                      </tr>
                    ) : myReports.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="shift-empty">
                          {tr(
                            "common.noData",
                            "Không có dữ liệu phù hợp.",
                            "No matching data."
                          )}
                        </td>
                      </tr>
                    ) : (
                      myReports.map((item, index) => {
                        const id = getValue(
                          item.id,
                          item.shiftReportId,
                          item.reportId,
                          `${item.reportDate}-${index}`
                        );

                        const reportDate = getValue(
                          item.reportDate,
                          item.ReportDate,
                          item.date,
                          item.Date
                        );

                        const shiftName = getValue(
                          item.shiftName,
                          item.ShiftName,
                          item.shift,
                          item.Shift
                        );

                        const createdBy = getValue(
                          item.createdBy,
                          item.CreatedBy,
                          item.employeeName,
                          item.EmployeeName,
                          item.staffName,
                          item.StaffName,
                          user?.username
                        );

                        const itemRole = getValue(item.role, item.Role, role);

                        const revenue = getValue(
                          item.revenue,
                          item.Revenue,
                          item.totalRevenue,
                          item.TotalRevenue,
                          0
                        );

                        const orderCount = getValue(
                          item.orderCount,
                          item.OrderCount,
                          item.orders,
                          item.Orders,
                          item.totalOrders,
                          item.TotalOrders,
                          0
                        );

                        const lowStock = getValue(
                          item.lowStockIngredients,
                          item.LowStockIngredients,
                          item.lowStockItems,
                          item.LowStockItems,
                          item.lowStock,
                          item.LowStock
                        );

                        const outStock = getValue(
                          item.outOfStockIngredients,
                          item.OutOfStockIngredients,
                          item.outOfStockItems,
                          item.OutOfStockItems,
                          item.outOfStock,
                          item.OutOfStock
                        );

                        const note = getValue(
                          item.notes,
                          item.Notes,
                          item.note,
                          item.Note,
                          item.description,
                          item.Description
                        );

                        return (
                          <tr key={id}>
                            <td>{String(reportDate).slice(0, 10)}</td>
                            <td>{shiftName}</td>
                            <td>{createdBy}</td>
                            <td>{itemRole}</td>
                            <td>{formatMoney(revenue)}</td>
                            <td>{orderCount}</td>
                            <td>{lowStock}</td>
                            <td>{outStock}</td>
                            <td>{note}</td>
                          </tr>
                        );
                      })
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

export default ShiftReports;