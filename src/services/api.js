import axios from "axios";

const api = axios.create({
  baseURL:
    "https://batch-entire-unify.ngrok-free.dev"
});

export default api;