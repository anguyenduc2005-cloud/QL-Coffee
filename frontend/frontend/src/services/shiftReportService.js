import api from "./api";

export const getShiftReports = async (params = {}) => {
  const response = await api.get("/ShiftReport", { params });
  return response.data;
};

export const getShiftReportById = async (id) => {
  const response = await api.get(`/ShiftReport/${id}`);
  return response.data;
};

export const createShiftReport = async (payload) => {
  const response = await api.post("/ShiftReport", payload);
  return response.data;
};

export const updateShiftReport = async (id, payload) => {
  const response = await api.put(`/ShiftReport/${id}`, payload);
  return response.data;
};

export const deleteShiftReport = async (id) => {
  const response = await api.delete(`/ShiftReport/${id}`);
  return response.data;
};

export const getShiftReportSummary = async (params = {}) => {
  const response = await api.get("/ShiftReport/summary", { params });
  return response.data;
};