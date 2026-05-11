import { useEffect, useMemo, useState } from "react";
import {
  getInventorySummary,
  getInventoryStock,
  getInventoryHistory,
  importStock,
  exportStock,
} from "../services/inventoryService";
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
    "Bột cacao": "Cocoa powder",
    "Cà phê hạt Arabica": "Arabica coffee beans",
    "Cà phê hạt Robusta": "Robusta coffee beans",
    "Siro vanilla": "Vanilla syrup",
    "Sữa đặc Ông Thọ": "Condensed milk",
    "Sữa tươi không đường": "Unsweetened fresh milk",
    "Trà đào túi lọc": "Peach tea bag",
    "Trân châu đen": "Black pearl",

    "kg": "kg",
    "chai": "bottles",
    "hộp": "boxes",
    "Kho": "Warehouse",
    "Tủ lạnh": "Refrigerator",
    "Kệ": "Shelf",
  };

  let result = value;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const formatMoney = (value) => {
  const number = Number(value || 0);
  return isEn()
    ? `${number.toLocaleString("en-US")} VND`
    : `${number.toLocaleString("vi-VN")}đ`;
};

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleString(isEn() ? "en-US" : "vi-VN");
};

const getStatusBadge = (status) => {
  const s = String(status || "").toLowerCase();

  if (s === "out_of_stock") {
    return (
      <span className="badge bg-danger-subtle text-danger border">
        {t("inventory.outOfStock", "Hết hàng", "Out of stock")}
      </span>
    );
  }

  if (s === "low_stock") {
    return (
      <span className="badge bg-warning-subtle text-warning border">
        {t("inventory.lowStock", "Sắp hết", "Low stock")}
      </span>
    );
  }

  return (
    <span className="badge bg-success-subtle text-success border">
      {t("inventory.inStock", "Đủ hàng", "In stock")}
    </span>
  );
};

