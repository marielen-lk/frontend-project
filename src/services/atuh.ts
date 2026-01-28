import { api } from "./api";


type TokenPair = { access: string; refresh: string };

export async function login(username: string, password: string) {
  const { data } = await api.post<TokenPair>("/auth/token/", { username, password });
  localStorage.setItem("access", data.access);
  localStorage.setItem("refresh", data.refresh);
  return data;
}

export function logout() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem("access"));
}
