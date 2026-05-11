import api from "./api";

export const getAllIngredients = async (params = {}) => {
  const response = await api.get("/Ingredient", { params });
  return response.data;
};

export const getIngredients = async (params = {}) => {
  return getAllIngredients(params);
};

export const getIngredientSummary = async () => {
  const response = await api.get("/Ingredient/summary");
  return response.data;
};

export const getIngredientById = async (id) => {
  const response = await api.get(`/Ingredient/${id}`);
  return response.data;
};

export const createIngredient = async (data) => {
  const payload = {
    itemName: data.itemName,
    sku: data.sku,
    category: data.category,
    stockQuantity: Number(data.stockQuantity || data.quantity || 0),
    unit: data.unit,
    minStockLevel: Number(data.minStockLevel || data.minQuantity || 0),
    maxStockLevel: Number(data.maxStockLevel || data.maxQuantity || 0),
    costPrice: Number(data.costPrice || 0),
    storageLocation: data.storageLocation || data.location || "",
  };

  const response = await api.post("/Ingredient", payload);
  return response.data;
};

export const updateIngredient = async (id, data) => {
  const payload = {
    itemName: data.itemName,
    sku: data.sku,
    category: data.category,
    stockQuantity: Number(data.stockQuantity || data.quantity || 0),
    unit: data.unit,
    minStockLevel: Number(data.minStockLevel || data.minQuantity || 0),
    maxStockLevel: Number(data.maxStockLevel || data.maxQuantity || 0),
    costPrice: Number(data.costPrice || 0),
    storageLocation: data.storageLocation || data.location || "",
  };

  const response = await api.put(`/Ingredient/${id}`, payload);
  return response.data;
};

export const stockInIngredient = async (id, data) => {
  const payload = {
    quantity: Number(data.quantity || 0),
    unitCost: Number(data.unitCost || data.costPrice || 0),
    note: data.note || "Nhập kho",
  };

  const response = await api.post(`/Ingredient/${id}/stock-in`, payload);
  return response.data;
};

export const getIngredientTransactions = async (id) => {
  const response = await api.get(`/Ingredient/${id}/transactions`);
  return response.data;
};

export const deleteIngredient = async (id) => {
  const response = await api.delete(`/Ingredient/${id}`);
  return response.data;
};

// Alias để page cũ vẫn chạy nếu đang gọi tên Inventory
export const getAllInventoryItems = getAllIngredients;
export const getInventoryItems = getAllIngredients;
export const getInventorySummary = getIngredientSummary;
export const getInventoryItemById = getIngredientById;
export const createInventoryItem = createIngredient;
export const updateInventoryItem = updateIngredient;
export const stockInInventoryItem = stockInIngredient;
export const addInventoryStock = stockInIngredient;
export const addStockToInventoryItem = stockInIngredient;
export const getInventoryTransactions = getIngredientTransactions;
export const deleteInventoryItem = deleteIngredient;