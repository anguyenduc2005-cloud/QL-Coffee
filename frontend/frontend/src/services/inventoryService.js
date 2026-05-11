import api from "./api";

export const getInventorySummary = async () => {
  const res = await api.get("/Inventory/summary");
  return res.data;
};

export const getInventoryStock = async (params = {}) => {
  const res = await api.get("/Inventory/stock", { params });
  return res.data;
};

export const getInventoryHistory = async (params = {}) => {
  const res = await api.get("/Inventory/history", { params });
  return res.data;
};

export const importStock = async (data) => {
  const res = await api.post("/Inventory/import", {
    ingredientId: Number(data.ingredientId),
    quantity: Number(data.quantity),
    unitCost: Number(data.unitCost || 0),
    note: data.note || "",
  });

  return res.data;
};

export const exportStock = async (data) => {
  const res = await api.post("/Inventory/export", {
    ingredientId: Number(data.ingredientId),
    quantity: Number(data.quantity),
    note: data.note || "",
  });

  return res.data;
};