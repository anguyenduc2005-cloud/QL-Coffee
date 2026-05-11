import api from "./api";

// =========================
// GET ORDERS
// =========================
export const getAllOrders = async () => {
  const response = await api.get("/Order");
  return response.data;
};

export const getOrders = async () => {
  return getAllOrders();
};

// =========================
// GET ORDER BY ID
// =========================
export const getOrderById = async (id) => {
  const response = await api.get(`/Order/${id}`);
  return response.data;
};

// =========================
// CREATE ORDER
// =========================
export const createOrder = async (data) => {
  const payload = {
    tableId: Number(data.tableId),
    items: Array.isArray(data.items)
      ? data.items.map((item) => ({
          menuItemId: Number(item.menuItemId ?? item.itemId),
          quantity: Number(item.quantity),
        }))
      : [],
  };

  const response = await api.post("/Order", payload);
  return response.data;
};

// =========================
// ADD ITEMS TO ORDER
// =========================
export const addItemsToOrder = async (orderId, items) => {
  const payload = {
    items: Array.isArray(items)
      ? items.map((item) => ({
          menuItemId: Number(item.menuItemId ?? item.itemId),
          quantity: Number(item.quantity),
        }))
      : [],
  };

  const response = await api.post(`/Order/${orderId}/add-items`, payload);
  return response.data;
};

// =========================
// UPDATE ORDER ITEM
// =========================
export const updateOrderItem = async (orderDetailId, quantity) => {
  const payload = {
    quantity: Number(quantity),
  };

  const response = await api.put(`/Order/order-detail/${orderDetailId}`, payload);
  return response.data;
};

export const updateOrderDetail = async (orderDetailId, quantity) => {
  return updateOrderItem(orderDetailId, quantity);
};

// =========================
// DELETE ORDER ITEM
// =========================
export const deleteOrderItem = async (orderDetailId) => {
  const response = await api.delete(`/Order/order-detail/${orderDetailId}`);
  return response.data;
};

export const deleteOrderDetail = async (orderDetailId) => {
  return deleteOrderItem(orderDetailId);
};