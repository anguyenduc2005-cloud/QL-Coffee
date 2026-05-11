import api from "./api";

export const getSystemSettings = async () => {
  const response = await api.get("/SystemSetting");
  return response.data;
};

export const getSystemSettingsByGroup = async (group) => {
  const response = await api.get(`/SystemSetting/group/${group}`);
  return response.data;
};

export const updateSystemSettings = async (items) => {
  const response = await api.put("/SystemSetting", { items });
  return response.data;
};

export const updateSystemSettingsByGroup = async (group, items) => {
  const response = await api.put(`/SystemSetting/group/${group}`, { items });
  return response.data;
};