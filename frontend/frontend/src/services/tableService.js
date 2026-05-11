import api from "./api";

// Lấy toàn bộ bàn
export const getAllTables = async () => {
  const response = await api.get("/Table");
  return response.data;
};

// Lấy 1 bàn theo id
export const getTableById = async (id) => {
  const response = await api.get(`/Table/${id}`);
  return response.data;
};

// Lấy đơn đang mở của bàn
export const getCurrentOrderByTable = async (id) => {
  const response = await api.get(`/Table/${id}/current-order`);
  return response.data;
};

// Tạo bàn mới
export const createTable = async (data) => {
  const payload = {
    tableName: data.tableName ?? "",
    capacity: Number(data.capacity ?? 0),
    area: data.area ?? "",
    status: data.status ?? "available",
  };

  const response = await api.post("/Table", payload);
  return response.data;
};

// Cập nhật bàn
export const updateTable = async (id, data) => {
  const payload = {
    tableName: data.tableName ?? "",
    capacity: Number(data.capacity ?? 0),
    area: data.area ?? "",
    status: data.status ?? "available",
  };

  const response = await api.put(`/Table/${id}`, payload);
  return response.data;
};

// Cập nhật trạng thái bàn
export const updateTableStatus = async (id, status) => {
  const response = await api.put(`/Table/${id}/status`, { status });
  return response.data;
};

// Xóa bàn
export const deleteTable = async (id) => {
  const response = await api.delete(`/Table/${id}`);
  return response.data;
};