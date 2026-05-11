import { useEffect, useMemo, useState } from "react";
import * as promotionService from "../services/promotionService";
import i18n from "../i18n";

const isEn = () => i18n.language === "en";

const t = (key, vi = "", en = "") => {
  const value = i18n.t(key);
  if (value && value !== key) return value;
  return isEn() ? en || vi || key : vi || key;
};

const formatMoney = (value) => {
  const number = Number(value || 0);
  return isEn()
    ? `${number.toLocaleString("en-US")} VND`
    : `${number.toLocaleString("vi-VN")}đ`;
};

const translateDynamicText = (text) => {
  const value = String(text || "");
  if (!isEn()) return value;

  const map = {
    "Quản lý khuyến mãi": "Promotion Management",
    "Tạo và quản lý các chương trình ưu đãi": "Create and manage discount campaigns",
    "Tổng khuyến mãi": "Total promotions",
    "Đang hoạt động": "Active",
    "Tạm dừng": "Paused",
    "Hết hạn": "Expired",
    "Lịch sử dùng": "Usage history",
    "Tổng ưu đãi": "Total discount",
    "Tạo khuyến mãi": "Create promotion",
    "Tìm tên hoặc mã khuyến mãi...": "Search by promotion name or code...",
    "Tất cả": "All",
    "Giảm %": "Percent discount",
    "Giảm tiền": "Fixed discount",
    "Mua X tặng Y": "Buy X Get Y",
    "Voucher": "Voucher",
    "Sửa": "Edit",
    "Lịch sử": "History",
    "Loại": "Type",
    "Tối thiểu": "Minimum",
    "Giảm tối đa": "Max discount",
    "Giảm": "Discount",
    "Thời gian": "Period",
    "Lượt sử dụng": "Usage",
    "Còn lại": "Remaining",

    "Khuyến mãi test SQL": "SQL test promotion",
    "Giảm 10% để test dữ liệu SQL": "10% discount for SQL test data",
    "Khuyến mãi chào mừng": "Welcome promotion",
    "Giảm 10% cho hóa đơn đầu tiên": "10% off for first invoice",
    "Giảm 20K cho VIP": "20K off for VIP customers",
    "Giảm 20.000đ cho khách hàng thân thiết": "20,000 VND off for loyal customers",
    "Happy Hour 50%": "Happy Hour 50%",
    "Giảm 50% tất cả đồ uống từ 2PM - 5PM": "50% off all drinks from 2PM - 5PM",
    "Mua 2 tặng 1": "Buy 2 Get 1",
    "Mua 2 đồ uống bất kỳ, tặng 1 đồ uống miễn phí":
      "Buy any 2 drinks, get 1 free drink",
  };

  let result = value;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

const getFunction = (names) => {
  for (const name of names) {
    if (typeof promotionService?.[name] === "function") {
      return promotionService[name];
    }
  }
  return null;
};

const getPromotionId = (item) =>
  item?.promotionId ?? item?.PromotionId ?? item?.id ?? item?.Id;

const getPromotionCode = (item) =>
  item?.promotionCode ??
  item?.PromotionCode ??
  item?.code ??
  item?.Code ??
  item?.couponCode ??
  item?.CouponCode ??
  "-";

const getPromotionName = (item) =>
  item?.promotionName ??
  item?.PromotionName ??
  item?.name ??
  item?.Name ??
  item?.title ??
  item?.Title ??
  "-";

const getPromotionDescription = (item) =>
  item?.description ?? item?.Description ?? "";

const getPromotionType = (item) =>
  item?.promotionType ??
  item?.PromotionType ??
  item?.discountType ??
  item?.DiscountType ??
  item?.type ??
  item?.Type ??
  "";

const getPromotionStatus = (item) =>
  String(item?.status ?? item?.Status ?? "active").toLowerCase();

const getDiscountValue = (item) =>
  Number(
    item?.discountValue ??
      item?.DiscountValue ??
      item?.value ??
      item?.Value ??
      item?.discountAmount ??
      item?.DiscountAmount ??
      0
  );

const getMinOrderAmount = (item) =>
  Number(
    item?.minimumOrderAmount ??
      item?.MinimumOrderAmount ??
      item?.minOrderAmount ??
      item?.MinOrderAmount ??
      item?.minimumAmount ??
      item?.MinimumAmount ??
      0
  );

const getMaxDiscount = (item) =>
  Number(
    item?.maxDiscountAmount ??
      item?.MaxDiscountAmount ??
      item?.maxDiscount ??
      item?.MaxDiscount ??
      0
  );

const getStartDate = (item) =>
  item?.startDate ?? item?.StartDate ?? item?.fromDate ?? item?.FromDate ?? "";

const getEndDate = (item) =>
  item?.endDate ?? item?.EndDate ?? item?.toDate ?? item?.ToDate ?? "";

const getUsageLimit = (item) =>
  Number(item?.usageLimit ?? item?.UsageLimit ?? item?.limit ?? item?.Limit ?? 0);

const getUsedCount = (item) =>
  Number(item?.usedCount ?? item?.UsedCount ?? item?.usageCount ?? item?.UsageCount ?? 0);

const getRemainingCount = (item) => {
  const limit = getUsageLimit(item);
  const used = getUsedCount(item);
  if (!limit) return 0;
  return Math.max(0, limit - used);
};

const getBuyQuantity = (item) =>
  Number(item?.buyQuantity ?? item?.BuyQuantity ?? item?.buyX ?? item?.BuyX ?? 0);

const getGiftQuantity = (item) =>
  Number(item?.giftQuantity ?? item?.GiftQuantity ?? item?.getY ?? item?.GetY ?? 0);

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  return d.toLocaleDateString(isEn() ? "en-US" : "vi-VN");
};

