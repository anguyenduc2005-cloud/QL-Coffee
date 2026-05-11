import api from "./api";

// GET ALL USERS
export const getUserList = async () => {
  const res = await api.get("/User");
  return res.data;
};

// GET USER BY ID
export const getUserById = async (id) => {
  const res = await api.get(`/User/${id}`);
  return res.data;
};

// CREATE USER
export const createUser = async (data) => {
  const payload = {
    username: data.username ?? "",
    password: data.password ?? "",
    fullName: data.fullName ?? "",
    email: data.email ?? "",
    phoneNumber: data.phoneNumber ?? "",
    role: data.role ?? "staff",
  };

  const res = await api.post("/User", payload);
  return res.data;
};

// UPDATE USER
export const updateUser = async (id, data) => {
  const payload = {
    fullName: data.fullName ?? "",
    email: data.email ?? "",
    phoneNumber: data.phoneNumber ?? "",
    role: data.role ?? "staff",
    status: data.status ?? "active",
  };

  const res = await api.put(`/User/${id}`, payload);
  return res.data;
};

// LOCK USER
export const lockUser = async (id) => {
  const res = await api.put(`/User/${id}/lock`);
  return res.data;
};

// UNLOCK USER
export const unlockUser = async (id) => {
  const res = await api.put(`/User/${id}/unlock`);
  return res.data;
};

// DELETE USER
export const deleteUser = async (id) => {
  const res = await api.delete(`/User/${id}`);
  return res.data;
};