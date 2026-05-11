import { useEffect, useMemo, useState } from "react";
import * as ingredientService from "../services/ingredientService";
import api from "../services/api";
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
    Khác: "Other",
    "Cà phê": "Coffee",
    Siro: "Syrup",
    Sữa: "Milk",
    Trà: "Tea",
    Topping: "Topping",
    "Bột cacao": "Cocoa powder",
    "Cà phê hạt Arabica": "Arabica coffee beans",
    "Cà phê hạt Robusta": "Robusta coffee beans",
    "Siro vanilla": "Vanilla syrup",
    "Sữa đặc Ông Thọ": "Condensed milk",
    "Sữa tươi không đường": "Unsweetened fresh milk",
    "Trà đào túi lọc": "Peach tea bag",
    "Trân châu đen": "Black pearl",
    Kho: "Warehouse",
    "Tủ lạnh": "Refrigerator",
    Kệ: "Shelf",
    chai: "bottles",
    hộp: "boxes",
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

const getFunction = (names) => {
  for (const name of names) {
    if (typeof ingredientService?.[name] === "function") {
      return ingredientService[name];
    }
  }
  return null;
};

const getId = (item) =>
  item?.inventoryItemId ??
  item?.InventoryItemId ??
  item?.ingredientId ??
  item?.IngredientId ??
  item?.id ??
  item?.Id;

const getName = (item) =>
  item?.itemName ??
  item?.ItemName ??
  item?.ingredientName ??
  item?.IngredientName ??
  item?.name ??
  item?.Name ??
  "-";

const getSku = (item) =>
  item?.sku ?? item?.SKU ?? item?.Sku ?? item?.code ?? item?.Code ?? "-";

const getCategory = (item) =>
  item?.category ?? item?.Category ?? item?.categoryName ?? item?.CategoryName ?? "Khác";

const getQuantity = (item) =>
  Number(
    item?.quantity ??
      item?.Quantity ??
      item?.stockQuantity ??
      item?.StockQuantity ??
      item?.currentStock ??
      item?.CurrentStock ??
      0
  );

const getUnit = (item) =>
  item?.unit ?? item?.Unit ?? item?.unitName ?? item?.UnitName ?? "";

const getCost = (item) =>
  Number(
    item?.costPrice ??
      item?.CostPrice ??
      item?.price ??
      item?.Price ??
      item?.unitCost ??
      item?.UnitCost ??
      0
  );

const getLocation = (item) =>
  item?.location ??
  item?.Location ??
  item?.storageLocation ??
  item?.StorageLocation ??
  "-";

const getMin = (item) =>
  Number(
    item?.minQuantity ??
      item?.MinQuantity ??
      item?.minStockLevel ??
      item?.MinStockLevel ??
      item?.minimumStock ??
      item?.MinimumStock ??
      0
  );

const getMax = (item) =>
  Number(
    item?.maxQuantity ??
      item?.MaxQuantity ??
      item?.maxStockLevel ??
      item?.MaxStockLevel ??
      item?.maximumStock ??
      item?.MaximumStock ??
      100
  );

const getStatus = (item) => {
  const quantity = getQuantity(item);
  const min = getMin(item);
  const raw = String(item?.status ?? item?.Status ?? "").toLowerCase();

  if (raw.includes("out") || raw.includes("hết")) return "out";
  if (raw.includes("low") || raw.includes("sắp")) return "low";
  if (raw.includes("in_stock") || raw.includes("available") || raw.includes("đủ")) {
    return "good";
  }

  if (quantity <= 0) return "out";
  if (quantity <= min) return "low";
  return "good";
};

const getStatusLabel = (status) => {
  if (status === "out") return t("inventory.outOfStock", "Hết hàng", "Out of stock");
  if (status === "low") return t("inventory.lowStock", "Sắp hết", "Low stock");
  return t("inventory.inStock", "Đủ hàng", "In stock");
};

const getStatusClass = (status) => {
  if (status === "out") return "ingredient-status ingredient-status-danger";
  if (status === "low") return "ingredient-status ingredient-status-warning";
  return "ingredient-status ingredient-status-success";
};