const normalizeType = (type) => {
  const s = String(type || "").toLowerCase();

  if (s.includes("percent") || s.includes("%")) return "percent";
  if (s.includes("amount") || s.includes("fixed") || s.includes("money") || s.includes("tiền"))
    return "amount";
  if (s.includes("buy") || s.includes("mua")) return "buyxgety";
  if (s.includes("voucher")) return "voucher";

  return s || "percent";
};

const getTypeLabel = (type) => {
  const normalized = normalizeType(type);

  if (normalized === "percent") return t("promotion.percent", "Giảm %", "Percent discount");
  if (normalized === "amount") return t("promotion.amount", "Giảm tiền", "Fixed discount");
  if (normalized === "buyxgety") return t("promotion.buyxgety", "Mua X tặng Y", "Buy X Get Y");
  if (normalized === "voucher") return t("promotion.voucher", "Voucher", "Voucher");

  return translateDynamicText(type);
};

const getStatusLabel = (status) => {
  const s = String(status || "").toLowerCase();

  if (s === "active" || s === "hoatdong" || s === "đang hoạt động") {
    return t("promotion.active", "Đang hoạt động", "Active");
  }

  if (s === "paused" || s === "inactive" || s === "tam_dung" || s === "tạm dừng") {
    return t("promotion.paused", "Tạm dừng", "Paused");
  }

  if (s === "expired" || s === "het_han" || s === "hết hạn") {
    return t("promotion.expired", "Hết hạn", "Expired");
  }

  return translateDynamicText(status);
};

const getStatusClass = (status) => {
  const s = String(status || "").toLowerCase();

  if (s === "active" || s === "hoatdong" || s === "đang hoạt động") {
    return "promotion-status promotion-status-active";
  }

  if (s === "paused" || s === "inactive" || s === "tam_dung" || s === "tạm dừng") {
    return "promotion-status promotion-status-paused";
  }

  return "promotion-status promotion-status-expired";
};

const getDiscountDisplay = (item) => {
  const type = normalizeType(getPromotionType(item));
  const value = getDiscountValue(item);

  if (type === "percent") return `-${value}%`;
  if (type === "amount") return `-${formatMoney(value)}`;
  if (type === "buyxgety") {
    const buy = getBuyQuantity(item) || 2;
    const gift = getGiftQuantity(item) || 1;
    return isEn() ? `Buy ${buy} Get ${gift}` : `Mua ${buy} Tặng ${gift}`;
  }

  return translateDynamicText(getPromotionName(item));
};

const Promotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState(null);

  const getPromotionsFn = getFunction([
    "getPromotions",
    "getAllPromotions",
    "getPromotionList",
    "fetchPromotions",
  ]);

  const updatePromotionFn = getFunction([
    "updatePromotion",
    "updatePromotionStatus",
    "editPromotion",
  ]);

  const loadPromotions = async () => {
    try {
      setLoading(true);

      if (!getPromotionsFn) {
        setPromotions([]);
        return;
      }

      const data = await getPromotionsFn();
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setPromotions(normalized);
    } catch (error) {
      console.error("Load promotions failed:", error);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPromotions();
  }, []);

  const filteredPromotions = useMemo(() => {
    const text = keyword.trim().toLowerCase();

    return promotions.filter((item) => {
      const code = getPromotionCode(item).toLowerCase();
      const name = getPromotionName(item).toLowerCase();
      const desc = getPromotionDescription(item).toLowerCase();
      const status = getPromotionStatus(item);
      const type = normalizeType(getPromotionType(item));

      const matchText =
        !text ||
        code.includes(text) ||
        name.includes(text) ||
        desc.includes(text) ||
        translateDynamicText(name).toLowerCase().includes(text) ||
        translateDynamicText(desc).toLowerCase().includes(text);

      const matchStatus = statusFilter === "all" || status === statusFilter;
      const matchType = typeFilter === "all" || type === typeFilter;

      return matchText && matchStatus && matchType;
    });
  }, [promotions, keyword, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const total = promotions.length;

    const active = promotions.filter((item) => {
      const s = getPromotionStatus(item);
      return s === "active" || s === "hoatdong" || s === "đang hoạt động";
    }).length;

    const usage = promotions.reduce((sum, item) => sum + getUsedCount(item), 0);

    const discount = promotions.reduce((sum, item) => {
      const type = normalizeType(getPromotionType(item));
      if (type === "amount") return sum + getDiscountValue(item) * getUsedCount(item);
      if (type === "percent") return sum + getMaxDiscount(item) * getUsedCount(item);
      return sum;
    }, 0);

    return { total, active, usage, discount };
  }, [promotions]);

  const handleOpenEdit = (item) => {
    setSelectedPromotion(item);
    setShowEditModal(true);
  };

  const handleOpenHistory = (item) => {
    setSelectedPromotion(item);
    setShowHistoryModal(true);
  };

  const handleToggleStatus = async (item) => {
    try {
      if (!updatePromotionFn) return;

      const id = getPromotionId(item);
      const current = getPromotionStatus(item);
      const next = current === "active" ? "paused" : "active";

      await updatePromotionFn(id, {
        ...item,
        status: next,
      });

      await loadPromotions();
    } catch (error) {
      console.error("Update promotion status failed:", error);
    }
  };

  const filtersStatus = [
    ["all", t("common.all", "Tất cả", "All")],
    ["active", t("promotion.active", "Đang hoạt động", "Active")],
    ["paused", t("promotion.paused", "Tạm dừng", "Paused")],
    ["expired", t("promotion.expired", "Hết hạn", "Expired")],
  ];

  const filtersType = [
    ["all", t("common.all", "Tất cả", "All")],
    ["percent", t("promotion.percentShort", "Giảm %", "Percent")],
    ["amount", t("promotion.amountShort", "Giảm tiền", "Fixed")],
    ["buyxgety", t("promotion.buyxgety", "Mua X tặng Y", "Buy X Get Y")],
    ["voucher", t("promotion.voucher", "Voucher", "Voucher")],
  ];

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .promotion-page-card {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 28px;
            box-shadow: var(--shadow-main);
            color: var(--text-main);
            padding: 1.5rem;
          }

          .promotion-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 850;
            margin-bottom: 0.2rem;
          }

          .promotion-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .promotion-primary-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            padding: 0.72rem 1.05rem;
            font-weight: 850;
          }

          .promotion-primary-btn:hover {
            filter: brightness(0.96);
          }

          .promotion-stat-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            min-height: 112px;
          }

          .promotion-stat-label {
            color: var(--text-secondary);
            font-size: 0.92rem;
            font-weight: 650;
            margin-bottom: 0.35rem;
          }

          .promotion-stat-value {
            color: var(--text-strong);
            font-size: 2.15rem;
            font-weight: 850;
            line-height: 1.1;
          }

          .promotion-stat-success {
            color: #16a34a;
          }

          .promotion-stat-info {
            color: #22d3ee;
          }

          .promotion-stat-warning {
            color: #facc15;
          }

          .promotion-filter-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 0.85rem;
            box-shadow: var(--shadow-main);
          }

          .promotion-input {
            width: 100%;
            min-height: 44px;
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            border-radius: 14px;
            color: var(--text-main);
            padding: 0.55rem 0.78rem;
            outline: none;
          }

          .promotion-input::placeholder {
            color: var(--text-muted);
            opacity: 1;
          }

          .promotion-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent);
          }

          .promotion-chip {
            border: 1px solid var(--border-soft);
            background: var(--bg-card);
            color: var(--text-main);
            border-radius: 999px;
            padding: 0.42rem 0.7rem;
            font-size: 0.86rem;
            font-weight: 800;
          }

          .promotion-chip-active {
            background: var(--primary-color);
            color: var(--text-on-primary);
            border-color: var(--primary-color);
          }

          .promotion-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 22px;
            box-shadow: var(--shadow-main);
            padding: 1rem;
            height: 100%;
          }

          .promotion-code {
            color: var(--text-strong);
            font-size: 1.35rem;
            font-weight: 900;
            margin-bottom: 0.8rem;
          }

          .promotion-name {
            color: var(--text-strong);
            font-weight: 850;
            margin-bottom: 0.3rem;
          }

          .promotion-desc {
            color: var(--text-secondary);
            font-size: 0.9rem;
            min-height: 40px;
          }

          .promotion-discount-box {
            background: color-mix(in srgb, var(--text-muted) 26%, var(--bg-input));
            border: 1px solid var(--border-soft);
            border-radius: 16px;
            padding: 1.2rem;
            text-align: center;
            color: #22d3ee;
            font-size: 2rem;
            font-weight: 950;
            margin: 1rem 0;
          }

          .promotion-meta {
            color: var(--text-main);
            font-size: 0.9rem;
            margin-bottom: 0.22rem;
          }

          .promotion-meta span {
            color: var(--text-secondary);
          }

          .promotion-progress {
            height: 7px;
            border-radius: 999px;
            background: color-mix(in srgb, var(--bg-input) 84%, white 16%);
            overflow: hidden;
            margin: 0.8rem 0;
          }

          .promotion-progress-bar {
            height: 100%;
            border-radius: 999px;
            background: #facc15;
          }

          .promotion-status {
            border-radius: 999px;
            padding: 0.32rem 0.68rem;
            font-size: 0.78rem;
            font-weight: 850;
          }

          .promotion-status-active {
            color: #16a34a;
            background: color-mix(in srgb, #22c55e 14%, transparent);
            border: 1px solid color-mix(in srgb, #22c55e 35%, transparent);
          }

          .promotion-status-paused {
            color: #f59e0b;
            background: color-mix(in srgb, #f59e0b 14%, transparent);
            border: 1px solid color-mix(in srgb, #f59e0b 35%, transparent);
          }

          .promotion-status-expired {
            color: #ef4444;
            background: color-mix(in srgb, #ef4444 14%, transparent);
            border: 1px solid color-mix(in srgb, #ef4444 35%, transparent);
          }

          .promotion-action-btn {
            min-height: 42px;
            border-radius: 14px;
            font-weight: 850;
          }

          .promotion-outline-btn {
            border: 1px solid var(--primary-color);
            color: var(--primary-color);
            background: transparent;
          }

          .promotion-outline-btn:hover {
            background: color-mix(in srgb, var(--primary-color) 12%, transparent);
          }

          .promotion-secondary-btn {
            border: 1px solid var(--border-soft);
            color: var(--text-main);
            background: var(--bg-card);
          }

          .promotion-secondary-btn:hover {
            border-color: var(--primary-color);
            color: var(--primary-color);
          }

          .promotion-toggle {
            width: 28px;
            height: 14px;
            border-radius: 999px;
            border: 1px solid var(--border-soft);
            background: var(--bg-input);
            cursor: pointer;
          }

          .promotion-toggle-active {
            background: var(--primary-color);
            border-color: var(--primary-color);
          }

          .promotion-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.55);
            z-index: 1050;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1rem;
          }

          .promotion-modal {
            width: min(620px, 100%);
            background: var(--bg-card);
            color: var(--text-main);
            border: 1px solid var(--border-main);
            border-radius: 24px;
            box-shadow: 0 30px 80px rgba(0,0,0,0.35);
            overflow: hidden;
          }

          .promotion-modal-header {
            padding: 1rem 1.15rem;
            border-bottom: 1px solid var(--border-main);
            display: flex;
            align-items: center;
            justify-content: space-between;
          }

          .promotion-modal-title {
            color: var(--text-strong);
            font-size: 1.25rem;
            font-weight: 850;
            margin: 0;
          }

          .promotion-modal-body {
            padding: 1.15rem;
          }

          .promotion-modal-footer {
            padding: 1rem 1.15rem;
            border-top: 1px solid var(--border-main);
            display: flex;
            justify-content: flex-end;
            gap: 0.75rem;
          }

          .promotion-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }
        `}
      </style>

      <div className="promotion-page-card">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <h2 className="promotion-title">
              {t("promotion.title", "Quản lý khuyến mãi", "Promotion Management")}
            </h2>
            <p className="promotion-subtitle">
              {t(
                "promotion.subtitle",
                "Tạo và quản lý các chương trình ưu đãi",
                "Create and manage discount campaigns"
              )}
            </p>
          </div>

          <button type="button" className="promotion-primary-btn">
            + {t("promotion.create", "Tạo khuyến mãi", "Create promotion")}
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-xl-3">
            <div className="promotion-stat-card">
              <div className="promotion-stat-label">
                {t("promotion.total", "Tổng khuyến mãi", "Total promotions")}
              </div>
              <div className="promotion-stat-value">{stats.total}</div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="promotion-stat-card">
              <div className="promotion-stat-label">
                {t("promotion.active", "Đang hoạt động", "Active")}
              </div>
              <div className="promotion-stat-value promotion-stat-success">
                {stats.active}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="promotion-stat-card">
              <div className="promotion-stat-label">
                {t("promotion.usageHistory", "Lịch sử dùng", "Usage history")}
              </div>
              <div className="promotion-stat-value promotion-stat-info">
                {stats.usage}
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-xl-3">
            <div className="promotion-stat-card">
              <div className="promotion-stat-label">
                {t("promotion.totalDiscount", "Tổng ưu đãi", "Total discount")}
              </div>
              <div className="promotion-stat-value promotion-stat-warning">
                {formatMoney(stats.discount)}
              </div>
            </div>
          </div>
        </div>

        <div className="promotion-filter-card mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-xl-4">
              <input
                className="promotion-input"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t(
                  "promotion.searchPlaceholder",
                  "Tìm tên hoặc mã khuyến mãi...",
                  "Search by promotion name or code..."
                )}
              />
            </div>

            <div className="col-12 col-xl-4">
              <div className="d-flex flex-wrap gap-2">
                {filtersStatus.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={`promotion-chip ${
                      statusFilter === value ? "promotion-chip-active" : ""
                    }`}
                    onClick={() => setStatusFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-12 col-xl-4">
              <div className="d-flex flex-wrap gap-2 justify-content-xl-end">
                {filtersType.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={`promotion-chip ${
                      typeFilter === value ? "promotion-chip-active" : ""
                    }`}
                    onClick={() => setTypeFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="promotion-empty">
            {t("common.loading", "Đang tải...", "Loading...")}
          </div>
        ) : filteredPromotions.length === 0 ? (
          <div className="promotion-empty">
            {t("common.noData", "Không có dữ liệu phù hợp.", "No matching data.")}
          </div>
        ) : (
          <div className="row g-4">
            {filteredPromotions.map((item) => {
              const id = getPromotionId(item);
              const code = getPromotionCode(item);
              const name = translateDynamicText(getPromotionName(item));
              const desc = translateDynamicText(getPromotionDescription(item));
              const type = getPromotionType(item);
              const status = getPromotionStatus(item);
              const minAmount = getMinOrderAmount(item);
              const maxDiscount = getMaxDiscount(item);
              const startDate = getStartDate(item);
              const endDate = getEndDate(item);
              const used = getUsedCount(item);
              const limit = getUsageLimit(item);
              const remaining = getRemainingCount(item);
              const progress = limit ? Math.min(100, (used / limit) * 100) : 0;

              return (
                <div className="col-12 col-md-6 col-xl-3" key={id}>
                  <div className="promotion-card">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="promotion-code">{code}</div>

                      <button
                        type="button"
                        className={`promotion-toggle ${
                          status === "active" ? "promotion-toggle-active" : ""
                        }`}
                        onClick={() => handleToggleStatus(item)}
                        title={getStatusLabel(status)}
                      />
                    </div>

                    <div className="promotion-name">{name}</div>
                    <div className="promotion-desc">{desc}</div>

                    <div className="promotion-discount-box">
                      {getDiscountDisplay(item)}
                    </div>

                    <div className="promotion-meta">
                      <span>{t("promotion.type", "Loại", "Type")}:</span>{" "}
                      <strong>{getTypeLabel(type)}</strong>
                    </div>

                    <div className="promotion-meta">
                      <span>{t("promotion.minimum", "Tối thiểu", "Minimum")}:</span>{" "}
                      <strong>{formatMoney(minAmount)}</strong>
                    </div>

                    {normalizeType(type) === "percent" && (
                      <div className="promotion-meta">
                        <span>
                          {t("promotion.maxDiscount", "Giảm tối đa", "Max discount")}:
                        </span>{" "}
                        <strong>{formatMoney(maxDiscount)}</strong>
                      </div>
                    )}

                    {normalizeType(type) === "amount" && (
                      <div className="promotion-meta">
                        <span>{t("promotion.discount", "Giảm", "Discount")}:</span>{" "}
                        <strong>{formatMoney(getDiscountValue(item))}</strong>
                      </div>
                    )}

                    {normalizeType(type) === "buyxgety" && (
                      <div className="promotion-meta">
                        <span>{t("promotion.buyGift", "Mua tặng", "Buy gift")}:</span>{" "}
                        <strong>
                          {isEn()
                            ? `${getBuyQuantity(item) || 2} buy - ${getGiftQuantity(item) || 1} gift`
                            : `${getBuyQuantity(item) || 2} mua - ${getGiftQuantity(item) || 1} tặng`}
                        </strong>
                      </div>
                    )}

                    <div className="promotion-meta">
                      <span>{t("promotion.period", "Thời gian", "Period")}:</span>{" "}
                      <strong>
                        {formatDate(startDate)} - {formatDate(endDate)}
                      </strong>
                    </div>

                    <div className="promotion-meta">
                      <span>{t("promotion.usage", "Lượt sử dụng", "Usage")}:</span>{" "}
                      <strong>
                        {used}/{limit || 0}
                      </strong>
                    </div>

                    <div className="promotion-meta">
                      <span>{t("promotion.remaining", "Còn lại", "Remaining")}:</span>{" "}
                      <strong>{remaining}</strong>
                    </div>

                    <div className="promotion-progress">
                      <div
                        className="promotion-progress-bar"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="mb-3">
                      <span className={getStatusClass(status)}>
                        {getStatusLabel(status)}
                      </span>
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <button
                          type="button"
                          className="promotion-action-btn promotion-outline-btn w-100"
                          onClick={() => handleOpenEdit(item)}
                        >
                          {t("common.edit", "Sửa", "Edit")}
                        </button>
                      </div>

                      <div className="col-6">
                        <button
                          type="button"
                          className="promotion-action-btn promotion-secondary-btn w-100"
                          onClick={() => handleOpenHistory(item)}
                        >
                          {t("common.history", "Lịch sử", "History")}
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

      {showEditModal && (
        <div className="promotion-modal-backdrop">
          <div className="promotion-modal">
            <div className="promotion-modal-header">
              <h4 className="promotion-modal-title">
                {t("promotion.editPromotion", "Sửa khuyến mãi", "Edit promotion")}
              </h4>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowEditModal(false)}
              >
                ×
              </button>
            </div>

            <div className="promotion-modal-body">
              <div className="promotion-meta">
                <span>{t("promotion.code", "Mã", "Code")}:</span>{" "}
                <strong>{getPromotionCode(selectedPromotion)}</strong>
              </div>

              <div className="promotion-meta">
                <span>{t("promotion.name", "Tên", "Name")}:</span>{" "}
                <strong>{translateDynamicText(getPromotionName(selectedPromotion))}</strong>
              </div>

              <div className="promotion-empty">
                {t(
                  "promotion.editComingSoon",
                  "Form sửa chi tiết sẽ được kết nối sau.",
                  "Detailed edit form will be connected later."
                )}
              </div>
            </div>

            <div className="promotion-modal-footer">
              <button
                type="button"
                className="promotion-primary-btn"
                onClick={() => setShowEditModal(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {showHistoryModal && (
        <div className="promotion-modal-backdrop">
          <div className="promotion-modal">
            <div className="promotion-modal-header">
              <h4 className="promotion-modal-title">
                {t("common.history", "Lịch sử", "History")} -{" "}
                {getPromotionCode(selectedPromotion)}
              </h4>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowHistoryModal(false)}
              >
                ×
              </button>
            </div>

            <div className="promotion-modal-body">
              <div className="promotion-empty">
                {t(
                  "promotion.historyComingSoon",
                  "Lịch sử sử dụng khuyến mãi sẽ được kết nối sau.",
                  "Promotion usage history will be connected later."
                )}
              </div>
            </div>

            <div className="promotion-modal-footer">
              <button
                type="button"
                className="promotion-primary-btn"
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
};

export default Promotions;