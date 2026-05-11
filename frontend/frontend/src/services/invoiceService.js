import api from "./api";

export const getAllInvoices = async () => {
  const res = await api.get("/Invoice");
  return res.data;
};

export const getInvoices = getAllInvoices;

export const createInvoice = async (orderId) => {
  const res = await api.post("/Invoice/create", null, {
    params: {
      orderId,
    },
  });
  return res.data;
};

export const payInvoice = async (
  invoiceId,
  paymentMethod = "cash",
  username = "admin",
  promotionId = null
) => {
  const body = {
    paymentMethod,
    username,
    promotionId:
      promotionId !== null && promotionId !== "" && promotionId !== undefined
        ? Number(promotionId)
        : null,
  };

  const res = await api.put(`/Invoice/${invoiceId}/pay`, body);
  return res.data;
};

export const cancelInvoice = async (invoiceId, data) => {
  const res = await api.put(`/Invoice/${invoiceId}/cancel`, data);
  return res.data;
};