export default function Ingredient() {
  const [, forceUpdate] = useState(0);

  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showFormModal, setShowFormModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [form, setForm] = useState({
    itemName: "",
    sku: "",
    category: "",
    quantity: "",
    unit: "",
    costPrice: "",
    location: "",
    minQuantity: "",
    maxQuantity: "",
  });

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

  const getItemsFn = getFunction([
    "getAllIngredients",
    "getIngredients",
    "getIngredientList",
    "getInventoryItems",
  ]);

  const createFn = getFunction([
    "createIngredient",
    "createInventoryItem",
    "createInventory",
  ]);

  const updateFn = getFunction([
    "updateIngredient",
    "updateInventoryItem",
    "updateInventory",
  ]);

  const deleteFn = getFunction([
    "deleteIngredient",
    "deleteInventoryItem",
    "deleteInventory",
  ]);

  const loadItems = async () => {
    try {
      setLoading(true);
      setError("");

      if (!getItemsFn) {
        setError("Missing get ingredients function in ingredientService.js");
        setItems([]);
        return;
      }

      const data = await getItemsFn();
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setItems(normalized);
    } catch (err) {
      console.error("Load ingredients failed:", err);
      setError(
        t(
          "inventory.loadError",
          "Không thể tải dữ liệu danh mục nguyên liệu.",
          "Unable to load ingredient catalog data."
        )
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((item) => getCategory(item)).filter(Boolean))
    );
    return ["all", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return items.filter((item) => {
      const name = getName(item).toLowerCase();
      const sku = getSku(item).toLowerCase();
      const category = getCategory(item);
      const location = getLocation(item).toLowerCase();
      const status = getStatus(item);

      const matchText =
        !text || name.includes(text) || sku.includes(text) || location.includes(text);

      const matchCategory = categoryFilter === "all" || category === categoryFilter;

      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "good" && status === "good") ||
        (statusFilter === "lowout" && (status === "low" || status === "out")) ||
        statusFilter === status;

      return matchText && matchCategory && matchStatus;
    });
  }, [items, keyword, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = items.length;
    const good = items.filter((item) => getStatus(item) === "good").length;
    const lowOut = items.filter((item) => {
      const status = getStatus(item);
      return status === "low" || status === "out";
    }).length;
    const value = items.reduce(
      (sum, item) => sum + getQuantity(item) * getCost(item),
      0
    );

    return { total, good, lowOut, value };
  }, [items]);

  const openCreateModal = () => {
    setSelectedItem(null);
    setForm({
      itemName: "",
      sku: "",
      category: "",
      quantity: "",
      unit: "kg",
      costPrice: "",
      location: "",
      minQuantity: "0",
      maxQuantity: "100",
    });
    setShowFormModal(true);
  };

  const openEditModal = (item) => {
    setSelectedItem(item);
    setForm({
      itemName: getName(item),
      sku: getSku(item),
      category: getCategory(item),
      quantity: String(getQuantity(item)),
      unit: getUnit(item),
      costPrice: String(getCost(item)),
      location: getLocation(item),
      minQuantity: String(getMin(item)),
      maxQuantity: String(getMax(item)),
    });
    setShowFormModal(true);
  };

  const handleDelete = async (item) => {
    const id = getId(item);
    const name = getName(item);

    if (!id) {
      setError(t("inventory.deleteError", "Không tìm thấy mã nguyên liệu.", "Ingredient ID not found."));
      return;
    }

    const ok = window.confirm(
      isEn()
        ? `Delete ingredient "${translateDynamicText(name)}"?`
        : `Bạn có chắc muốn xóa nguyên liệu "${name}" không?`
    );

    if (!ok) return;

    try {
      setError("");
      setMessage("");

      if (deleteFn) {
        await deleteFn(id);
      } else {
        await api.delete(`/Ingredient/${id}`);
      }

      setMessage(
        t(
          "inventory.deleteSuccess",
          "Xóa nguyên liệu thành công.",
          "Ingredient deleted successfully."
        )
      );

      await loadItems();
    } catch (err) {
      console.error("Delete ingredient failed:", err);
      setError(
        err?.response?.data?.message ||
          t(
            "inventory.deleteError",
            "Không thể xóa nguyên liệu.",
            "Unable to delete ingredient."
          )
      );
    }
  };

  const handleSave = async () => {
    if (!form.itemName.trim()) {
      alert(
        t(
          "inventory.enterIngredientName",
          "Vui lòng nhập tên nguyên liệu.",
          "Please enter ingredient name."
        )
      );
      return;
    }

    if (!form.sku.trim()) {
      alert(t("inventory.enterSku", "Vui lòng nhập SKU.", "Please enter SKU."));
      return;
    }

    try {
      setError("");
      setMessage("");

      const payload = {
        itemName: form.itemName,
        sku: form.sku,
        category: form.category || "Khác",
        quantity: Number(form.quantity || 0),
        stockQuantity: Number(form.quantity || 0),
        unit: form.unit || "kg",
        costPrice: Number(form.costPrice || 0),
        location: form.location,
        storageLocation: form.location,
        minQuantity: Number(form.minQuantity || 0),
        minStockLevel: Number(form.minQuantity || 0),
        maxQuantity: Number(form.maxQuantity || 100),
        maxStockLevel: Number(form.maxQuantity || 100),
      };

      if (selectedItem) {
        if (!updateFn) {
          setError("Missing update function in ingredientService.js");
          return;
        }

        await updateFn(getId(selectedItem), payload);
        setMessage(
          t(
            "inventory.updateSuccess",
            "Cập nhật nguyên liệu thành công.",
            "Ingredient updated successfully."
          )
        );
      } else {
        if (!createFn) {
          setError("Missing create function in ingredientService.js");
          return;
        }

        await createFn(payload);
        setMessage(
          t(
            "inventory.createSuccess",
            "Thêm nguyên liệu thành công.",
            "Ingredient added successfully."
          )
        );
      }

      setShowFormModal(false);
      await loadItems();
    } catch (err) {
      console.error("Save ingredient failed:", err);
      setError(
        err?.response?.data?.message ||
          t("inventory.saveError", "Không thể lưu nguyên liệu.", "Unable to save ingredient.")
      );
    }
  };

  const progressPercent = (item) => {
    const quantity = getQuantity(item);
    const max = getMax(item);
    if (!max || max <= 0) return 0;
    return Math.max(0, Math.min(100, (quantity / max) * 100));
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .ingredient-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .ingredient-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .ingredient-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .ingredient-primary-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            padding: 0.72rem 1.05rem;
            font-weight: 850;
          }

          .ingredient-primary-btn:hover {
            filter: brightness(0.96);
          }

          .ingredient-stat-card,
          .ingredient-filter-card,
          .ingredient-item-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            box-shadow: var(--shadow-main);
          }

          .ingredient-stat-card {
            border-radius: 20px;
            padding: 1rem;
            min-height: 112px;
          }

          .ingredient-stat-label {
            color: var(--text-secondary);
            font-size: 0.92rem;
            font-weight: 650;
            margin-bottom: 0.35rem;
          }

          .ingredient-stat-value {
            color: var(--text-strong);
            font-size: 2.15rem;
            font-weight: 850;
            line-height: 1.1;
          }

          .ingredient-filter-card {
            border-radius: 20px;
            padding: 0.85rem;
          }

          .ingredient-input {
            width: 100%;
            min-height: 44px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.55rem 0.78rem;
            outline: none;
          }

          .ingredient-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .ingredient-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .ingredient-chip {
            border: 1px solid var(--border-soft);
            background: var(--bg-card);
            color: var(--text-main);
            border-radius: 999px;
            padding: 0.42rem 0.7rem;
            font-size: 0.86rem;
            font-weight: 800;
          }

          .ingredient-chip-active {
            background: var(--primary-color);
            color: var(--text-on-primary);
            border-color: var(--primary-color);
          }

          .ingredient-item-card {
            border-radius: 22px;
            padding: 1rem;
            height: 100%;
          }

          .ingredient-item-title {
            color: var(--text-strong);
            font-size: 1.15rem;
            font-weight: 850;
            margin-bottom: 0.25rem;
          }

          .ingredient-meta {
            color: var(--text-main);
            font-size: 0.9rem;
            margin-bottom: 0.22rem;
          }

          .ingredient-meta span {
            color: var(--text-secondary);
          }

          .ingredient-status {
            border-radius: 999px;
            padding: 0.32rem 0.68rem;
            font-size: 0.78rem;
            font-weight: 850;
          }

          .ingredient-status-success {
            color: #16a34a;
            background: color-mix(in srgb, #22c55e 14%, transparent);
            border: 1px solid color-mix(in srgb, #22c55e 35%, transparent);
          }

          .ingredient-status-warning {
            color: #f59e0b;
            background: color-mix(in srgb, #f59e0b 14%, transparent);
            border: 1px solid color-mix(in srgb, #f59e0b 35%, transparent);
          }

          .ingredient-status-danger {
            color: #ef4444;
            background: color-mix(in srgb, #ef4444 14%, transparent);
            border: 1px solid color-mix(in srgb, #ef4444 35%, transparent);
          }

          .ingredient-progress {
            height: 7px;
            border-radius: 999px;
            background: color-mix(in srgb, var(--bg-input) 84%, white 16%);
            overflow: hidden;
          }

          .ingredient-progress-bar {
            height: 100%;
            border-radius: 999px;
          }

          .ingredient-action-btn {
            min-height: 42px;
            border-radius: 14px;
            font-weight: 850;
          }

          .ingredient-outline-btn {
            border: 1px solid var(--primary-color);
            color: var(--primary-color);
            background: transparent;
          }

          .ingredient-secondary-btn {
            border: 1px solid var(--border-soft);
            color: var(--text-main);
            background: var(--bg-card);
          }

          .ingredient-danger-btn {
            border: 1px solid #ef4444;
            color: #ef4444;
            background: transparent;
          }

          .ingredient-danger-btn:hover {
            background: color-mix(in srgb, #ef4444 12%, transparent);
          }

          .ingredient-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.55);
            z-index: 1050;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1rem;
          }

          .ingredient-modal {
            width: min(680px, 100%);
            background: var(--bg-card);
            color: var(--text-main);
            border: 1px solid var(--border-main);
            border-radius: 24px;
            box-shadow: 0 30px 80px rgba(0,0,0,0.35);
            overflow: hidden;
          }

          .ingredient-modal-header {
            padding: 1rem 1.15rem;
            border-bottom: 1px solid var(--border-main);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
          }

          .ingredient-modal-title {
            color: var(--text-strong);
            font-size: 1.25rem;
            font-weight: 850;
            margin: 0;
          }

          .ingredient-modal-body {
            padding: 1.15rem;
          }

          .ingredient-modal-footer {
            padding: 1rem 1.15rem;
            border-top: 1px solid var(--border-main);
            display: flex;
            justify-content: flex-end;
            gap: 0.75rem;
          }

          .ingredient-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }
        `}
      </style>

      <div className="ingredient-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="ingredient-title">
              {t("inventory.title", "Danh mục nguyên liệu", "Ingredient Catalog")}
            </h2>
            <p className="ingredient-subtitle">
              {t(
                "inventory.subtitle",
                "Quản lý danh sách nguyên liệu sử dụng trong quán",
                "Manage the ingredient catalog used in the cafe"
              )}
            </p>
          </div>

          <button
            type="button"
            className="ingredient-primary-btn"
            onClick={openCreateModal}
          >
            + {t("inventory.stockInAdd", "Thêm nguyên liệu", "Add ingredient")}
          </button>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <div className="ingredient-stat-card">
              <div className="ingredient-stat-label">
                {t("inventory.totalIngredients", "Tổng nguyên liệu", "Total ingredients")}
              </div>
              <div className="ingredient-stat-value">{stats.total}</div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="ingredient-stat-card">
              <div className="ingredient-stat-label">
                {t("inventory.inStock", "Đủ hàng", "In stock")}
              </div>
              <div className="ingredient-stat-value text-success">{stats.good}</div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="ingredient-stat-card">
              <div className="ingredient-stat-label">
                {t("inventory.lowOut", "Sắp hết / Hết", "Low / Out")}
              </div>
              <div className="ingredient-stat-value text-warning">{stats.lowOut}</div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="ingredient-stat-card">
              <div className="ingredient-stat-label">
                {t("inventory.inventoryValue", "Giá trị kho", "Inventory value")}
              </div>
              <div className="ingredient-stat-value">{formatMoney(stats.value)}</div>
            </div>
          </div>
        </div>

        <div className="ingredient-filter-card mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-xl-4">
              <input
                className="ingredient-input"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t(
                  "inventory.searchPlaceholder",
                  "Tìm tên hoặc mã SKU...",
                  "Search by name or SKU..."
                )}
              />
            </div>

            <div className="col-12 col-xl-5">
              <div className="d-flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`ingredient-chip ${
                      categoryFilter === category ? "ingredient-chip-active" : ""
                    }`}
                    onClick={() => setCategoryFilter(category)}
                  >
                    {category === "all"
                      ? t("common.all", "Tất cả", "All")
                      : translateDynamicText(category)}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-12 col-xl-3">
              <select
                className="ingredient-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">
                  {t("inventory.allStatuses", "Tất cả trạng thái", "All statuses")}
                </option>
                <option value="good">
                  {t("inventory.inStock", "Đủ hàng", "In stock")}
                </option>
                <option value="lowout">
                  {t("inventory.lowOut", "Sắp hết / Hết", "Low / Out")}
                </option>
                <option value="low">
                  {t("inventory.lowStock", "Sắp hết", "Low stock")}
                </option>
                <option value="out">
                  {t("inventory.outOfStock", "Hết hàng", "Out of stock")}
                </option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="ingredient-empty">
            {t("common.loading", "Đang tải...", "Loading...")}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="ingredient-empty">
            {t("common.noData", "Không có dữ liệu phù hợp.", "No matching data.")}
          </div>
        ) : (
          <div className="row g-4">
            {filteredItems.map((item) => {
              const id = getId(item);
              const status = getStatus(item);
              const percent = progressPercent(item);

              return (
                <div className="col-12 col-md-6 col-xl-3" key={id}>
                  <div className="ingredient-item-card">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <div>
                        <div className="ingredient-item-title">
                          {translateDynamicText(getName(item))}
                        </div>
                        <div className="ingredient-meta">
                          <span>SKU:</span> {getSku(item)}
                        </div>
                      </div>

                      <span className={getStatusClass(status)}>
                        {getStatusLabel(status)}
                      </span>
                    </div>

                    <div className="ingredient-meta">
                      <span>{t("inventory.stock", "Tồn kho", "Stock")}:</span>{" "}
                      <strong>
                        {getQuantity(item)} {translateDynamicText(getUnit(item))}
                      </strong>
                    </div>

                    <div className="ingredient-meta">
                      <span>{t("inventory.costPrice", "Giá vốn", "Cost price")}:</span>{" "}
                      <strong>{formatMoney(getCost(item))}</strong>
                    </div>

                    <div className="ingredient-meta">
                      <span>{t("inventory.warehouse", "Kho", "Warehouse")}:</span>{" "}
                      <strong>{translateDynamicText(getLocation(item))}</strong>
                    </div>

                    <div className="mt-3">
                      <div className="small text-muted mb-1">
                        {t("inventory.stockLevel", "Mức tồn", "Stock level")}
                      </div>
                      <div className="ingredient-progress">
                        <div
                          className="ingredient-progress-bar"
                          style={{
                            width: `${percent}%`,
                            background:
                              status === "out"
                                ? "#ef4444"
                                : status === "low"
                                ? "#f59e0b"
                                : "#16a34a",
                          }}
                        />
                      </div>

                      <div className="d-flex justify-content-between small mt-2 theme-text-secondary">
                        <span>Min: {getMin(item)}</span>
                        <span>Max: {getMax(item)}</span>
                      </div>
                    </div>

                    <div className="row g-2 mt-3">
                      <div className="col-4">
                        <button
                          type="button"
                          className="ingredient-action-btn ingredient-outline-btn w-100"
                          onClick={() => openEditModal(item)}
                        >
                          {t("common.edit", "Sửa", "Edit")}
                        </button>
                      </div>

                      <div className="col-4">
                        <button
                          type="button"
                          className="ingredient-action-btn ingredient-secondary-btn w-100"
                          onClick={() => {
                            setSelectedItem(item);
                            setShowHistoryModal(true);
                          }}
                        >
                          {t("inventory.transactionHistory", "Lịch sử", "History")}
                        </button>
                      </div>

                      <div className="col-4">
                        <button
                          type="button"
                          className="ingredient-action-btn ingredient-danger-btn w-100"
                          onClick={() => handleDelete(item)}
                        >
                          {t("common.delete", "Xóa", "Delete")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showFormModal && (
        <div className="ingredient-modal-backdrop">
          <div className="ingredient-modal">
            <div className="ingredient-modal-header">
              <h4 className="ingredient-modal-title">
                {selectedItem
                  ? t("inventory.editIngredient", "Sửa nguyên liệu", "Edit ingredient")
                  : t("inventory.createIngredient", "Thêm nguyên liệu", "Add ingredient")}
              </h4>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowFormModal(false)}
              >
                ×
              </button>
            </div>

            <div className="ingredient-modal-body">
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">
                    {t("inventory.ingredientName", "Tên nguyên liệu", "Ingredient name")}
                  </label>
                  <input
                    className="ingredient-input"
                    value={form.itemName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, itemName: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">SKU</label>
                  <input
                    className="ingredient-input"
                    value={form.sku}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, sku: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">
                    {t("menu.category", "Danh mục", "Category")}
                  </label>
                  <input
                    className="ingredient-input"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">
                    {t("inventory.quantity", "Số lượng", "Quantity")}
                  </label>
                  <input
                    type="number"
                    className="ingredient-input"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, quantity: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">
                    {t("inventory.unit", "Đơn vị", "Unit")}
                  </label>
                  <input
                    className="ingredient-input"
                    value={form.unit}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, unit: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">
                    {t("inventory.costPrice", "Giá vốn", "Cost price")}
                  </label>
                  <input
                    type="number"
                    className="ingredient-input"
                    value={form.costPrice}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, costPrice: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">
                    {t("inventory.storageLocation", "Vị trí lưu kho", "Storage location")}
                  </label>
                  <input
                    className="ingredient-input"
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Min</label>
                  <input
                    type="number"
                    className="ingredient-input"
                    value={form.minQuantity}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, minQuantity: e.target.value }))
                    }
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Max</label>
                  <input
                    type="number"
                    className="ingredient-input"
                    value={form.maxQuantity}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, maxQuantity: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="ingredient-modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowFormModal(false)}
              >
                {t("common.cancel", "Hủy", "Cancel")}
              </button>

              <button
                type="button"
                className="ingredient-primary-btn"
                onClick={handleSave}
              >
                {t("common.save", "Lưu", "Save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showHistoryModal && (
        <div className="ingredient-modal-backdrop">
          <div className="ingredient-modal">
            <div className="ingredient-modal-header">
              <h4 className="ingredient-modal-title">
                {t("inventory.transactionHistory", "Lịch sử", "History")} -{" "}
                {translateDynamicText(getName(selectedItem))}
              </h4>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowHistoryModal(false)}
              >
                ×
              </button>
            </div>

            <div className="ingredient-modal-body">
              <div className="ingredient-empty">
                {t(
                  "inventory.historyComingSoon",
                  "Lịch sử nhập/xuất sẽ xem ở chức năng Quản lý kho hàng.",
                  "Stock in/out history will be viewed in Inventory Management."
                )}
              </div>
            </div>

            <div className="ingredient-modal-footer">
              <button
                type="button"
                className="ingredient-primary-btn"
                onClick={() => setShowHistoryModal(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}