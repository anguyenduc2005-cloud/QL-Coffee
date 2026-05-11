import api from "./api";

export const getLoyalCustomers = async (params = {}) => {
  const response = await api.get("/LoyalCustomer", { params });
  return response.data;
};

export const getLoyalCustomerSummary = async () => {
  const response = await api.get("/LoyalCustomer/summary");
  return response.data;
};

export const getLoyalCustomerById = async (id) => {
  const response = await api.get(`/LoyalCustomer/${id}`);
  return response.data;
};

export const createLoyalCustomer = async (payload) => {
  const response = await api.post("/LoyalCustomer", payload);
  return response.data;
};

export const updateLoyalCustomer = async (id, payload) => {
  const response = await api.put(`/LoyalCustomer/${id}`, payload);
  return response.data;
};

export const deleteLoyalCustomer = async (id) => {
  const response = await api.delete(`/LoyalCustomer/${id}`);
  return response.data;
};