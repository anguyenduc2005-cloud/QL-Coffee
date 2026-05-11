import { useEffect, useMemo, useState } from "react";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItems,
} from "../services/menuItemService";
import { getCategories } from "../services/categoryService";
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
    "Ăn vặt": "Snacks",
    "Bánh ngọt": "Cakes",
    "Cà phê": "Coffee",
    "Nước giải khát": "Soft drinks",
    "Trà": "Tea",
    "Trà sữa": "Milk tea",
    "Sữa": "Milk",
    "Siro": "Syrup",
    "Topping": "Topping",
    "Bánh": "Cake",
    "Khác": "Other",

    "Bánh tráng cuốn": "Rice paper roll",
    "Bánh tráng nướng": "Grilled rice paper",
    "Bánh tráng phô mai": "Cheese rice paper",
    "Bánh tráng trộn": "Mixed rice paper",
    "Bánh tráng cuộn mềm dai, dễ ăn": "Soft chewy rice paper roll",
    "Bánh tráng nướng giòn thơm": "Crispy fragrant grilled rice paper",
    "Bánh tráng phủ phô mai béo nhẹ": "Rice paper with light cheese topping",

    "Bông lan trứng muối": "Salted egg sponge cake",
    "Brownie socola": "Chocolate brownie",
    "Cheesecake": "Cheesecake",
    "Tiramisu": "Tiramisu",
    "Croissant bơ": "Butter croissant",

    "Cà phê sữa đá": "Iced milk coffee",
    "Cà phê đen đá": "Iced black coffee",
    "Cappuccino": "Cappuccino",
    "Latte": "Latte",
    "Cold Brew": "Cold Brew",

    "Nước ngọt 7Up chai/lon": "7Up soft drink bottle/can",
    "7Up": "7Up",
    "Coca Cola": "Coca Cola",
    "Pepsi": "Pepsi",
    "Soda chanh": "Lime soda",
    "Nước suối": "Mineral water",

    "Hồng trà sữa": "Black milk tea",
    "Trà chanh nóng": "Hot lemon tea",
    "Trà đào cam sả": "Peach orange lemongrass tea",
    "Trà dâu": "Strawberry tea",
    "Trà nhài": "Jasmine tea",
    "Trà chanh dây": "Passion fruit tea",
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
    : `${number.toLocaleString("vi-VN")} đ`;
};

const getImageUrl = (url) => {
  if (!url) return "/images/no-image.jpg";
  if (String(url).startsWith("http")) return url;
  return url;
};

const getCategoryId = (cat) =>
  cat?.categoryId ?? cat?.CategoryId ?? cat?.id ?? cat?.Id;

const getCategoryName = (cat) =>
  cat?.categoryName ?? cat?.CategoryName ?? cat?.name ?? cat?.Name ?? "-";

const getItemId = (item) =>
  item?.menuItemId ?? item?.MenuItemId ?? item?.itemId ?? item?.id;

const getItemName = (item) =>
  item?.itemName ?? item?.ItemName ?? item?.name ?? item?.Name ?? "-";

const getItemDescription = (item) =>
  item?.description ?? item?.Description ?? "-";

const getItemPrice = (item) =>
  Number(
    item?.unitPrice ??
      item?.UnitPrice ??
      item?.price ??
      item?.Price ??
      item?.gia ??
      0
  );

const getItemCategoryId = (item) =>
  String(
    item?.categoryId ??
      item?.CategoryId ??
      item?.category?.categoryId ??
      item?.Category?.CategoryId ??
      ""
  );

const getItemCategoryName = (item) =>
  item?.categoryName ??
  item?.CategoryName ??
  item?.category?.categoryName ??
  item?.category?.name ??
  item?.Category?.CategoryName ??
  item?.Category?.Name ??
  "-";

const getItemStatus = (item) =>
  String(item?.status ?? item?.Status ?? "available").toLowerCase();

