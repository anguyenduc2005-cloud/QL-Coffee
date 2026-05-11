import { useEffect, useMemo, useState } from "react";
import {
  getAllInvoices,
  createInvoice,
  payInvoice,
} from "../services/invoiceService";
import { getOrders } from "../services/orderService";
import * as promotionService from "../services/promotionService";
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
    "Bàn": "Table",
    "Tầng": "Floor",
    "Hóa đơn": "Invoice",
    "Đơn hàng": "Order",
    "Đơn": "Order",
    "Đã thanh toán": "Paid",
    "Chờ thanh toán": "Pending",
    "Chờ xử lý": "Pending",
    "Hoàn tất": "Completed",
    "Đã hủy": "Cancelled",
    "Tiền mặt": "Cash",
    "Chuyển khoản": "Bank transfer",
    "Thẻ": "Card",
  };

  let result = value;
  Object.entries(map).forEach(([vi, en]) => {
    result = result.replaceAll(vi, en);
  });

  return result;
};

function formatCurrency(value) {
  const number = Number(value || 0);
  return isEn()
    ? `${number.toLocaleString("en-US")} VND`
    : `${number.toLocaleString("vi-VN")} đ`;
}

function getInvoiceStatusBadge(status) {
  const s = String(status || "").toLowerCase();

  if (s === "paid" || s === "completed" || s === "done") {
    return (
      <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle">
        {t("bills.paid", "Đã thanh toán", "Paid")}
      </span>
    );
  }

  if (s === "pending" || s === "unpaid") {
    return (
      <span className="badge rounded-pill bg-warning-subtle text-warning border border-warning-subtle">
        {t("bills.pending", "Chờ thanh toán", "Pending")}
      </span>
    );
  }

  if (s === "cancelled" || s === "canceled") {
    return (
      <span className="badge rounded-pill bg-danger-subtle text-danger border border-danger-subtle">
        {t("bills.cancelled", "Đã hủy", "Cancelled")}
      </span>
    );
  }

  return (
    <span className="badge rounded-pill bg-secondary-subtle text-secondary border border-secondary-subtle">
      {status || t("common.unknown", "Không rõ", "Unknown")}
    </span>
  );
}

function getPaymentMethodText(method) {
  const m = String(method || "").toLowerCase();

  if (m === "cash") return t("common.cash", "Tiền mặt", "Cash");
  if (m === "bank_transfer" || m === "bank") {
    return t("common.bankTransfer", "Chuyển khoản", "Bank transfer");
  }
  if (m === "card") return t("common.card", "Thẻ", "Card");

  return method || "--";
}

function resolveFunction(candidates, modules) {
  for (const module of modules) {
    for (const key of candidates) {
      if (typeof module?.[key] === "function") return module[key];
      if (typeof module?.default?.[key] === "function") return module.default[key];
    }
  }
  return null;
}

function getPromotionStatus(promotion) {
  const raw =
    promotion.status ??
    promotion.Status ??
    promotion.isActive ??
    promotion.IsActive ??
    promotion.active ??
    promotion.Active ??
    true;

  if (typeof raw === "boolean") return raw ? "active" : "inactive";

  const text = String(raw || "").toLowerCase();
  if (
    text === "true" ||
    text === "1" ||
    text === "active" ||
    text === "hoạt động"
  ) {
    return "active";
  }

  return text || "active";
}

