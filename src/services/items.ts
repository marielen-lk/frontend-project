import { api } from "./api";


export type Item = {
  id: number;
  name: string;
  description: string;
  created_at: string;
};

export async function listItems() {
  const { data } = await api.get<Item[]>("/api/items/");
  return data;
}

export async function createItem(payload: { name: string; description: string }) {
  const { data } = await api.post<Item>("/api/items/", payload);
  return data;
}

export async function updateItem(id: number, payload: { name: string; description: string }) {
  const { data } = await api.put<Item>(`/api/items/${id}/`, payload);
  return data;
}

export async function deleteItem(id: number) {
  await api.delete(`/api/items/${id}/`);
}