const Menu = () => {
  const [, forceUpdate] = useState(0);

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    itemName: "",
    description: "",
    unitPrice: "",
    categoryId: "",
    imageUrl: "",
    status: "available",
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

  const loadData = async () => {
    setLoading(true);

    try {
      const [itemData, categoryData] = await Promise.all([
        getMenuItems(),
        getCategories(),
      ]);

      setItems(Array.isArray(itemData) ? itemData : itemData?.data || []);
      setCategories(
        Array.isArray(categoryData) ? categoryData : categoryData?.data || []
      );
    } catch (error) {
      console.error("Load menu failed:", error);
      setItems([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return items.filter((item) => {
      const name = String(getItemName(item)).toLowerCase();
      const desc = String(getItemDescription(item)).toLowerCase();
      const categoryName = String(getItemCategoryName(item)).toLowerCase();
      const itemCategoryId = getItemCategoryId(item);

      const matchText =
        !text ||
        name.includes(text) ||
        desc.includes(text) ||
        categoryName.includes(text);

      const matchCategory =
        !categoryFilter || itemCategoryId === String(categoryFilter);

      return matchText && matchCategory;
    });
  }, [items, keyword, categoryFilter]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!form.itemName.trim()) {
      alert(t("menu.itemName", "Tên món", "Item name"));
      return;
    }

    if (!form.unitPrice || Number(form.unitPrice) <= 0) {
      alert(t("menu.price", "Đơn giá", "Unit price"));
      return;
    }

    if (!form.categoryId) {
      alert(t("menu.chooseCategory", "Chọn danh mục", "Choose category"));
      return;
    }

    try {
      await createMenuItem({
        itemName: form.itemName.trim(),
        description: form.description.trim(),
        unitPrice: Number(form.unitPrice),
        categoryId: Number(form.categoryId),
        imageUrl: form.imageUrl.trim(),
        status: form.status,
      });

      setForm({
        itemName: "",
        description: "",
        unitPrice: "",
        categoryId: "",
        imageUrl: "",
        status: "available",
      });

      await loadData();
    } catch (error) {
      console.error("Create menu item failed:", error);
      alert(t("common.error", "Lỗi", "Error"));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`${t("common.delete", "Xóa", "Delete")}?`)) return;

    try {
      await deleteMenuItem(id);
      await loadData();
    } catch (error) {
      console.error("Delete menu item failed:", error);
      alert(t("common.error", "Lỗi", "Error"));
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .menu-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .menu-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 800;
            margin-bottom: 0.2rem;
          }

          .menu-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .menu-panel {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            height: 100%;
          }

          .menu-panel-title {
            color: var(--text-strong);
            font-size: 1.15rem;
            font-weight: 800;
            margin-bottom: 0.85rem;
          }

          .menu-input {
            width: 100%;
            min-height: 45px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.58rem 0.78rem;
            outline: none;
          }

          textarea.menu-input {
            min-height: 105px;
            resize: vertical;
          }

          .menu-input::placeholder {
            color: var(--text-muted);
            opacity: 1;
          }

          .menu-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .menu-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .menu-primary-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            min-height: 46px;
            font-weight: 800;
          }

          .menu-primary-btn:hover {
            filter: brightness(0.96);
          }

          .menu-scroll-area {
            max-height: 660px;
            overflow-y: auto;
            overflow-x: hidden;
            padding-right: 8px;
          }

          .menu-scroll-area::-webkit-scrollbar {
            width: 8px;
          }

          .menu-scroll-area::-webkit-scrollbar-track {
            background: color-mix(in srgb, var(--bg-main) 85%, transparent);
            border-radius: 999px;
          }

          .menu-scroll-area::-webkit-scrollbar-thumb {
            background: color-mix(in srgb, var(--primary-color) 70%, #64748b);
            border-radius: 999px;
          }

          .menu-item-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            overflow: hidden;
            box-shadow: var(--shadow-main);
            height: 100%;
            display: flex;
            flex-direction: column;
          }

          .menu-img-wrap {
            height: 150px;
            background: color-mix(in srgb, var(--bg-input) 90%, white 10%);
            overflow: hidden;
          }

          .menu-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }

          .menu-body {
            padding: 1rem;
            flex: 1;
            display: flex;
            flex-direction: column;
          }

          .menu-item-title {
            color: var(--text-strong);
            font-weight: 800;
            font-size: 1.05rem;
            margin-bottom: 0.2rem;
          }

          .menu-category {
            color: var(--primary-color);
            font-size: 0.86rem;
            font-weight: 700;
          }

          .menu-description {
            color: var(--text-secondary);
            font-size: 0.92rem;
            margin: 0.8rem 0;
            min-height: 44px;
          }

          .menu-price {
            color: #16a34a;
            font-size: 1.18rem;
            font-weight: 850;
            margin-bottom: 0.7rem;
          }

          .menu-status {
            width: fit-content;
            border-radius: 999px;
            padding: 0.35rem 0.68rem;
            font-size: 0.82rem;
            font-weight: 800;
          }

          .menu-status-active {
            color: #16a34a;
            background: color-mix(in srgb, #22c55e 14%, transparent);
            border: 1px solid color-mix(in srgb, #22c55e 32%, transparent);
          }

          .menu-status-inactive {
            color: #ef4444;
            background: color-mix(in srgb, #ef4444 14%, transparent);
            border: 1px solid color-mix(in srgb, #ef4444 32%, transparent);
          }

          .menu-delete-btn {
            border: 1px solid color-mix(in srgb, #ef4444 45%, var(--border-main));
            color: #ef4444;
            background: transparent;
            border-radius: 12px;
            padding: 0.42rem 0.65rem;
            font-weight: 800;
            font-size: 0.86rem;
          }

          .menu-delete-btn:hover {
            background: color-mix(in srgb, #ef4444 12%, transparent);
          }

          .menu-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }
        `}
      </style>

      <div className="menu-page-card">
        <div className="mb-4">
          <h2 className="menu-title">
            {t("menu.title", "Quản lý thực đơn", "Menu Management")}
          </h2>
          <p className="menu-subtitle">
            {t(
              "menu.subtitle",
              "Dữ liệu món ăn đang lấy từ backend mới.",
              "Menu data is loaded from the new backend."
            )}
          </p>
        </div>

        <div className="row g-4">
          <div className="col-12 col-xl-4">
            <form className="menu-panel" onSubmit={handleCreate}>
              <h4 className="menu-panel-title">
                {t("menu.addNewItem", "Thêm món mới", "Add new item")}
              </h4>

              <div className="d-flex flex-column gap-3">
                <input
                  className="menu-input"
                  name="itemName"
                  value={form.itemName}
                  onChange={handleChange}
                  placeholder={t("menu.itemName", "Tên món", "Item name")}
                />

                <textarea
                  className="menu-input"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder={t("menu.description", "Mô tả", "Description")}
                />

                <input
                  className="menu-input"
                  name="unitPrice"
                  type="number"
                  value={form.unitPrice}
                  onChange={handleChange}
                  placeholder={t("menu.price", "Đơn giá", "Unit price")}
                />

                <select
                  className="menu-input"
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                >
                  <option value="">
                    {t("menu.chooseCategory", "Chọn danh mục", "Choose category")}
                  </option>

                  {categories.map((cat) => (
                    <option key={getCategoryId(cat)} value={getCategoryId(cat)}>
                      {translateDynamicText(getCategoryName(cat))}
                    </option>
                  ))}
                </select>

                <input
                  className="menu-input"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder={t(
                    "menu.imagePlaceholder",
                    "Đường dẫn ảnh, ví dụ /images/latte.jpg",
                    "Image path, e.g. /images/latte.jpg"
                  )}
                />

                <select
                  className="menu-input"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="available">
                    {t("menu.available", "Còn bán", "Available")}
                  </option>
                  <option value="unavailable">
                    {t("menu.unavailable", "Ngừng bán", "Unavailable")}
                  </option>
                </select>

                <button className="menu-primary-btn" type="submit">
                  {t("menu.addItem", "Thêm món", "Add Item")}
                </button>
              </div>
            </form>
          </div>

          <div className="col-12 col-xl-8">
            <div className="menu-panel">
              <div className="row g-3 mb-3">
                <div className="col-12 col-lg-8">
                  <input
                    className="menu-input"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={t(
                      "menu.searchPlaceholder",
                      "Tìm theo tên món hoặc mô tả...",
                      "Search by item name or description..."
                    )}
                  />
                </div>

                <div className="col-12 col-lg-4">
                  <select
                    className="menu-input"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="">
                      {t("menu.allCategories", "Tất cả danh mục", "All categories")}
                    </option>

                    {categories.map((cat) => (
                      <option key={getCategoryId(cat)} value={getCategoryId(cat)}>
                        {translateDynamicText(getCategoryName(cat))}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="menu-scroll-area">
                {loading ? (
                  <div className="menu-empty">
                    {t("common.loading", "Đang tải...", "Loading...")}
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="menu-empty">
                    {t(
                      "common.noData",
                      "Không có dữ liệu phù hợp.",
                      "No matching data."
                    )}
                  </div>
                ) : (
                  <div className="row g-3">
                    {filteredItems.map((item) => {
                      const id = getItemId(item);
                      const status = getItemStatus(item);
                      const isUnavailable = status === "unavailable";

                      return (
                        <div className="col-12 col-lg-6" key={id}>
                          <div className="menu-item-card">
                            <div className="menu-img-wrap">
                              <img
                                src={getImageUrl(item.imageUrl || item.ImageUrl)}
                                alt={translateDynamicText(getItemName(item))}
                                className="menu-img"
                              />
                            </div>

                            <div className="menu-body">
                              <div className="d-flex justify-content-between gap-2">
                                <div>
                                  <div className="menu-item-title">
                                    {translateDynamicText(getItemName(item))}
                                  </div>
                                  <div className="menu-category">
                                    {translateDynamicText(getItemCategoryName(item))}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  className="menu-delete-btn"
                                  onClick={() => handleDelete(id)}
                                >
                                  {t("common.delete", "Xóa", "Delete")}
                                </button>
                              </div>

                              <p className="menu-description">
                                {translateDynamicText(getItemDescription(item))}
                              </p>

                              <div className="mt-auto">
                                <div className="menu-price">
                                  {formatMoney(getItemPrice(item))}
                                </div>

                                <span
                                  className={`menu-status ${
                                    isUnavailable
                                      ? "menu-status-inactive"
                                      : "menu-status-active"
                                  }`}
                                >
                                  {isUnavailable
                                    ? t("menu.unavailable", "Ngừng bán", "Unavailable")
                                    : t("menu.available", "Còn bán", "Available")}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu;