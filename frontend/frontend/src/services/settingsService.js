import api from "./api";

// Lấy toàn bộ nhóm cài đặt
export const getAllSettings = async () => {
  const response = await api.get("/SystemSetting");
  return response.data;
};

// Lấy cài đặt theo nhóm
export const getSettingsByGroup = async (group) => {
  const response = await api.get(`/SystemSetting/${group}`);
  return response.data;
};

// Cập nhật 1 nhóm cài đặt
export const updateSettingsGroup = async (group, items) => {
  const response = await api.put(`/SystemSetting/${group}`, {
    items,
  });
  return response.data;
};

// Khôi phục mặc định
export const resetDefaultSettings = async () => {
  const response = await api.post("/SystemSetting/reset-defaults");
  return response.data;
};

// Sao lưu cài đặt
export const backupSettings = async () => {
  const response = await api.get("/SystemSetting/backup");
  return response.data;
};