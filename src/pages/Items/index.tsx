import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem, deleteItem, listItems, updateItem, type Item } from "../../services/items";
import { logout } from "../../services/atuh";

export default function ItemsPage() {
  const nav = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await listItems();
      setItems(data);
    } catch (e: any) {
      // token inválido/expirado
      if (e?.response?.status === 401) {
        logout();
        nav("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onCreate() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await createItem({ name: name.trim(), description });
      setName("");
      setDescription("");
      await load();
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item: Item) {
    setEditId(item.id);
    setEditName(item.name);
    setEditDescription(item.description ?? "");
  }

  function cancelEdit() {
    setEditId(null);
    setEditName("");
    setEditDescription("");
  }

  async function onSaveEdit() {
    if (editId === null) return;
    setSaving(true);
    try {
      await updateItem(editId, { name: editName.trim(), description: editDescription });
      cancelEdit();
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id: number) {
    if (!confirm("Excluir este item?")) return;
    await deleteItem(id);
    await load();
  }

  function onLogout() {
    logout();
    nav("/login", { replace: true });
  }

  return (
    <div style={{ maxWidth: 820, margin: "40px auto", padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>CRUD de Itens</h2>
        <button onClick={onLogout}>Sair</button>
      </div>

      <div style={{ display: "flex", gap: 8, margin: "16px 0" }}>
        <input style={{ flex: 1 }} placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} />
        <input style={{ flex: 2 }} placeholder="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button disabled={saving} onClick={onCreate}>{saving ? "Salvando..." : "Criar"}</button>
      </div>

      {loading ? (
        <div>Carregando...</div>
      ) : items.length === 0 ? (
        <div>Nenhum item ainda.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {items.map((i) => (
            <div key={i.id} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
              {editId === i.id ? (
                <>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input style={{ flex: 1 }} value={editName} onChange={(e) => setEditName(e.target.value)} />
                    <input style={{ flex: 2 }} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <button disabled={saving} onClick={onSaveEdit}>Salvar</button>
                    <button onClick={cancelEdit}>Cancelar</button>
                  </div>
                </>
              ) : (
                <>
                  <div><b>{i.name}</b></div>
                  <div style={{ opacity: 0.8 }}>{i.description}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <button onClick={() => startEdit(i)}>Editar</button>
                    <button onClick={() => onDelete(i.id)}>Excluir</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
