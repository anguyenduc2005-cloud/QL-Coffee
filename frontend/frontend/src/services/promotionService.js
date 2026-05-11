import api from "./api";

// Lấy danh sách khuyến mãi
export const getPromotions = async () => {
  const response = await api.get("/Promotion");
  return response.data;
};

export const getAllPromotions = async () => {
  return getPromotions();
};

// Lấy thống kê khuyến mãi
export const getPromotionSummary = async () => {
  const response = await api.get("/Promotion/summary");
  return response.data;
};

// Lấy voucher phù hợp với đơn hàng
export const getApplicablePromotions = async (orderId) => {
  if (!orderId) return [];
  const response = await api.get(`/Promotion/applicable/${orderId}`);
  return response.data;
};

// Tạo khuyến mãi mới
export const createPromotion = async (data) => {
  const payload = {
    code: data.code ?? "",
    title: data.title ?? "",
    description: data.description ?? "",
    promotionType: data.promotionType ?? data.type ?? "percent",
    discountValue: Number(data.discountValue ?? 0),
    minOrderValue: Number(data.minOrderValue ?? 0),
    maxDiscountValue: Number(data.maxDiscountValue ?? 0),
    usageLimit: Number(data.usageLimit ?? 0),
    buyQuantity: Number(data.buyQuantity ?? 0),
    freeQuantity: Number(data.freeQuantity ?? 0),
    startDate: data.startDate ?? null,
    endDate: data.endDate ?? null,
    isActive: Boolean(data.isActive),
  };

  const response = await api.post("/Promotion", payload);
  return response.data;
};

// Cập nhật khuyến mãi
export const updatePromotion = async (id, data) => {
  const payload = {
    code: data.code ?? "",
    title: data.title ?? "",
    description: data.description ?? "",
    promotionType: data.promotionType ?? data.type ?? "percent",
    discountValue: Number(data.discountValue ?? 0),
    minOrderValue: Number(data.minOrderValue ?? 0),
    maxDiscountValue: Number(data.maxDiscountValue ?? 0),
    usageLimit: Number(data.usageLimit ?? 0),
    buyQuantity: Number(data.buyQuantity ?? 0),
    freeQuantity: Number(data.freeQuantity ?? 0),
    startDate: data.startDate ?? null,
    endDate: data.endDate ?? null,
    isActive: Boolean(data.isActive),
  };

  const response = await api.put(`/Promotion/${id}`, payload);
  return response.data;
};

// Bật/tắt trạng thái khuyến mãi
export const togglePromotionStatus = async (id, isActive) => {
  const response = await api.put(`/Promotion/${id}/toggle`, {
    isActive: Boolean(isActive),
  });
  return response.data;
};

export const updatePromotionStatus = async (id, isActive) => {
  return togglePromotionStatus(id, isActive);
};