function getPromotionLabel(promotion) {
  const id =
    promotion.promotionId ??
    promotion.PromotionId ??
    promotion.id ??
    promotion.Id;

  const code =
    promotion.code ??
    promotion.Code ??
    promotion.promotionCode ??
    promotion.PromotionCode;

  const name =
    promotion.name ??
    promotion.Name ??
    promotion.promotionName ??
    promotion.PromotionName ??
    promotion.title ??
    promotion.Title;

  const discountValue =
    promotion.discountValue ??
    promotion.DiscountValue ??
    promotion.value ??
    promotion.Value ??
    0;

  const discountType =
    promotion.discountType ??
    promotion.DiscountType ??
    promotion.promotionType ??
    promotion.PromotionType ??
    "";

  const type = String(discountType || "").toLowerCase();

  let discountText = "";

  if (
    type.includes("percent") ||
    type.includes("percentage") ||
    type.includes("%")
  ) {
    discountText = isEn()
      ? `Discount ${Number(discountValue || 0).toLocaleString("en-US")}%`
      : `Giảm ${Number(discountValue || 0).toLocaleString("vi-VN")}%`;
  } else if (
    type.includes("amount") ||
    type.includes("fixed") ||
    type.includes("money") ||
    type.includes("cash") ||
    type.includes("voucher")
  ) {
    discountText = isEn()
      ? `Discount ${Number(discountValue || 0).toLocaleString("en-US")} VND`
      : `Giảm ${Number(discountValue || 0).toLocaleString("vi-VN")} đ`;
  } else if (Number(discountValue || 0) > 0) {
    discountText = isEn()
      ? `Discount ${Number(discountValue || 0).toLocaleString("en-US")}`
      : `Giảm ${Number(discountValue || 0).toLocaleString("vi-VN")}`;
  }

  const mainText =
    code && name ? `${code} - ${name}` : code || name || `Voucher #${id}`;

  return discountText ? `${mainText} (${discountText})` : mainText;
}

function getPromotionId(promotion) {
  return promotion.promotionId ?? promotion.PromotionId ?? promotion.id ?? promotion.Id;
}

function getPromotionDiscountPreview(promotion, totalAmount) {
  if (!promotion || !totalAmount) {
    return {
      discountAmount: 0,
      finalAmount: Number(totalAmount || 0),
      reason: "",
    };
  }

  const originalAmount = Number(totalAmount || 0);

  const promotionType = String(
    promotion.promotionType ??
      promotion.PromotionType ??
      promotion.discountType ??
      promotion.DiscountType ??
      ""
  ).toLowerCase();

  const discountValue = Number(
    promotion.discountValue ?? promotion.DiscountValue ?? promotion.value ?? 0
  );

  const minOrderValue = Number(
    promotion.minOrderValue ?? promotion.MinOrderValue ?? 0
  );

  const maxDiscountValue = Number(
    promotion.maxDiscountValue ?? promotion.MaxDiscountValue ?? 0
  );

  if (minOrderValue > 0 && originalAmount < minOrderValue) {
    return {
      discountAmount: 0,
      finalAmount: originalAmount,
      reason: isEn()
        ? `The invoice must be at least ${formatCurrency(
            minOrderValue
          )} to apply this voucher.`
        : `Hóa đơn cần tối thiểu ${formatCurrency(
            minOrderValue
          )} để áp dụng voucher này.`,
    };
  }

  let discountAmount = 0;

  if (promotionType === "percent" || promotionType.includes("percent")) {
    discountAmount = (originalAmount * discountValue) / 100;

    if (maxDiscountValue > 0) {
      discountAmount = Math.min(discountAmount, maxDiscountValue);
    }
  } else if (
    promotionType === "amount" ||
    promotionType === "voucher" ||
    promotionType.includes("amount") ||
    promotionType.includes("fixed")
  ) {
    discountAmount = discountValue;
  }

  discountAmount = Math.max(0, Math.min(discountAmount, originalAmount));

  return {
    discountAmount,
    finalAmount: Math.max(0, originalAmount - discountAmount),
    reason: "",
  };
}

