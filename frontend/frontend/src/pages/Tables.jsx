import { useEffect, useMemo, useState } from "react";
import i18n from "../i18n";
import {
  getAllTables,
  getCurrentOrderByTable,
} from "../services/tableService";
import { getAllMenuItems } from "../services/menuItemService";
import { createOrder, addItemsToOrder } from "../services/orderService";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  if (isEn()) return en || vi || key;
  return vi || key;
};

const translateDynamicText = (text) => {
  const value = String(text || "");

  if (!isEn()) return value;

  const map = {
    Bàn: "Table",
    Tầng: "Floor",
    khách: "guests",

    "Chưa chọn bàn": "No table selected",
    "Bạn hãy chọn một bàn để bắt đầu tạo đơn.":
      "Please choose a table to start creating an order.",
    "Bàn này chưa có đơn mở.": "This table has no open order.",
    "Giỏ món chuẩn bị tạo mới": "New order cart",
    "Chưa chọn món nào.": "No items selected.",
    "Tổng tạm tính": "Temporary total",
    "Tạo đơn hàng cho bàn": "Create order for table",
    "Chọn bàn": "Choose table",
    "Đã chọn bàn này": "Selected",
    Trống: "Available",
    "Đang dùng": "Occupied",
    "Đã đặt": "Reserved",

    "Ăn vặt": "Snacks",
    "Nước giải khát": "Soft drinks",
    "Cà phê": "Coffee",
    Trà: "Tea",
    Sữa: "Milk",
    Siro: "Syrup",
    Topping: "Topping",
    Bánh: "Cake",
    Khác: "Other",

    "Bánh tráng cuốn": "Rice paper roll",
    "Bánh tráng nướng": "Grilled rice paper",
    "Bánh tráng phô mai": "Cheese rice paper",
    "Cà phê sữa đá": "Iced milk coffee",
    "Cà phê đen đá": "Iced black coffee",
    "Trà đào tươi lọc": "Peach tea",
    "Sữa tươi không đường": "Unsweetened fresh milk",
    "Trân châu đen": "Black pearl",
    "Bột cacao": "Cocoa powder",
    "Cà phê hạt Arabica": "Arabica coffee beans",
    "Cà phê hạt Robusta": "Robusta coffee beans",
    "Siro vanilla": "Vanilla syrup",
  };

  let result = value;

  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const translateFloor = (floor) => {
  const match = String(floor || "").match(/\d+/);

  if (isEn()) {
    return match ? `Floor ${match[0]}` : translateDynamicText(floor);
  }

  return match ? `Tầng ${match[0]}` : floor;
};

const formatMoney = (value) => {
  const number = Number(value || 0);

  return isEn()
    ? `${number.toLocaleString("en-US")} VND`
    : `${number.toLocaleString("vi-VN")} đ`;
};

const pageCardStyle = {
  background: "color-mix(in srgb, var(--bg-card) 94%, white 6%)",
  border: "1px solid var(--border-main)",
  borderRadius: "28px",
  boxShadow: "var(--shadow-main)",
  color: "var(--text-main)",
};

const panelStyle = {
  background: "color-mix(in srgb, var(--bg-card) 95%, white 5%)",
  border: "1px solid var(--border-main)",
  borderRadius: "24px",
  boxShadow: "var(--shadow-main)",
};

const floorPanelStyle = {
  background:
    "linear-gradient(180deg, color-mix(in srgb, var(--bg-card-2) 88%, white 12%), var(--bg-card))",
  border: "1px solid var(--border-main)",
  borderRadius: "24px",
  boxShadow: "var(--shadow-main)",
};

const infoBoxStyle = {
  background: "color-mix(in srgb, var(--bg-input) 84%, white 16%)",
  border: "1px solid var(--border-soft)",
  borderRadius: "18px",
};

const scrollBoxStyle = {
  overflowY: "auto",
  paddingRight: "6px",
};

const floorOrder = ["Tầng 1", "Tầng 2", "Tầng 3"];

const getStatusLabel = (status) => {
  const value = String(status || "").toLowerCase();

  if (value === "occupied") {
    return t("tables.occupied", "Đang dùng", "Occupied");
  }

  if (value === "reserved") {
    return t("tables.reserved", "Đã đặt", "Reserved");
  }

  return t("tables.available", "Trống", "Available");
};

const getStatusBadgeClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (value === "occupied") {
    return "bg-warning-subtle text-warning border border-warning-subtle";
  }

  if (value === "reserved") {
    return "bg-info-subtle text-info border border-info-subtle";
  }

  return "bg-success-subtle text-success border border-success-subtle";
};

