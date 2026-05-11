import api from "./api";

export const login = async (username, password) => {
  const response = await api.post("/Auth/login", {
    username,
    password,
  });

  return response.data;
};

export const register = async (payload) => {
  const response = await api.post("/Auth/register", {
    username: payload.username,
    password: payload.password,
    fullName: payload.fullName,
    email: payload.email || "",
    phoneNumber: payload.phoneNumber || "",
    role: payload.role || "staff",
  });

  return response.data;
};

export const changePassword = async (payload) => {
  const response = await api.put("/Auth/change-password", {
    username: payload.username,
    currentPassword: payload.currentPassword,
    newPassword: payload.newPassword,
  });

  return response.data;
};

export const resetPassword = async (payload) => {
  const response = await api.put("/Auth/reset-password", {
    username: payload.username,
    newPassword: payload.newPassword,
  });

  return response.data;
};