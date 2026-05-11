import api from "./api";

export const getMenuItems = async () => {
  const response = await api.get("/MenuItem");
  return response.data;
};

export const getAllMenuItems = getMenuItems;
export const getMenuItemList = getMenuItems;

export const getMenuItemById = async (id) => {
  const response = await api.get(`/MenuItem/${id}`);
  return response.data;
};

export const createMenuItem = async (data) => {
  const response = await api.post("/MenuItem", data);
  return response.data;
};

export const updateMenuItem = async (id, data) => {
  const response = await api.put(`/MenuItem/${id}`, data);
  return response.data;
};

export const deleteMenuItem = async (id) => {
  const response = await api.delete(`/MenuItem/${id}`);
  return response.data;
};