const getMenuCategoryName = (item) =>
  item?.categoryName ||
  item?.CategoryName ||
  item?.category?.categoryName ||
  item?.category?.CategoryName ||
  item?.Category?.CategoryName ||
  item?.Category?.categoryName ||
  t("common.other", "Khác", "Other");

const getMenuItemId = (item) => item?.menuItemId ?? item?.MenuItemId ?? item?.id;

const getMenuItemName = (item) =>
  item?.itemName ?? item?.ItemName ?? item?.name ?? item?.Name ?? "";

const getMenuItemPrice = (item) =>
  Number(item?.unitPrice ?? item?.UnitPrice ?? item?.price ?? item?.Price ?? 0);

const getOrderItemName = (item) =>
  item?.menuItem?.itemName ||
  item?.MenuItem?.ItemName ||
  item?.itemName ||
  item?.ItemName ||
  t("tables.unknownItem", "Không rõ món", "Unknown item");

const getOrderItemQty = (item) => Number(item?.quantity ?? item?.Quantity ?? 0);

const getOrderItemId = (item) => item?.orderItemId ?? item?.OrderItemId;

const Tables = () => {
  const [, forceUpdate] = useState(0);
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [keyword, setKeyword] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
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
      setError("");

      const [tableData, menuData] = await Promise.all([
        getAllTables(),
        getAllMenuItems(),
      ]);

      setTables(Array.isArray(tableData) ? tableData : tableData?.data || []);

      setMenuItems(
        (Array.isArray(menuData) ? menuData : menuData?.data || []).filter(
          (item) =>
            String(item?.status || item?.Status || "").toLowerCase() ===
            "available"
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          t(
            "tables.loadError",
            "Không thể tải dữ liệu bàn hoặc thực đơn.",
            "Unable to load table or menu data."
          )
      );
      setTables([]);
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentOrder = async (table) => {
    const tableId = table?.tableId ?? table?.id;

    if (!tableId) {
      setCurrentOrder(null);
      return;
    }

    try {
      setLoadingOrder(true);
      const data = await getCurrentOrderByTable(tableId);
      setCurrentOrder(data || null);
    } catch {
      setCurrentOrder(null);
    } finally {
      setLoadingOrder(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedTableInfo = useMemo(() => {
    if (!selectedTable) return null;

    return tables.find(
      (table) =>
        String(table?.tableId ?? table?.id) ===
        String(selectedTable?.tableId ?? selectedTable?.id)
    );
  }, [selectedTable, tables]);

  const hasOpenOrder = !!(
    currentOrder &&
    (currentOrder.orderId || currentOrder.OrderId)
  );

  const groupedTables = useMemo(() => {
    const groups = {
      "Tầng 1": [],
      "Tầng 2": [],
      "Tầng 3": [],
    };

    tables.forEach((table) => {
      const area = table?.area || "Tầng 1";

      if (!groups[area]) groups[area] = [];
      groups[area].push(table);
    });

    Object.keys(groups).forEach((key) => {
      groups[key] = groups[key].sort(
        (a, b) => Number(a?.tableId ?? 0) - Number(b?.tableId ?? 0)
      );
    });

    return groups;
  }, [tables]);

  const floorSummary = useMemo(() => {
    return floorOrder.map((floor) => {
      const floorTables = groupedTables[floor] || [];
      const occupied = floorTables.filter(
        (x) => String(x?.status || "").toLowerCase() === "occupied"
      ).length;

      return {
        floor,
        total: floorTables.length,
        occupied,
        available: floorTables.length - occupied,
      };
    });
  }, [groupedTables]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(menuItems.map((item) => getMenuCategoryName(item)))
    );

    return ["all", ...unique];
  }, [menuItems]);

  const filteredMenuItems = useMemo(() => {
    const lower = keyword.trim().toLowerCase();

    return menuItems.filter((item) => {
      const categoryName = getMenuCategoryName(item);

      const categoryOk =
        selectedCategory === "all" || categoryName === selectedCategory;

      const keywordOk =
        !lower ||
        getMenuItemName(item).toLowerCase().includes(lower) ||
        categoryName.toLowerCase().includes(lower);

      return categoryOk && keywordOk;
    });
  }, [menuItems, selectedCategory, keyword]);

  const handleSelectTable = async (table) => {
    setSelectedTable(table);
    setSelectedItems([]);
    setCurrentOrder(null);
    setError("");
    setMessage("");
    await loadCurrentOrder(table);
  };

  const handleAddItem = (item) => {
    const itemId = getMenuItemId(item);
    const itemName = getMenuItemName(item);
    const itemPrice = getMenuItemPrice(item);

    setSelectedItems((prev) => {
      const found = prev.find((x) => String(x.itemId) === String(itemId));

      if (found) {
        return prev.map((x) =>
          String(x.itemId) === String(itemId)
            ? { ...x, quantity: x.quantity + 1 }
            : x
        );
      }

      return [
        ...prev,
        {
          itemId,
          itemName,
          unitPrice: itemPrice,
          quantity: 1,
        },
      ];
    });
  };

  const handleIncrease = (itemId) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        String(item.itemId) === String(itemId)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const handleDecrease = (itemId) => {
    setSelectedItems((prev) =>
      prev
        .map((item) =>
          String(item.itemId) === String(itemId)
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalAmount = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) =>
        sum + Number(item.unitPrice || 0) * Number(item.quantity || 0),
      0
    );
  }, [selectedItems]);

  const handleSubmitOrder = async () => {
    if (!selectedTableInfo) {
      setError(
        t(
          "tables.selectTableFirst",
          "Vui lòng chọn bàn trước.",
          "Please select a table first."
        )
      );
      return;
    }

    if (selectedItems.length === 0) {
      setError(
        t(
          "tables.selectItemFirst",
          "Vui lòng chọn ít nhất một món.",
          "Please select at least one item."
        )
      );
      return;
    }

    try {
      setCreating(true);
      setError("");
      setMessage("");

      const payloadItems = selectedItems.map((item) => ({
        menuItemId: item.itemId,
        quantity: item.quantity,
      }));

      if (hasOpenOrder) {
        const orderId = currentOrder.orderId ?? currentOrder.OrderId;
        await addItemsToOrder(orderId, payloadItems);

        setMessage(
          t(
            "tables.addSuccess",
            "Đã thêm món vào đơn đang mở.",
            "Items added to the open order."
          )
        );
      } else {
        await createOrder({
          tableId: selectedTableInfo.tableId ?? selectedTableInfo.id,
          items: payloadItems,
        });

        setMessage(
          t(
            "tables.createSuccess",
            "Tạo đơn hàng thành công.",
            "Order created successfully."
          )
        );
      }

      setSelectedItems([]);
      await loadData();
      await loadCurrentOrder(selectedTableInfo);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          (hasOpenOrder
            ? t(
                "tables.addError",
                "Không thể thêm món vào đơn hiện tại.",
                "Unable to add items to the current order."
              )
            : t(
                "tables.createError",
                "Không thể tạo đơn hàng cho bàn.",
                "Unable to create order for this table."
              ))
      );
    } finally {
      setCreating(false);
    }
  };

  const currentOrderItems =
    currentOrder?.orderItems || currentOrder?.OrderItems || [];

  const renderTableCard = (table) => {
    const tableId = table?.tableId ?? table?.id;

    const rawTableName =
      table?.tableName ??
      table?.name ??
      `${t("tables.table", "Bàn", "Table")} ${tableId}`;

    const tableName = translateDynamicText(rawTableName);
    const capacity = table?.capacity ?? 0;
    const status = table?.status ?? "available";
    const area = table?.area ?? "";

    const isSelected =
      String(selectedTable?.tableId ?? selectedTable?.id) === String(tableId);

    const topGlow =
      String(status).toLowerCase() === "occupied"
        ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
        : "linear-gradient(90deg, #22c55e, #86efac)";

    return (
      <div className="col-md-6 col-lg-4" key={tableId}>
        <div
          className="p-3 h-100"
          style={{
            background: "var(--bg-card)",
            borderRadius: "22px",
            border: isSelected
              ? "1px solid var(--primary-color)"
              : "1px solid var(--border-main)",
            boxShadow: isSelected
              ? "0 0 0 3px color-mix(in srgb, var(--primary-color) 18%, transparent), 0 14px 30px rgba(0,0,0,0.08)"
              : "var(--shadow-main)",
            cursor: "pointer",
            transition: "all 0.25s ease",
            position: "relative",
            overflow: "hidden",
          }}
          onClick={() => handleSelectTable(table)}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              height: "5px",
              background: topGlow,
            }}
          />

          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <div className="fw-bold fs-4 theme-text-strong">{tableName}</div>
              <div className="small theme-text-secondary">
                {translateFloor(area)}
              </div>
            </div>

            <span className={`badge ${getStatusBadgeClass(status)}`}>
              {getStatusLabel(status)}
            </span>
          </div>

          <div className="mb-3">
            <div className="small theme-text-secondary">
              {t("tables.capacity", "Sức chứa", "Capacity")}
              <div className="fw-semibold fs-6 theme-text-primary">
                {capacity} {t("tables.guests", "khách", "guests")}
              </div>
            </div>
          </div>

          <button
            type="button"
            className={`btn btn-sm w-100 ${
              isSelected ? "btn-primary" : "btn-outline-info"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              handleSelectTable(table);
            }}
          >
            {isSelected
              ? t("tables.selectedTable", "Đã chọn bàn này", "Selected")
              : t("tables.chooseTable", "Chọn bàn", "Choose table")}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="container-fluid py-4 theme-text-primary">
      <div className="p-4" style={pageCardStyle}>
        <div className="mb-4">
          <h2 className="fw-bold mb-1 theme-text-strong">
            {t("tables.title", "Quản lý bàn", "Table Management")}
          </h2>
          <p className="mb-0 theme-text-secondary">
            {t(
              "tables.subtitle",
              "Chọn bàn theo tầng, thao tác nhanh như giao diện POS.",
              "Select tables by floor and operate quickly like a POS interface."
            )}
          </p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {loading ? (
          <div className="theme-text-secondary">
            {t("common.loading", "Đang tải...", "Loading...")}
          </div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-xl-7">
              <div className="row g-3 mb-4">
                {floorSummary.map((item) => (
                  <div className="col-md-4" key={item.floor}>
                    <div className="p-3 h-100" style={panelStyle}>
                      <div className="small theme-text-secondary mb-2">
                        {translateFloor(item.floor)}
                      </div>

                      <div className="d-flex justify-content-between align-items-end">
                        <div>
                          <div className="fs-2 fw-bold theme-text-strong">
                            {item.total}
                          </div>
                          <div className="small theme-text-secondary">
                            {t(
                              "tables.totalTables",
                              "Tổng số bàn",
                              "Total tables"
                            )}
                          </div>
                        </div>

                        <div className="text-end small">
                          <div className="text-warning">
                            {t("tables.occupied", "Đang dùng", "Occupied")}:{" "}
                            {item.occupied}
                          </div>
                          <div className="text-success">
                            {t("tables.available", "Trống", "Available")}:{" "}
                            {item.available}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-grid gap-4">
                {floorOrder.map((floor) => (
                  <div key={floor} className="p-3" style={floorPanelStyle}>
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <div
                          style={{
                            width: "12px",
                            height: "12px",
                            borderRadius: "999px",
                            background: "var(--primary-color)",
                            boxShadow:
                              "0 0 12px color-mix(in srgb, var(--primary-color) 40%, transparent)",
                          }}
                        />
                        <h4 className="fw-bold mb-0 theme-text-strong">
                          {translateFloor(floor)}
                        </h4>
                      </div>

                      <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                        {groupedTables[floor]?.length || 0}{" "}
                        {t("nav.tables", "bàn", "Tables")}
                      </span>
                    </div>

                    <div className="row g-3">
                      {(groupedTables[floor] || []).map(renderTableCard)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-xl-5">
              <div className="d-grid gap-3">
                <div className="p-3" style={panelStyle}>
                  <h4 className="fw-bold theme-text-strong mb-3">
                    {selectedTableInfo
                      ? translateDynamicText(
                          selectedTableInfo.tableName ||
                            selectedTableInfo.name ||
                            selectedTableInfo.tableId ||
                            ""
                        )
                      : t(
                          "tables.noTableSelected",
                          "Chưa chọn bàn",
                          "No table selected"
                        )}
                  </h4>

                  <div className="small theme-text-secondary">
                    {selectedTableInfo
                      ? `${t(
                          "common.area",
                          "Khu vực",
                          "Area"
                        )}: ${translateFloor(
                          selectedTableInfo.area || "-"
                        )} · ${t(
                          "tables.capacity",
                          "Sức chứa",
                          "Capacity"
                        )}: ${selectedTableInfo.capacity || 0} ${t(
                          "tables.guests",
                          "khách",
                          "guests"
                        )}`
                      : t(
                          "tables.chooseTableToStart",
                          "Bạn hãy chọn một bàn để bắt đầu tạo đơn.",
                          "Please choose a table to start creating an order."
                        )}
                  </div>

                  <div className="mt-3 p-3" style={infoBoxStyle}>
                    {loadingOrder ? (
                      <div className="theme-text-secondary">
                        {t(
                          "tables.loadingCurrentOrder",
                          "Đang tải đơn hiện tại...",
                          "Loading current order..."
                        )}
                      </div>
                    ) : hasOpenOrder ? (
                      <>
                        <div className="fw-semibold theme-text-strong mb-2">
                          {t(
                            "tables.openOrder",
                            "Đơn hiện tại đang mở",
                            "Current open order"
                          )}
                        </div>
                        <div className="small theme-text-secondary">
                          {t("tables.orderCode", "Mã đơn", "Order code")}: #
                          {currentOrder.orderId ?? currentOrder.OrderId}
                        </div>
                        <div className="small theme-text-secondary">
                          {t(
                            "tables.currentTotal",
                            "Tổng hiện tại",
                            "Current total"
                          )}
                          :{" "}
                          <span className="fw-semibold text-success">
                            {formatMoney(
                              currentOrder.totalAmount ??
                                currentOrder.TotalAmount ??
                                0
                            )}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="theme-text-secondary">
                        {t(
                          "tables.noOpenOrder",
                          "Bàn này chưa có đơn mở.",
                          "This table has no open order."
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3" style={panelStyle}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4 className="fw-bold mb-0 theme-text-strong">
                      {t("tables.chooseItems", "Chọn món", "Choose items")}
                    </h4>
                    <span className="badge bg-info-subtle text-info border border-info-subtle">
                      {filteredMenuItems.length}{" "}
                      {t("dashboard.item", "món", "items")}
                    </span>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-md-7">
                      <input
                        type="text"
                        className="form-control"
                        placeholder={t(
                          "tables.searchItemOrCategory",
                          "Tìm món theo tên hoặc danh mục...",
                          "Search by item name or category..."
                        )}
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        style={infoBoxStyle}
                      />
                    </div>

                    <div className="col-md-5">
                      <select
                        className="form-select"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        style={infoBoxStyle}
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category === "all"
                              ? t("common.all", "Tất cả", "All")
                              : translateDynamicText(category)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ ...scrollBoxStyle, maxHeight: "320px" }}>
                    <div className="row g-3">
                      {filteredMenuItems.map((item) => {
                        const itemId = getMenuItemId(item);
                        const itemName = translateDynamicText(
                          getMenuItemName(item)
                        );
                        const itemPrice = getMenuItemPrice(item);
                        const categoryName = translateDynamicText(
                          getMenuCategoryName(item)
                        );

                        return (
                          <div className="col-md-6" key={itemId}>
                            <div
                              className="p-3 h-100"
                              style={{
                                ...infoBoxStyle,
                                background:
                                  "color-mix(in srgb, var(--bg-card) 96%, white 4%)",
                              }}
                            >
                              <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                                <div className="fw-semibold theme-text-strong">
                                  {itemName}
                                </div>

                                <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle">
                                  {categoryName}
                                </span>
                              </div>

                              <div className="text-success fw-bold mb-3">
                                {formatMoney(itemPrice)}
                              </div>

                              <button
                                type="button"
                                className="btn btn-sm btn-info text-white w-100"
                                onClick={() => handleAddItem(item)}
                                disabled={!selectedTableInfo}
                              >
                                {t("tables.addItem", "Thêm món", "Add Item")}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-3" style={panelStyle}>
                  <h4 className="fw-bold theme-text-strong mb-3">
                    {t(
                      "tables.cartTitle",
                      "Giỏ món chuẩn bị tạo mới",
                      "New order cart"
                    )}
                  </h4>

                  {selectedItems.length === 0 ? (
                    <div className="theme-text-secondary">
                      {t(
                        "tables.noItemSelected",
                        "Chưa chọn món nào.",
                        "No items selected."
                      )}
                    </div>
                  ) : (
                    <div className="d-grid gap-2 mb-3">
                      {selectedItems.map((item) => (
                        <div
                          key={item.itemId}
                          className="d-flex justify-content-between align-items-center gap-3 p-3"
                          style={infoBoxStyle}
                        >
                          <div>
                            <div className="fw-semibold theme-text-strong">
                              {translateDynamicText(item.itemName)}
                            </div>
                            <div className="small theme-text-secondary">
                              {formatMoney(item.unitPrice)}
                            </div>
                          </div>

                          <div className="d-flex align-items-center gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => handleDecrease(item.itemId)}
                            >
                              -
                            </button>

                            <span className="fw-semibold px-2">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleIncrease(item.itemId)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="theme-text-secondary">
                      {t(
                        "tables.temporaryTotal",
                        "Tổng tạm tính",
                        "Temporary total"
                      )}
                    </div>
                    <div className="fs-3 fw-bold text-success">
                      {formatMoney(totalAmount)}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary w-100 py-3 fw-semibold"
                    disabled={
                      !selectedTableInfo ||
                      selectedItems.length === 0 ||
                      creating
                    }
                    onClick={handleSubmitOrder}
                  >
                    {creating
                      ? t("common.loading", "Đang xử lý...", "Processing...")
                      : hasOpenOrder
                      ? t(
                          "tables.addToCurrentOrder",
                          "Thêm món vào đơn hiện tại",
                          "Add items to current order"
                        )
                      : t(
                          "tables.createOrderForTable",
                          "Tạo đơn hàng cho bàn",
                          "Create order for table"
                        )}
                  </button>
                </div>

                {hasOpenOrder && (
                  <div className="p-3" style={panelStyle}>
                    <h4 className="fw-bold theme-text-strong mb-3">
                      {t(
                        "tables.currentOrderItems",
                        "Món trong đơn hiện tại",
                        "Current order items"
                      )}
                    </h4>

                    {currentOrderItems.length === 0 ? (
                      <div className="theme-text-secondary">
                        {t(
                          "tables.noCurrentOrderItems",
                          "Không có món trong đơn hiện tại.",
                          "No items in the current order."
                        )}
                      </div>
                    ) : (
                      <div style={{ ...scrollBoxStyle, maxHeight: "260px" }}>
                        <div className="d-grid gap-2">
                          {currentOrderItems.map((item, index) => (
                            <div
                              key={getOrderItemId(item) ?? index}
                              className="d-flex justify-content-between align-items-center p-3"
                              style={infoBoxStyle}
                            >
                              <div>
                                <div className="fw-semibold theme-text-strong">
                                  {translateDynamicText(getOrderItemName(item))}
                                </div>
                                <div className="small theme-text-secondary">
                                  {t("dashboard.quantitySold", "SL", "Qty")}:{" "}
                                  {getOrderItemQty(item)}
                                </div>
                              </div>

                              <div className="text-success fw-semibold">
                                {formatMoney(
                                  item?.lineTotal ?? item?.LineTotal ?? 0
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tables;