export default function Bills() {
  const [, forceUpdate] = useState(0);

  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [promotions, setPromotions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState(false);

  const [message, setMessage] = useState("");

  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [selectedVoucherId, setSelectedVoucherId] = useState("");

  const getPromotionsFn = resolveFunction(
    ["getPromotions", "getAllPromotions", "getPromotionList", "fetchPromotions"],
    [promotionService]
  );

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

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const invoicePromise = getAllInvoices();
      const orderPromise = getOrders();
      const promotionPromise = getPromotionsFn
        ? getPromotionsFn()
        : Promise.resolve([]);

      const [invoiceRes, orderRes, promotionRes] = await Promise.all([
        invoicePromise,
        orderPromise,
        promotionPromise,
      ]);

      const invoiceData = Array.isArray(invoiceRes)
        ? invoiceRes
        : Array.isArray(invoiceRes?.data)
        ? invoiceRes.data
        : [];

      const orderData = Array.isArray(orderRes)
        ? orderRes
        : Array.isArray(orderRes?.data)
        ? orderRes.data
        : [];

      const promotionData = Array.isArray(promotionRes)
        ? promotionRes
        : Array.isArray(promotionRes?.data)
        ? promotionRes.data
        : [];

      setInvoices(invoiceData);
      setOrders(orderData);
      setPromotions(promotionData);
    } catch (error) {
      console.error("Lỗi tải dữ liệu hóa đơn:", error);
      setInvoices([]);
      setOrders([]);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const normalizedOrders = useMemo(() => {
    return (orders || []).map((order) => ({
      id: order.orderId ?? order.OrderId ?? order.id ?? order.Id,
      tableName:
        order.tableName ??
        order.TableName ??
        order.table?.tableName ??
        order.table?.name ??
        `${t("tables.table", "Bàn", "Table")} ${order.tableId ?? order.TableId ?? ""}`,
      status: order.status ?? order.Status ?? "pending",
      totalAmount: order.totalAmount ?? order.TotalAmount ?? order.total ?? 0,
    }));
  }, [orders, i18n.language]);

  const normalizedInvoices = useMemo(() => {
    return (invoices || []).map((invoice) => ({
      id: invoice.invoiceId ?? invoice.InvoiceId ?? invoice.id ?? invoice.Id,
      orderId:
        invoice.orderId ??
        invoice.OrderId ??
        invoice.order?.orderId ??
        invoice.order?.id,
      tableName:
        invoice.tableName ??
        invoice.TableName ??
        invoice.order?.tableName ??
        invoice.order?.table?.tableName ??
        invoice.order?.table?.name ??
        `${t("tables.table", "Bàn", "Table")} ${invoice.tableId ?? invoice.TableId ?? ""}`,
      totalAmount: invoice.totalAmount ?? invoice.TotalAmount ?? invoice.total ?? 0,
      status: invoice.status ?? invoice.Status ?? "pending",
      paymentMethod:
        invoice.paymentMethod ??
        invoice.PaymentMethod ??
        invoice.method ??
        "--",
    }));
  }, [invoices, i18n.language]);

  const normalizedPromotions = useMemo(() => {
    return (promotions || []).map((promotion) => {
      const id = getPromotionId(promotion);

      return {
        ...promotion,
        id,
        name: getPromotionLabel(promotion),
        status: getPromotionStatus(promotion),
      };
    });
  }, [promotions, i18n.language]);

  const availableOrders = useMemo(() => {
    const existingInvoiceOrderIds = new Set(
      normalizedInvoices
        .filter((invoice) => {
          const s = String(invoice.status || "").toLowerCase();
          return s !== "cancelled" && s !== "canceled";
        })
        .map((invoice) => String(invoice.orderId))
    );

    return normalizedOrders.filter(
      (order) => order.id && !existingInvoiceOrderIds.has(String(order.id))
    );
  }, [normalizedOrders, normalizedInvoices]);

  const selectedInvoice = useMemo(() => {
    return normalizedInvoices.find(
      (invoice) => String(invoice.id) === String(selectedInvoiceId)
    );
  }, [normalizedInvoices, selectedInvoiceId]);

  const selectedPromotion = useMemo(() => {
    if (!selectedVoucherId) return null;

    return normalizedPromotions.find(
      (promotion) => String(promotion.id) === String(selectedVoucherId)
    );
  }, [normalizedPromotions, selectedVoucherId]);

  const paymentPreview = useMemo(() => {
    return getPromotionDiscountPreview(
      selectedPromotion,
      selectedInvoice?.totalAmount || 0
    );
  }, [selectedPromotion, selectedInvoice, i18n.language]);

  const unpaidInvoices = useMemo(() => {
    return normalizedInvoices.filter((invoice) => {
      const s = String(invoice.status || "").toLowerCase();
      return s !== "paid" && s !== "completed" && s !== "done";
    });
  }, [normalizedInvoices]);

  const handleCreateInvoice = async () => {
    if (!selectedOrderId) {
      alert(t("bills.chooseOrderAlert", "Vui lòng chọn đơn hàng.", "Please select an order."));
      return;
    }

    try {
      setCreating(true);
      setMessage("");

      await createInvoice(Number(selectedOrderId));

      setMessage(
        isEn()
          ? `Invoice created successfully from order #${selectedOrderId}.`
          : `${t("bills.createSuccess", "Tạo hóa đơn từ đơn hàng", "Create invoice from order")} #${selectedOrderId} ${t(
              "common.success",
              "thành công",
              "successfully"
            )}.`
      );

      setSelectedOrderId("");
      await loadData();
    } catch (error) {
      console.error("Lỗi tạo hóa đơn:", error);
      alert(
        error?.response?.data?.message ||
          t("bills.createError", "Không thể tạo hóa đơn.", "Unable to create invoice.")
      );
    } finally {
      setCreating(false);
    }
  };

  const handlePayInvoice = async () => {
    if (!selectedInvoiceId) {
      alert(
        t(
          "bills.chooseInvoiceToPay",
          "Vui lòng chọn hóa đơn cần thanh toán.",
          "Please select an invoice to pay."
        )
      );
      return;
    }

    try {
      setPaying(true);
      setMessage("");

      const result = await payInvoice(
        Number(selectedInvoiceId),
        paymentMethod,
        "admin",
        selectedVoucherId ? Number(selectedVoucherId) : null
      );

      const discountAmount =
        result?.discountAmount ?? result?.DiscountAmount ?? paymentPreview.discountAmount;

      const finalAmount =
        result?.finalAmount ?? result?.FinalAmount ?? paymentPreview.finalAmount;

      setMessage(
        isEn()
          ? `Invoice #${selectedInvoiceId} paid successfully. Discount: ${formatCurrency(
              discountAmount
            )}. Customer needs to pay: ${formatCurrency(finalAmount)}.`
          : `Thanh toán hóa đơn #${selectedInvoiceId} thành công. Giảm giá: ${formatCurrency(
              discountAmount
            )}. Khách cần trả: ${formatCurrency(finalAmount)}.`
      );

      setSelectedVoucherId("");
      setSelectedInvoiceId("");
      await loadData();
    } catch (error) {
      console.error("Lỗi thanh toán hóa đơn:", error);
      alert(
        error?.response?.data?.message ||
          t("bills.payError", "Không thể thanh toán hóa đơn.", "Unable to pay invoice.")
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>
        {`
          .bills-page-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            border-radius: 24px;
            box-shadow: var(--shadow-main);
          }

          .bills-title {
            color: var(--text-strong);
            font-size: 2rem;
            font-weight: 800;
            line-height: 1.2;
            margin-bottom: 0.25rem;
          }

          .bills-subtitle {
            color: var(--text-secondary);
            margin-bottom: 0;
          }

          .bills-section-card {
            background: var(--bg-card-2);
            border: 1px solid var(--border-main);
            border-radius: 20px;
            padding: 1rem;
            box-shadow: var(--shadow-main);
          }

          .bills-section-title {
            color: var(--text-strong);
            font-size: 1.08rem;
            font-weight: 700;
            margin-bottom: 0.9rem;
          }

          .bills-label {
            color: var(--text-strong);
            font-size: 0.93rem;
            font-weight: 600;
            margin-bottom: 0.35rem;
          }

          .bills-input {
            background: var(--bg-input) !important;
            border: 1px solid var(--border-soft) !important;
            color: var(--text-main) !important;
            border-radius: 14px !important;
          }

          .bills-input::placeholder {
            color: var(--text-muted) !important;
            opacity: 1;
          }

          .bills-input:focus {
            background: var(--bg-input) !important;
            color: var(--text-main) !important;
            border-color: var(--primary-color) !important;
            box-shadow: 0 0 0 0.18rem color-mix(in srgb, var(--primary-color) 18%, transparent) !important;
          }

          .bills-input option {
            background: var(--bg-card);
            color: var(--text-main);
          }

          .bills-create-btn {
            background: var(--primary-color);
            border: 1px solid var(--primary-color);
            color: var(--text-on-primary);
            border-radius: 14px;
            font-weight: 700;
            min-height: 46px;
          }

          .bills-pay-btn {
            background: color-mix(in srgb, var(--success, #20c997) 85%, #10b981);
            border: 1px solid color-mix(in srgb, var(--success, #20c997) 85%, #10b981);
            color: #ffffff;
            border-radius: 14px;
            font-weight: 700;
            min-height: 46px;
          }

          .bills-create-btn:hover,
          .bills-pay-btn:hover {
            filter: brightness(0.96);
          }

          .bills-create-btn:disabled,
          .bills-pay-btn:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .bills-scroll {
            max-height: 72vh;
            overflow-y: auto;
            overflow-x: hidden;
            padding-right: 6px;
          }

          .bills-scroll::-webkit-scrollbar {
            width: 8px;
          }

          .bills-scroll::-webkit-scrollbar-track {
            background: color-mix(in srgb, var(--bg-main) 85%, transparent);
            border-radius: 999px;
          }

          .bills-scroll::-webkit-scrollbar-thumb {
            background: color-mix(in srgb, var(--primary-color) 70%, #6b7280);
            border-radius: 999px;
          }

          .bills-table-wrap {
            overflow-x: auto;
          }

          .bills-table {
            width: 100%;
            min-width: 820px;
            border-collapse: collapse;
          }

          .bills-table thead th {
            background: color-mix(in srgb, var(--primary-color) 16%, transparent);
            color: var(--text-strong);
            font-size: 0.92rem;
            font-weight: 700;
            padding: 0.72rem 0.55rem;
            text-align: left;
            position: sticky;
            top: 0;
            z-index: 2;
            border-bottom: 1px solid var(--border-soft);
          }

          .bills-table tbody td {
            color: var(--text-main);
            font-size: 0.92rem;
            padding: 0.62rem 0.55rem;
            border-bottom: 1px solid var(--border-soft);
            vertical-align: middle;
          }

          .bills-table tbody tr:hover {
            background: color-mix(in srgb, var(--primary-color) 8%, transparent);
          }

          .bills-muted {
            color: var(--text-secondary);
            font-size: 0.9rem;
          }

          .bills-success-box {
            background: color-mix(in srgb, #22c55e 14%, var(--bg-card));
            border: 1px solid color-mix(in srgb, #22c55e 35%, var(--border-main));
            color: color-mix(in srgb, #166534 70%, var(--text-main));
            border-radius: 14px;
            padding: 0.85rem 1rem;
            margin-bottom: 1rem;
            font-weight: 600;
          }

          .bills-info-box {
            background: var(--bg-input);
            border: 1px solid var(--border-soft);
            color: var(--text-main);
            border-radius: 14px;
            padding: 0.8rem 0.95rem;
            font-size: 0.94rem;
          }

          .bills-info-box strong {
            color: var(--text-strong);
          }

          .bills-discount-line {
            color: #16a34a;
            font-weight: 700;
          }

          .bills-final-line {
            color: #dc2626;
            font-size: 1.02rem;
            font-weight: 800;
          }

          .bills-warning-line {
            color: #d97706;
            font-weight: 600;
          }

          .bills-empty {
            color: var(--text-secondary);
            text-align: center;
            padding: 3rem 1rem;
          }

          @media (max-width: 1199.98px) {
            .bills-scroll {
              max-height: none;
              overflow: visible;
              padding-right: 0;
            }
          }
        `}
      </style>

      <div className="bills-page-panel p-4">
        <div className="mb-4">
          <h2 className="bills-title">
            {t("bills.title", "Hóa đơn", "Invoices")}
          </h2>
          <p className="bills-subtitle">
            {t(
              "bills.subtitle",
              "Tạo và thanh toán hóa đơn từ đơn hàng thật.",
              "Create and pay invoices from real orders."
            )}
          </p>
        </div>

        {message && <div className="bills-success-box">{message}</div>}

        <div className="row g-4 align-items-start">
          <div className="col-12 col-xl-4">
            <div className="bills-scroll">
              <div className="bills-section-card mb-3">
                <div className="bills-section-title">
                  {t("bills.createFromOrder", "Tạo hóa đơn từ đơn hàng", "Create invoice from order")}
                </div>

                <div className="mb-3">
                  <label className="bills-label">
                    {t("bills.chooseOrder", "Chọn đơn hàng", "Choose order")}
                  </label>
                  <select
                    className="form-select bills-input"
                    value={selectedOrderId}
                    onChange={(e) => setSelectedOrderId(e.target.value)}
                  >
                    <option value="">
                      {t("bills.chooseOrder", "Chọn đơn hàng", "Choose order")}
                    </option>
                    {availableOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {t("orders.order", "Đơn", "Order")} #{order.id} -{" "}
                        {translateDynamicText(order.tableName)} -{" "}
                        {formatCurrency(order.totalAmount)}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="btn bills-create-btn w-100"
                  onClick={handleCreateInvoice}
                  disabled={creating}
                >
                  {creating
                    ? t("bills.creating", "Đang tạo...", "Creating...")
                    : t("bills.createInvoice", "Tạo hóa đơn", "Create invoice")}
                </button>
              </div>

              <div className="bills-section-card">
                <div className="bills-section-title">
                  {t("bills.payInvoice", "Thanh toán hóa đơn", "Pay invoice")}
                </div>

                <div className="mb-3">
                  <label className="bills-label">
                    {t("bills.selectedInvoice", "Hóa đơn đang chọn", "Selected invoice")}
                  </label>
                  <select
                    className="form-select bills-input"
                    value={selectedInvoiceId}
                    onChange={(e) => {
                      setSelectedInvoiceId(e.target.value);
                      setSelectedVoucherId("");
                    }}
                  >
                    <option value="">
                      {t("bills.noInvoiceSelected", "Chưa chọn hóa đơn", "No invoice selected")}
                    </option>
                    {unpaidInvoices.map((invoice) => (
                      <option key={invoice.id} value={invoice.id}>
                        {t("bills.invoiceCode", "Hóa đơn", "Invoice")} #{invoice.id} -{" "}
                        {t("orders.order", "Đơn", "Order")} #{invoice.orderId}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="bills-label">
                    {t("bills.paymentMethod", "Phương thức thanh toán", "Payment method")}
                  </label>
                  <select
                    className="form-select bills-input"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="cash">{t("common.cash", "Tiền mặt", "Cash")}</option>
                    <option value="bank_transfer">
                      {t("common.bankTransfer", "Chuyển khoản", "Bank transfer")}
                    </option>
                    <option value="card">{t("common.card", "Thẻ", "Card")}</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="bills-label">
                    {t("bills.suitableVoucher", "Voucher phù hợp", "Available voucher")}
                  </label>
                  <select
                    className="form-select bills-input"
                    value={selectedVoucherId}
                    onChange={(e) => setSelectedVoucherId(e.target.value)}
                    disabled={!selectedInvoice}
                  >
                    <option value="">
                      {t("bills.noVoucher", "Không áp dụng voucher", "No voucher")}
                    </option>
                    {normalizedPromotions
                      .filter((promotion) => {
                        const s = String(promotion.status || "").toLowerCase();
                        return s === "active" || s === "true" || s === "1";
                      })
                      .map((promotion) => (
                        <option key={promotion.id} value={promotion.id}>
                          {promotion.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="bills-info-box mb-3">
                  {selectedInvoice ? (
                    <>
                      <div className="mb-1">
                        <strong>
                          {t("bills.invoiceCode", "Mã hóa đơn", "Invoice code")}:
                        </strong>{" "}
                        #{selectedInvoice.id}
                      </div>
                      <div className="mb-1">
                        <strong>
                          {t("orders.order", "Đơn hàng", "Order")}:
                        </strong>{" "}
                        #{selectedInvoice.orderId}
                      </div>
                      <div className="mb-1">
                        <strong>{t("bills.table", "Bàn", "Table")}:</strong>{" "}
                        {translateDynamicText(selectedInvoice.tableName)}
                      </div>

                      <hr className="my-2" />

                      <div className="mb-1">
                        <strong>
                          {t("bills.originalAmount", "Tổng tiền gốc", "Original amount")}:
                        </strong>{" "}
                        {formatCurrency(selectedInvoice.totalAmount)}
                      </div>

                      {selectedPromotion && paymentPreview.reason && (
                        <div className="mb-1 bills-warning-line">
                          {paymentPreview.reason}
                        </div>
                      )}

                      {selectedPromotion && !paymentPreview.reason && (
                        <>
                          <div className="mb-1 bills-discount-line">
                            <strong>
                              {t("bills.discount", "Giảm giá", "Discount")}:
                            </strong>{" "}
                            -{formatCurrency(paymentPreview.discountAmount)}
                          </div>
                          <div className="mb-1 bills-final-line">
                            <strong>
                              {t("bills.finalAmount", "Cần thanh toán", "Amount to pay")}:
                            </strong>{" "}
                            {formatCurrency(paymentPreview.finalAmount)}
                          </div>
                        </>
                      )}

                      {!selectedPromotion && (
                        <div className="mb-1 bills-final-line">
                          <strong>
                            {t("bills.finalAmount", "Cần thanh toán", "Amount to pay")}:
                          </strong>{" "}
                          {formatCurrency(selectedInvoice.totalAmount)}
                        </div>
                      )}
                    </>
                  ) : (
                    <span>
                      {t(
                        "bills.noInvoiceToPay",
                        "Chưa chọn hóa đơn để thanh toán.",
                        "No invoice selected for payment."
                      )}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="btn bills-pay-btn w-100"
                  onClick={handlePayInvoice}
                  disabled={paying || !selectedInvoice}
                >
                  {paying
                    ? t("bills.paying", "Đang thanh toán...", "Paying...")
                    : t("bills.payInvoice", "Thanh toán hóa đơn", "Pay invoice")}
                </button>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-8">
            <div className="bills-section-card">
              <div className="bills-section-title">
                {t("bills.invoiceList", "Danh sách hóa đơn", "Invoice list")}
              </div>

              {loading ? (
                <div className="bills-empty">
                  {t("common.loading", "Đang tải dữ liệu...", "Loading data...")}
                </div>
              ) : normalizedInvoices.length === 0 ? (
                <div className="bills-empty">
                  {t("bills.noInvoices", "Chưa có hóa đơn nào.", "No invoices yet.")}
                </div>
              ) : (
                <div className="bills-scroll">
                  <div className="bills-table-wrap">
                    <table className="bills-table">
                      <thead>
                        <tr>
                          <th>{t("bills.invoiceCode", "Mã hóa đơn", "Invoice code")}</th>
                          <th>{t("orders.order", "Đơn hàng", "Order")}</th>
                          <th>{t("bills.table", "Bàn", "Table")}</th>
                          <th>{t("bills.totalAmount", "Tổng tiền", "Total amount")}</th>
                          <th>{t("common.status", "Trạng thái", "Status")}</th>
                          <th>{t("common.payment", "Thanh toán", "Payment")}</th>
                          <th>{t("common.action", "Thao tác", "Action")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {normalizedInvoices.map((invoice) => (
                          <tr
                            key={invoice.id}
                            onClick={() => {
                              const s = String(invoice.status || "").toLowerCase();
                              if (s !== "paid" && s !== "completed" && s !== "done") {
                                setSelectedInvoiceId(String(invoice.id));
                                setSelectedVoucherId("");
                              }
                            }}
                            style={{ cursor: "pointer" }}
                          >
                            <td>
                              <strong style={{ color: "var(--text-strong)" }}>
                                #{invoice.id}
                              </strong>
                            </td>
                            <td>#{invoice.orderId}</td>
                            <td>{translateDynamicText(invoice.tableName || "--")}</td>
                            <td>{formatCurrency(invoice.totalAmount)}</td>
                            <td>{getInvoiceStatusBadge(invoice.status)}</td>
                            <td>{getPaymentMethodText(invoice.paymentMethod)}</td>
                            <td className="bills-muted">
                              {String(invoice.status).toLowerCase() === "paid" ||
                              String(invoice.status).toLowerCase() === "completed" ||
                              String(invoice.status).toLowerCase() === "done"
                                ? t("bills.completed", "Hoàn tất", "Completed")
                                : t("bills.pending", "Chờ xử lý", "Pending")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}