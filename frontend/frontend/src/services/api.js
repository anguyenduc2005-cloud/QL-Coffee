import axios from "axios";

// =========================
// CONFIG
// =========================
const API_BASE_URL = "http://localhost:5276/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// =========================
// REQUEST INTERCEPTOR
// =========================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// =========================
// RESPONSE INTERCEPTOR
// =========================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Nếu backend trả 401 → auto logout
    if (error.response && error.response.status === 401) {
      console.warn("⚠️ 401 Unauthorized → Auto logout");

      // Xóa toàn bộ dữ liệu đăng nhập
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Tránh loop redirect
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

// =========================
// HELPER METHODS (OPTIONAL)
// =========================

// GET
export const apiGet = async (url, params = {}) => {
  const res = await api.get(url, { params });
  return res.data;
};

// POST
export const apiPost = async (url, data = {}) => {
  const res = await api.post(url, data);
  return res.data;
};

// PUT
export const apiPut = async (url, data = {}) => {
  const res = await api.put(url, data);
  return res.data;
};

// DELETE
export const apiDelete = async (url) => {
  const res = await api.delete(url);
  return res.data;
};

export default api;