export default function Inventory() {
  const [, forceUpdate] = useState(0);

  const [summary, setSummary] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [history, setHistory] = useState([]);

  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");

  const [mode, setMode] = useState("import");
  const [form, setForm] = useState({
    ingredientId: "",
    quantity: "",
    unitCost: "",
    note: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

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

  const loadData = async () => {
    try {
      setLoading(true);

      const [summaryData, stockData, historyData] = await Promise.all([
        getInventorySummary(),
        getInventoryStock(),
        getInventoryHistory(),
      ]);

      setSummary(summaryData);
      setStocks(Array.isArray(stockData) ? stockData : []);
      setHistory(Array.isArray(historyData) ? historyData : []);
    } catch (error) {
      console.error("Load inventory failed:", error);
      alert(
        t(
          "warehouse.loadError",
          "Không thể tải dữ liệu kho hàng.",
          "Unable to load inventory data."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredStocks = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return stocks.filter((item) => {
      const name = String(item.itemName || item.ingredientName || "").toLowerCase();
      const sku = String(item.sku || "").toLowerCase();
      const itemStatus = String(item.status || "").toLowerCase();

      const matchText = !text || name.includes(text) || sku.includes(text);
      const matchStatus = status === "all" || itemStatus === status;

      return matchText && matchStatus;
    });
  }, [stocks, keyword, status]);

  const selectedIngredient = useMemo(() => {
    return stocks.find(
      (x) => String(x.ingredientId || x.inventoryItemId) === String(form.ingredientId)
    );
  }, [stocks, form.ingredientId]);

  const handleSubmit = async () => {
    if (!form.ingredientId) {
      alert(
        t(
          "warehouse.selectIngredient",
          "Vui lòng chọn nguyên liệu.",
          "Please select an ingredient."
        )
      );
      return;
    }

    if (!form.quantity || Number(form.quantity) <= 0) {
      alert(
        t(
          "warehouse.validQuantity",
          "Vui lòng nhập số lượng hợp lệ.",
          "Please enter a valid quantity."
        )
      );
      return;
    }

    try {
      setMessage("");

      if (mode === "import") {
        await importStock(form);
        setMessage(
          t("warehouse.importSuccess", "Nhập kho thành công.", "Stock imported successfully.")
        );
      } else {
        await exportStock(form);
        setMessage(
          t("warehouse.exportSuccess", "Xuất kho thành công.", "Stock exported successfully.")
        );
      }

      setForm({
        ingredientId: "",
        quantity: "",
        unitCost: "",
        note: "",
      });

      await loadData();
    } catch (error) {
      console.error("Inventory action failed:", error);
      alert(
        error?.response?.data?.message ||
          t("warehouse.actionFailed", "Thao tác kho thất bại.", "Inventory action failed.")
      );
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .warehouse-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            padding: 1.5rem;
            color: var(--text-main);
          }

          .warehouse-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.25rem;
          }

          .warehouse-subtitle {
            color: var(--text-secondary);
          }

          .warehouse-stat {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 1rem;
            min-height: 112px;
          }

          .warehouse-stat-label {
            color: var(--text-secondary);
            font-weight: 700;
            font-size: 0.92rem;
          }

          .warehouse-stat-value {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
          }

          .warehouse-box {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 1rem;
          }

          .warehouse-input {
            width: 100%;
            min-height: 44px;
            border-radius: 14px;
            border: 1px solid var(--border-soft);
            background: var(--bg-input);
            color: var(--text-main);
            padding: 0.55rem 0.75rem;
            outline: none;
          }

          .warehouse-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .warehouse-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .warehouse-primary-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            padding: 0.7rem 1rem;
            font-weight: 850;
          }

          .warehouse-tab {
            border-radius: 999px;
            border: 1px solid var(--border-soft);
            background: var(--bg-card);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            font-weight: 800;
          }

          .warehouse-tab-active {
            background: var(--primary-color);
            color: var(--text-on-primary);
            border-color: var(--primary-color);
          }

          .warehouse-table {
            width: 100%;
            min-width: 850px;
            border-collapse: collapse;
          }

          .warehouse-table th {
            background: color-mix(in srgb, var(--primary-color) 16%, transparent);
            color: var(--text-strong);
            padding: 0.75rem;
            border-bottom: 1px solid var(--border-soft);
            font-weight: 800;
          }

          .warehouse-table td {
            color: var(--text-main);
            padding: 0.7rem;
            border-bottom: 1px solid var(--border-soft);
            vertical-align: middle;
          }

          .warehouse-scroll {
            overflow-x: auto;
          }
        `}
      </style>

      <div className="warehouse-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="warehouse-title">
              {t("warehouse.title", "Quản lý kho hàng", "Inventory Management")}
            </h2>
            <p className="warehouse-subtitle mb-0">
              {t(
                "warehouse.subtitle",
                "Quản lý nhập kho, xuất kho, tồn kho và lịch sử giao dịch kho.",
                "Manage stock in, stock out, current stock and inventory history."
              )}
            </p>
          </div>

          <button className="warehouse-primary-btn" onClick={loadData}>
            {t("common.refresh", "Làm mới", "Refresh")}
          </button>
        </div>

        {message && <div className="alert alert-success">{message}</div>}

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <div className="warehouse-stat">
              <div className="warehouse-stat-label">
                {t("inventory.totalIngredients", "Tổng nguyên liệu", "Total ingredients")}
              </div>
              <div className="warehouse-stat-value">
                {summary?.totalIngredients ?? 0}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="warehouse-stat">
              <div className="warehouse-stat-label">
                {t("inventory.inStock", "Đủ hàng", "In stock")}
              </div>
              <div className="warehouse-stat-value text-success">
                {summary?.inStock ?? 0}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="warehouse-stat">
              <div className="warehouse-stat-label">
                {t("warehouse.warning", "Cảnh báo", "Warnings")}
              </div>
              <div className="warehouse-stat-value text-warning">
                {summary?.warningItems ?? 0}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="warehouse-stat">
              <div className="warehouse-stat-label">
                {t("inventory.inventoryValue", "Giá trị kho", "Inventory value")}
              </div>
              <div className="warehouse-stat-value">
                {formatMoney(summary?.totalValue)}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-12 col-xl-4">
            <div className="warehouse-box">
              <h5 className="fw-bold mb-3">
                {t("warehouse.actions", "Thao tác kho", "Inventory actions")}
              </h5>

              <div className="d-flex gap-2 mb-3">
                <button
                  type="button"
                  className={`warehouse-tab ${
                    mode === "import" ? "warehouse-tab-active" : ""
                  }`}
                  onClick={() => setMode("import")}
                >
                  {t("warehouse.stockIn", "Nhập kho", "Stock in")}
                </button>

                <button
                  type="button"
                  className={`warehouse-tab ${
                    mode === "export" ? "warehouse-tab-active" : ""
                  }`}
                  onClick={() => setMode("export")}
                >
                  {t("warehouse.stockOut", "Xuất kho", "Stock out")}
                </button>
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">
                  {t("inventory.ingredientName", "Nguyên liệu", "Ingredient")}
                </label>
                <select
                  className="warehouse-input"
                  value={form.ingredientId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      ingredientId: e.target.value,
                    }))
                  }
                >
                  <option value="">
                    {t("warehouse.chooseIngredient", "Chọn nguyên liệu", "Choose ingredient")}
                  </option>
                  {stocks.map((item) => (
                    <option
                      key={item.ingredientId || item.inventoryItemId}
                      value={item.ingredientId || item.inventoryItemId}
                    >
                      {translateDynamicText(item.itemName || item.ingredientName)} -{" "}
                      {item.sku}
                    </option>
                  ))}
                </select>
              </div>

              {selectedIngredient && (
                <div className="alert alert-info">
                  {t("warehouse.currentRemain", "Hiện còn", "Current stock")}:{" "}
                  <strong>
                    {selectedIngredient.quantity}{" "}
                    {translateDynamicText(selectedIngredient.unit)}
                  </strong>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label fw-bold">
                  {t("inventory.quantity", "Số lượng", "Quantity")}
                </label>
                <input
                  type="number"
                  className="warehouse-input"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      quantity: e.target.value,
                    }))
                  }
                />
              </div>

              {mode === "import" && (
                <div className="mb-3">
                  <label className="form-label fw-bold">
                    {t("warehouse.importUnitCost", "Đơn giá nhập", "Import unit cost")}
                  </label>
                  <input
                    type="number"
                    className="warehouse-input"
                    value={form.unitCost}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        unitCost: e.target.value,
                      }))
                    }
                    placeholder={t(
                      "warehouse.unitCostPlaceholder",
                      "Bỏ trống nếu dùng giá vốn hiện tại",
                      "Leave blank to use current cost price"
                    )}
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label fw-bold">
                  {t("common.note", "Ghi chú", "Note")}
                </label>
                <textarea
                  rows="3"
                  className="warehouse-input"
                  value={form.note}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      note: e.target.value,
                    }))
                  }
                />
              </div>

              <button className="warehouse-primary-btn w-100" onClick={handleSubmit}>
                {mode === "import"
                  ? t("warehouse.confirmImport", "Xác nhận nhập kho", "Confirm stock in")
                  : t("warehouse.confirmExport", "Xác nhận xuất kho", "Confirm stock out")}
              </button>
            </div>
          </div>

          <div className="col-12 col-xl-8">
            <div className="warehouse-box mb-4">
              <h5 className="fw-bold mb-3">
                {t("warehouse.currentStock", "Tồn kho hiện tại", "Current stock")}
              </h5>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-8">
                  <input
                    className="warehouse-input"
                    placeholder={t(
                      "warehouse.searchPlaceholder",
                      "Tìm nguyên liệu hoặc SKU...",
                      "Search by ingredient or SKU..."
                    )}
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-4">
                  <select
                    className="warehouse-input"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="all">
                      {t("inventory.allStatuses", "Tất cả trạng thái", "All statuses")}
                    </option>
                    <option value="in_stock">
                      {t("inventory.inStock", "Đủ hàng", "In stock")}
                    </option>
                    <option value="low_stock">
                      {t("inventory.lowStock", "Sắp hết", "Low stock")}
                    </option>
                    <option value="out_of_stock">
                      {t("inventory.outOfStock", "Hết hàng", "Out of stock")}
                    </option>
                  </select>
                </div>
              </div>

              <div className="warehouse-scroll">
                <table className="warehouse-table">
                  <thead>
                    <tr>
                      <th>{t("inventory.ingredientName", "Nguyên liệu", "Ingredient")}</th>
                      <th>SKU</th>
                      <th>{t("inventory.stock", "Tồn kho", "Stock")}</th>
                      <th>{t("inventory.costPrice", "Giá vốn", "Cost price")}</th>
                      <th>{t("inventory.inventoryValue", "Giá trị", "Value")}</th>
                      <th>{t("common.status", "Trạng thái", "Status")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="6">
                          {t("common.loading", "Đang tải...", "Loading...")}
                        </td>
                      </tr>
                    ) : filteredStocks.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          {t("common.noData", "Không có dữ liệu.", "No data.")}
                        </td>
                      </tr>
                    ) : (
                      filteredStocks.map((item) => (
                        <tr key={item.ingredientId || item.inventoryItemId}>
                          <td>
                            <strong>
                              {translateDynamicText(item.itemName || item.ingredientName)}
                            </strong>
                          </td>
                          <td>{item.sku}</td>
                          <td>
                            {item.quantity} {translateDynamicText(item.unit)}
                          </td>
                          <td>{formatMoney(item.costPrice)}</td>
                          <td>{formatMoney(item.stockValue)}</td>
                          <td>{getStatusBadge(item.status)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="warehouse-box">
              <h5 className="fw-bold mb-3">
                {t(
                  "warehouse.transactionHistory",
                  "Lịch sử giao dịch kho",
                  "Inventory transaction history"
                )}
              </h5>

              <div className="warehouse-scroll">
                <table className="warehouse-table">
                  <thead>
                    <tr>
                      <th>{t("common.time", "Thời gian", "Time")}</th>
                      <th>{t("inventory.ingredientName", "Nguyên liệu", "Ingredient")}</th>
                      <th>{t("warehouse.transactionType", "Loại", "Type")}</th>
                      <th>{t("inventory.quantity", "Số lượng", "Quantity")}</th>
                      <th>{t("menu.price", "Giá", "Price")}</th>
                      <th>{t("common.note", "Ghi chú", "Note")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan="6">
                          {t("warehouse.noHistory", "Chưa có lịch sử.", "No history yet.")}
                        </td>
                      </tr>
                    ) : (
                      history.map((item) => (
                        <tr key={item.id || item.inventoryTransactionId}>
                          <td>{formatDate(item.createdAt)}</td>
                          <td>
                            <strong>
                              {translateDynamicText(item.itemName || item.ingredientName)}
                            </strong>
                            <div className="small text-muted">{item.sku}</div>
                          </td>
                          <td>
                            {item.transactionType === "import" ? (
                              <span className="badge bg-success">
                                {t("warehouse.stockIn", "Nhập kho", "Stock in")}
                              </span>
                            ) : (
                              <span className="badge bg-danger">
                                {t("warehouse.stockOut", "Xuất kho", "Stock out")}
                              </span>
                            )}
                          </td>
                          <td>
                            {item.quantity} {translateDynamicText(item.unit)}
                          </td>
                          <td>{formatMoney(item.unitCost)}</td>
                          <td>{item.note || "-"}</td>
                        </tr>
                      ))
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
}