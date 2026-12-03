import axios from "axios";

const api = axios.create({
  baseURL: "https://batch-entire-unify.ngrok-free.dev",
  headers: { "ngrok-skip-browser-warning": "true" },
});

// nếu trước đây bạn có đoạn gắn token, giữ nguyên, ví dụ:
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;