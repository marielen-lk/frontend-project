import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL;

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

function queueRefresh(cb: (token: string | null) => void) {
  refreshQueue.push(cb);
}

function flushQueue(token: string | null) {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
}

async function refreshAccessToken(): Promise<string> {
  const refresh = localStorage.getItem("refresh");
  if (!refresh) throw new Error("No refresh token");

  // axios puro para não cair no interceptor e criar loop
  const { data } = await axios.post<{ access: string }>(`${baseURL}/auth/refresh/`, { refresh });
  localStorage.setItem("access", data.access);
  return data.access;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    // se não for 401 ou já tentou, só rejeita
    if (error?.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    // não tentar refresh quando falhar no próprio login/refresh
    const url: string = originalRequest?.url ?? "";
    if (url.includes("/auth/token/") || url.includes("/auth/refresh/")) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // se já tem refresh em andamento, enfileira
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queueRefresh((newToken) => {
          if (!newToken) return reject(error);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(api(originalRequest));
        });
      });
    }

    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();
      flushQueue(newToken);
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (e) {
      // refresh falhou -> logout “hard”
      flushQueue(null);
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  }
);
